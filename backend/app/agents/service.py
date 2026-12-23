from __future__ import annotations

from sqlalchemy.orm import Session

from app.agents import repository
from app.agents.schemas import AgentRead, DashboardRead, SummaryRead
from app.insights import (
    BriefingRead,
    InsightRead,
    SEVERITY_ORDER,
    event_text,
    headline,
    level,
    limit_insight,
    rank,
    rate_insight,
    ratio_of,
    saving_insight,
    worst,
)

PERIOD_START = "2026-11-01"
PERIOD_END = "2026-11-30"
PREVIOUS_START = "2026-10-02"
PREVIOUS_END = "2026-10-31"


def build_dashboard(session: Session) -> DashboardRead:
    rows = repository.list_agents(session)
    totals = repository.get_totals(session)
    total_cost = float(totals["total_cost_usd"])
    previous_cost = float(totals["previous_cost_usd"])
    total_requests = int(totals["total_requests"])
    total_errors = int(totals["total_errors"])

    findings: list[InsightRead] = []
    agents: list[AgentRead] = []
    for row in rows:
        cost = float(row.cost_usd)
        previous = float(row.prev_cost_usd)
        budget = float(row.budget_usd)
        error_rate = ratio_of(row.errors, row.requests)
        budget_rate = ratio_of(cost, budget)
        cause = event_text(row.change_date, row.change_note)
        evidence = "widget-agents"

        budget_finding = limit_insight(
            key=f"budget-{row.agent_id}",
            name=row.agent_name,
            used=cost,
            limit=budget,
            previous=previous,
            cause=cause,
            action="예산 사용을 검토하고 agent별 월 한도를 정합니다.",
            evidence=evidence,
        )
        error_finding = rate_insight(
            key=f"errors-{row.agent_id}",
            name=row.agent_name,
            count=row.errors,
            total=row.requests,
            limit=0.02,
            cause=cause,
            action="실패 요청과 최근 변경을 확인하고 gateway 상태를 점검합니다.",
            evidence=evidence,
        )
        saving_finding = saving_insight(
            key=f"saving-{row.agent_id}",
            name=row.agent_name,
            now=cost,
            before=previous,
            cause=cause,
            action="비용 절감 후에도 결과 품질이 유지되는지 확인합니다.",
            evidence=evidence,
        )
        findings.extend(
            finding
            for finding in (budget_finding, error_finding, saving_finding)
            if finding is not None
        )

        budget_level = level(budget_rate, warn=0.9, alert=1.0)
        error_level = level(error_rate, warn=None, alert=0.02)
        agents.append(
            AgentRead(
                id=row.agent_id,
                name=row.agent_name,
                department=row.department,
                requests=row.requests,
                errors=row.errors,
                error_rate=error_rate,
                cost_usd=cost,
                previous_cost_usd=previous,
                budget_usd=budget,
                budget_usage_rate=budget_rate,
                change_date=row.change_date,
                change_note=row.change_note,
                severity=worst(budget_level, error_level),
            )
        )

    ranked_findings = rank(findings, limit=4)
    agents.sort(
        key=lambda agent: (
            SEVERITY_ORDER[agent.severity],
            agent.name.casefold(),
            agent.id,
        )
    )
    return DashboardRead(
        period_start=PERIOD_START,
        period_end=PERIOD_END,
        previous_start=PREVIOUS_START,
        previous_end=PREVIOUS_END,
        summary=SummaryRead(
            total_cost_usd=total_cost,
            previous_cost_usd=previous_cost,
            total_requests=total_requests,
            total_errors=total_errors,
            overall_error_rate=ratio_of(total_errors, total_requests),
            budget_over_90_count=int(totals["budget_over_90_count"]),
            agent_count=int(totals["agent_count"]),
        ),
        briefing=BriefingRead(
            headline=headline(30, total_cost, previous_cost, findings),
            insights=ranked_findings,
        ),
        agents=agents,
    )
