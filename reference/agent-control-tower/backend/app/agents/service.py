"""Control tower rules: agent states, the briefing, and the KPIs for the last 30 days."""

from __future__ import annotations

import datetime as dt
from pathlib import Path

from sqlalchemy.orm import Session

from app.agents import repository
from app.agents.models import AgentUsage
from app.agents.schemas import AgentCsvRow, AgentRead, KpisRead, OverviewRead
from app.errors import DataFileError
from app.ingest import read_csv
from app.insights import (
    BriefingRead,
    InsightRead,
    event_text,
    headline,
    level,
    limit_insight,
    pct,
    rank,
    rate_insight,
    ratio_of,
    saving_insight,
    worst,
)

DAYS = 30
PERIOD_END = dt.date(2026, 11, 30)
ERROR_LIMIT = 0.02
BUDGET_WARN = 0.9
SAVING_DROP = 0.3
EVIDENCE = "widget-agents"


def load_source_data(session: Session, data_path: Path) -> None:
    """Read data/agents.csv into SQLite. A missing or broken file raises DataFileError."""
    path = data_path / "agents.csv"
    rows = read_csv(path, AgentCsvRow)
    seen: set[str] = set()
    for row in rows:
        if row.agent_id in seen:
            raise DataFileError(f"{path.name}: 중복 agent_id: {row.agent_id}")
        seen.add(row.agent_id)
    repository.replace_all(session, rows)


def _state(agent: AgentUsage) -> tuple[AgentRead, list[InsightRead]]:
    """One agent's table row and the insights it produces."""
    budget_ratio = agent.cost_usd / agent.budget_usd
    error_rate = ratio_of(agent.errors, agent.requests)
    budget_level = level(budget_ratio, warn=BUDGET_WARN, alert=1.0)
    error_level = level(error_rate, warn=None, alert=ERROR_LIMIT)
    reasons = []
    if budget_level != "ok":
        reasons.append(f"예산 {pct(budget_ratio)}")
    if error_level != "ok":
        reasons.append(f"오류율 {pct(error_rate)}")
    cause = event_text(agent.change_date, agent.change_note)

    found = [
        limit_insight(
            key=f"budget-{agent.id}",
            name=agent.name,
            used=agent.cost_usd,
            limit=agent.budget_usd,
            previous=agent.prev_cost_usd,
            cause=cause,
            action=(
                "economy model로 바꾸거나 이 agent의 월 한도를 정합니다."
                if budget_level == "alert"
                else "남은 기간 사용량을 보고 한도 조정이 필요한지 판단합니다."
            ),
            evidence=EVIDENCE,
            warn_at=BUDGET_WARN,
        ),
        rate_insight(
            key=f"errors-{agent.id}",
            name=agent.name,
            count=agent.errors,
            total=agent.requests,
            limit=ERROR_LIMIT,
            cause=cause,
            action="실패한 요청을 재시도 queue로 보내고 model 공급자 상태를 확인합니다.",
            evidence=EVIDENCE,
        ),
        saving_insight(
            key=f"saving-{agent.id}",
            name=agent.name,
            now=agent.cost_usd,
            before=agent.prev_cost_usd,
            cause=cause,
            action="같은 작업을 하는 다른 agent에도 같은 전환을 검토합니다.",
            evidence=EVIDENCE,
            min_drop=SAVING_DROP,
        ),
    ]
    row = AgentRead(
        id=agent.id,
        name=agent.name,
        department=agent.department,
        model=agent.model,
        model_tier=agent.model_tier,
        requests=agent.requests,
        errors=agent.errors,
        error_rate=error_rate,
        cost_usd=agent.cost_usd,
        prev_cost_usd=agent.prev_cost_usd,
        budget_usd=agent.budget_usd,
        budget_ratio=budget_ratio,
        status=worst(budget_level, error_level),
        reasons=reasons,
        change=cause,
    )
    return row, [item for item in found if item is not None]


def get_overview(session: Session) -> OverviewRead:
    agents = repository.list_agents(session)
    totals = repository.totals(session)
    rows: list[AgentRead] = []
    candidates: list[InsightRead] = []
    for agent in agents:
        row, insights = _state(agent)
        rows.append(row)
        candidates.extend(insights)

    insights = rank(candidates)
    order = {"alert": 0, "warn": 1, "ok": 2}
    rows.sort(key=lambda row: (order[row.status], -row.budget_ratio, row.id))
    return OverviewRead(
        period_start=PERIOD_END - dt.timedelta(days=DAYS - 1),
        period_end=PERIOD_END,
        days=DAYS,
        briefing=BriefingRead(
            headline=headline(DAYS, totals.cost_usd, totals.prev_cost_usd, candidates)
            if agents
            else "데이터가 없습니다.",
            insights=insights,
        ),
        kpis=KpisRead(
            total_cost_usd=totals.cost_usd,
            prev_cost_usd=totals.prev_cost_usd,
            total_requests=totals.requests,
            error_rate=ratio_of(totals.errors, totals.requests),
            error_limit=ERROR_LIMIT,
            agents_over_warn=sum(1 for row in rows if row.budget_ratio > BUDGET_WARN),
            agent_count=totals.agents,
        ),
        agents=rows,
    )
