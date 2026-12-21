"""Acceptance tests for the agent control tower (spec 001, AC1–AC6) against data/agents.csv."""

from __future__ import annotations

from pathlib import Path
from typing import Any

from fastapi.testclient import TestClient

from app.main import create_app

HEADER = "agent_id,agent_name,department,model,model_tier,requests,errors,cost_usd,prev_cost_usd,budget_usd,change_date,change_note\n"


def overview(client: TestClient) -> dict[str, Any]:
    response = client.get("/api/agents/overview")
    assert response.status_code == 200
    body: dict[str, Any] = response.json()
    return body


def test_ac1_headline_summarizes_cost_change_and_action_count(
    client: TestClient,
) -> None:
    body = overview(client)

    assert (body["periodStart"], body["periodEnd"], body["days"]) == (
        "2026-11-01",
        "2026-11-30",
        30,
    )
    assert body["briefing"]["headline"] == (
        "최근 30일 비용 $6,941, 직전 30일보다 12.8% 증가. 지금 조치할 일 3건, 가장 급한 일: 고객 응대 봇 오류율 3.4%."
    )


def test_ac2_insights_say_what_why_and_what_to_do_in_risk_order(
    client: TestClient,
) -> None:
    insights = overview(client)["briefing"]["insights"]

    assert [(item["id"], item["severity"]) for item in insights] == [
        ("errors-agt-08", "alert"),
        ("budget-agt-05", "alert"),
        ("budget-agt-11", "warn"),
        ("saving-agt-03", "good"),
    ]
    errors, budget, near, saving = insights
    assert (errors["title"], errors["detail"], errors["cause"]) == (
        "고객 응대 봇 오류율 3.4%",
        "기준 2%를 넘었습니다. 요청 38,600건 중 1,312건 실패.",
        "11/24 Copilot Fusion gateway 장애",
    )
    assert (budget["title"], budget["detail"], budget["cause"]) == (
        "견적서 초안 작성기 비용이 예산의 142.0%",
        "$1,136 / 예산 $800. 직전 30일보다 159.1% 증가.",
        "11/09 견적 자동화 batch 배포",
    )
    assert (near["title"], near["detail"], near["cause"]) == (
        "인프라 변경 agent 비용이 예산의 93.1%",
        "$465 / 예산 $500. 직전 30일보다 15.5% 증가.",
        None,
    )
    assert (saving["title"], saving["detail"], saving["cause"]) == (
        "코드 마이그레이션 agent 비용 42.8% 감소",
        "직전 30일 $601 → 이번 30일 $344, $257 절약.",
        "11/12 GPT-6.1 Sol에서 MAI Code 2로 전환",
    )
    assert all(
        item["action"] and item["evidence"] == "widget-agents" for item in insights
    )


def test_ac3_kpis_compare_cost_and_count_agents_near_budget(client: TestClient) -> None:
    kpis = overview(client)["kpis"]

    assert round(kpis["totalCostUsd"], 2) == 6941.4
    assert round(kpis["prevCostUsd"], 2) == 6155.6
    assert kpis["totalRequests"] == 233200
    assert round(kpis["errorRate"], 4) == 0.0119
    assert kpis["errorLimit"] == 0.02
    assert (kpis["agentsOverWarn"], kpis["agentCount"]) == (2, 20)


def test_ac4_agent_table_lists_risky_agents_first_with_reasons(
    client: TestClient,
) -> None:
    agents = overview(client)["agents"]

    assert len(agents) == 20
    assert [(row["id"], row["status"], row["reasons"]) for row in agents[:4]] == [
        ("agt-05", "alert", ["예산 142.0%"]),
        ("agt-08", "alert", ["오류율 3.4%"]),
        ("agt-11", "warn", ["예산 93.1%"]),
        ("agt-02", "ok", []),
    ]
    assert all(row["status"] == "ok" for row in agents[3:])


def test_ac5_empty_file_gives_an_empty_overview(tmp_path: Path) -> None:
    data = tmp_path / "data"
    data.mkdir()
    (data / "agents.csv").write_text(HEADER, encoding="utf-8")
    with TestClient(create_app(f"sqlite:///{tmp_path / 'test.db'}", data)) as client:
        body = overview(client)

    assert body["agents"] == []
    assert body["briefing"] == {"headline": "데이터가 없습니다.", "insights": []}
    assert body["kpis"]["errorRate"] is None


def test_ac5_broken_file_is_reported_in_the_team_error_envelope(tmp_path: Path) -> None:
    data = tmp_path / "data"
    data.mkdir()
    (data / "agents.csv").write_text(
        HEADER + "agt-01,봇,영업,M,premium,many,0,1,1,1,,\n", encoding="utf-8"
    )
    with TestClient(create_app(f"sqlite:///{tmp_path / 'test.db'}", data)) as client:
        response = client.get("/api/agents/overview")

    assert response.status_code == 500
    assert response.json()["error"]["code"] == "DATA_ERROR"
    assert response.json()["error"]["message"].startswith("agents.csv 2행 requests")


def test_duplicate_csv_ids_are_reported_without_preventing_startup(tmp_path: Path) -> None:
    row = "agt-01,Agent,Ops,M,premium,100,0,120,120,100,,\n"
    (tmp_path / "agents.csv").write_text(HEADER + row * 2, encoding="utf-8")

    with TestClient(create_app(f"sqlite:///{tmp_path / 'test.db'}", tmp_path)) as client:
        response = client.get("/api/agents/overview")

    assert response.status_code == 500
    error = response.json()["error"]
    assert error["code"] == "DATA_ERROR"
    assert "agents.csv" in error["message"] and "agt-01" in error["message"]


def test_briefing_counts_all_actions_not_just_visible_insights(tmp_path: Path) -> None:
    rows = [f"agt-{index},Agent,Ops,M,premium,100,0,120,120,100,,\n" for index in range(7)]
    (tmp_path / "agents.csv").write_text(HEADER + "".join(rows), encoding="utf-8")

    with TestClient(create_app(f"sqlite:///{tmp_path / 'test.db'}", tmp_path)) as client:
        briefing = overview(client)["briefing"]

    assert len(briefing["insights"]) == 5
    assert "지금 조치할 일 7건" in briefing["headline"]
