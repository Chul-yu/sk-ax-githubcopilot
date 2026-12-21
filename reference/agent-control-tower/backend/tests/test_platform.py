"""Starter platform contract: health check, the team error envelope, CSV ingestion, and insight wording."""

from __future__ import annotations

import datetime as dt
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from pydantic import BaseModel

from app.errors import DataFileError
from app.ingest import read_csv
from app.insights import (
    change_words,
    event_text,
    headline,
    josa,
    level,
    limit_insight,
    rank,
    rate_insight,
    saving_insight,
    usd,
    worst,
)


class SampleRow(BaseModel):
    name: str
    count: int


def test_health_reports_ok(client: TestClient) -> None:
    response = client.get("/api/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_unknown_route_uses_team_error_envelope(client: TestClient) -> None:
    response = client.get("/api/does-not-exist")

    assert response.status_code == 404
    assert response.json()["error"]["code"] == "NOT_FOUND"
    assert response.json()["error"]["message"]


def test_read_csv_validates_and_converts_rows(tmp_path: Path) -> None:
    source = tmp_path / "sample.csv"
    source.write_text("name,count\n알파,3\n베타,5\n", encoding="utf-8")

    rows = read_csv(source, SampleRow)

    assert rows == [SampleRow(name="알파", count=3), SampleRow(name="베타", count=5)]


def test_read_csv_reports_file_and_line_of_a_bad_row(tmp_path: Path) -> None:
    source = tmp_path / "sample.csv"
    source.write_text("name,count\n알파,3\n베타,many\n", encoding="utf-8")

    with pytest.raises(DataFileError, match=r"sample\.csv 3행 count"):
        read_csv(source, SampleRow)


def test_read_csv_reports_a_missing_file(tmp_path: Path) -> None:
    with pytest.raises(DataFileError, match="데이터 파일이 없습니다: missing.csv"):
        read_csv(tmp_path / "missing.csv", SampleRow)


def test_wording_helpers_match_the_ui_kit_formats() -> None:
    assert usd(1136.2) == "$1,136"
    assert usd(41.2) == "$41.20"
    assert change_words(0.1277) == "12.8% 증가"
    assert change_words(-0.4276) == "42.8% 감소"
    assert change_words(None) == "비교 기준 없음"
    assert event_text(dt.date(2026, 11, 9), "견적 자동화 batch 배포") == "11/09 견적 자동화 batch 배포"
    assert event_text(None, "") is None
    assert [josa("영업"), josa("재무"), josa("봇", ("이", "가")), josa("agent", ("이", "가"))] == ["영업은", "재무는", "봇이", "agent가"]


def test_level_and_worst_pick_the_most_severe_state() -> None:
    assert level(1.42, warn=0.9, alert=1.0) == "alert"
    assert level(0.93, warn=0.9, alert=1.0) == "warn"
    assert level(None, warn=0.9, alert=1.0) == "ok"
    assert worst("ok", "warn", "alert") == "alert"
    assert worst() == "ok"


def test_insight_builders_word_every_finding_the_team_way() -> None:
    budget = limit_insight(
        key="budget-agt-05", name="견적서 초안 작성기", used=1136.2, limit=800, previous=438.5,
        cause="11/09 견적 자동화 batch 배포", action="견적 batch를 economy model로 바꿉니다.", evidence="widget-agents",
    )
    near = limit_insight(key="budget-agt-11", name="인프라 변경 agent", used=465.3, limit=500, cause=None, action="한도를 점검합니다.", evidence="widget-agents")
    errors = rate_insight(
        key="errors-agt-08", name="고객 응대 봇", count=1312, total=38600, limit=0.02,
        cause="11/24 Copilot Fusion gateway 장애", action="실패 요청을 재시도 queue로 보냅니다.", evidence="widget-agents",
    )
    saving = saving_insight(
        key="saving-agt-03", name="코드 마이그레이션 agent", now=344.2, before=601.3,
        cause="11/12 GPT-6.1 Sol에서 MAI Code 2로 전환", action="비슷한 agent에도 적용합니다.", evidence="widget-agents",
    )
    assert budget and near and errors and saving
    assert (budget.severity, budget.title, budget.detail) == ("alert", "견적서 초안 작성기 비용이 예산의 142.0%", "$1,136 / 예산 $800. 직전 30일보다 159.1% 증가.")
    assert (near.severity, near.title, near.detail) == ("warn", "인프라 변경 agent 비용이 예산의 93.1%", "$465 / 예산 $500.")
    assert (errors.severity, errors.title, errors.detail) == ("alert", "고객 응대 봇 오류율 3.4%", "기준 2%를 넘었습니다. 요청 38,600건 중 1,312건 실패.")
    assert (saving.severity, saving.title, saving.detail) == ("good", "코드 마이그레이션 agent 비용 42.8% 감소", "직전 30일 $601 → 이번 30일 $344, $257 절약.")

    assert limit_insight(key="k", name="n", used=80, limit=100, cause=None, action="a", evidence="e") is None
    assert rate_insight(key="k", name="n", count=1, total=100, limit=0.02, cause=None, action="a", evidence="e") is None
    assert saving_insight(key="k", name="n", now=90, before=100, cause=None, action="a", evidence="e") is None

    ranked = rank([saving, near, budget, errors])
    assert [item.id for item in ranked] == ["errors-agt-08", "budget-agt-05", "budget-agt-11", "saving-agt-03"]
    assert headline(30, 6941.4, 6155.6, ranked) == (
        "최근 30일 비용 $6,941, 직전 30일보다 12.8% 증가. 지금 조치할 일 3건, 가장 급한 일: 고객 응대 봇 오류율 3.4%."
    )
    assert headline(30, 100, 100, [saving]) == "최근 30일 비용 $100, 직전 30일보다 변화 없음. 지금 조치할 일은 없습니다."
