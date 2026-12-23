from __future__ import annotations

from collections.abc import Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from app.main import create_app

CSV_HEADER = (
    "agent_id,agent_name,department,model,model_tier,requests,errors,cost_usd,"
    "prev_cost_usd,budget_usd,change_date,change_note\n"
)

AGENT_ROWS = """\
agt-a,Agent A,Engineering,Model A,premium,1000,10,120,100,100,2026-11-09,배포
agt-b,Agent B,Sales,Model B,standard,200,2,95,100,100,,
agt-c,Agent C,Support,Model C,standard,100,3,30,30,100,2026-11-24,gateway 장애
agt-d,Agent D,Finance,Model D,economy,500,5,70,100,200,2026-11-12,model 전환
agt-e,Agent E,Engineering,Model E,economy,100,0,90,90,100,,
agt-f,Agent F,Sales,Model F,economy,100,2,20,20,100,,
"""


@pytest.fixture
def agents_client(tmp_path: Path) -> Iterator[TestClient]:
    data_dir = tmp_path / "data"
    data_dir.mkdir()
    (data_dir / "agents.csv").write_text(CSV_HEADER + AGENT_ROWS, encoding="utf-8")
    app = create_app(f"sqlite:///{tmp_path / 'agents.db'}", data_dir)
    with TestClient(app) as test_client:
        yield test_client


def test_ac1_headline_summarizes_period_cost_change_and_urgent_action(
    agents_client: TestClient,
) -> None:
    response = agents_client.get("/api/agents/dashboard")

    assert response.status_code == 200
    assert response.json()["briefing"]["headline"] == (
        "최근 30일 비용 $425, 직전 30일보다 3.4% 감소. "
        "지금 조치할 일 3건, 가장 급한 일: Agent C 오류율 3.0%."
    )


def test_ac2_insights_have_strict_thresholds_causes_actions_and_evidence(
    agents_client: TestClient,
) -> None:
    response = agents_client.get("/api/agents/dashboard")

    assert response.status_code == 200
    insights = response.json()["briefing"]["insights"]
    assert [insight["title"] for insight in insights] == [
        "Agent C 오류율 3.0%",
        "Agent A 비용이 예산의 120.0%",
        "Agent B 비용이 예산의 95.0%",
        "Agent D 비용 30.0% 감소",
    ]
    assert [insight["severity"] for insight in insights] == ["alert", "alert", "warn", "good"]
    assert [insight["detail"] for insight in insights] == [
        "기준 2%를 넘었습니다. 요청 100건 중 3건 실패.",
        "$120 / 예산 $100. 직전 30일보다 20.0% 증가.",
        "$95.00 / 예산 $100. 직전 30일보다 5.0% 감소.",
        "직전 30일 $100 → 이번 30일 $70.00, $30.00 절약.",
    ]
    assert [insight["cause"] for insight in insights] == [
        "11/24 gateway 장애",
        "11/09 배포",
        None,
        "11/12 model 전환",
    ]
    assert all(insight["action"] for insight in insights)
    assert all(insight["evidence"] == "widget-agents" for insight in insights)


def test_ac3_summary_aggregates_cost_requests_errors_and_budget_threshold(
    agents_client: TestClient,
) -> None:
    response = agents_client.get("/api/agents/dashboard")

    assert response.status_code == 200
    summary = response.json()["summary"]
    assert summary["totalCostUsd"] == pytest.approx(425)
    assert summary["previousCostUsd"] == pytest.approx(440)
    assert summary["totalRequests"] == 2000
    assert summary["totalErrors"] == 22
    assert summary["overallErrorRate"] == pytest.approx(22 / 2000)
    assert summary["budgetOver90Count"] == 2
    assert summary["agentCount"] == 6


def test_ac4_agent_rows_contain_cost_hierarchy_and_status_data(
    agents_client: TestClient,
) -> None:
    response = agents_client.get("/api/agents/dashboard")

    assert response.status_code == 200
    agents = response.json()["agents"]
    assert len(agents) == 6
    by_id = {agent["id"]: agent for agent in agents}
    assert by_id["agt-a"]["department"] == "Engineering"
    assert by_id["agt-a"]["costUsd"] == pytest.approx(120)
    assert by_id["agt-a"]["severity"] == "alert"
    assert by_id["agt-d"]["department"] == "Finance"
    assert by_id["agt-d"]["costUsd"] == pytest.approx(70)


def test_ac5_agents_are_sorted_by_worst_status_and_keep_change_history(
    agents_client: TestClient,
) -> None:
    response = agents_client.get("/api/agents/dashboard")

    assert response.status_code == 200
    agents = response.json()["agents"]
    assert [agent["severity"] for agent in agents] == [
        "alert",
        "alert",
        "warn",
        "ok",
        "ok",
        "ok",
    ]
    by_id = {agent["id"]: agent for agent in agents}
    assert {by_id["agt-a"]["severity"], by_id["agt-c"]["severity"]} == {"alert"}
    assert by_id["agt-b"]["severity"] == "warn"
    assert by_id["agt-e"]["budgetUsageRate"] == pytest.approx(0.9)
    assert by_id["agt-f"]["errorRate"] == pytest.approx(0.02)
    assert by_id["agt-c"]["changeNote"] == "gateway 장애"
    assert by_id["agt-e"]["changeDate"] is None


def test_ac6_empty_data_and_unavailable_source_return_distinct_states(
    tmp_path: Path,
) -> None:
    empty_data = tmp_path / "empty"
    empty_data.mkdir()
    (empty_data / "agents.csv").write_text(CSV_HEADER, encoding="utf-8")
    empty_app = create_app(f"sqlite:///{tmp_path / 'empty.db'}", empty_data)
    with TestClient(empty_app) as empty_client:
        empty_response = empty_client.get("/api/agents/dashboard")

    assert empty_response.status_code == 200
    assert empty_response.json()["agents"] == []

    missing_app = create_app(
        f"sqlite:///{tmp_path / 'missing.db'}",
        tmp_path / "missing",
    )
    with TestClient(missing_app) as missing_client:
        missing_response = missing_client.get("/api/agents/dashboard")

    assert missing_response.status_code == 500
    assert missing_response.json()["error"]["code"] == "DATA_ERROR"
