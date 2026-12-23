from __future__ import annotations

from pathlib import Path
from typing import Any

from sqlalchemy import case, delete, func, select
from sqlalchemy.orm import Session

from app.ingest import read_csv
from app.agents.models import AgentUsage
from app.agents.schemas import AgentCsvRow


def load_source_data(session: Session, data_dir: Path) -> None:
    rows = read_csv(data_dir / "agents.csv", AgentCsvRow)
    replace_all(session, rows)


def replace_all(session: Session, rows: list[AgentCsvRow]) -> None:
    session.execute(delete(AgentUsage))
    session.add_all(
        [
            AgentUsage(
                agent_id=row.agent_id,
                agent_name=row.agent_name,
                department=row.department,
                model=row.model,
                model_tier=row.model_tier,
                requests=row.requests,
                errors=row.errors,
                cost_usd=row.cost_usd,
                prev_cost_usd=row.prev_cost_usd,
                budget_usd=row.budget_usd,
                change_date=row.change_date,
                change_note=row.change_note,
            )
            for row in rows
        ]
    )
    session.commit()


def list_agents(session: Session) -> list[AgentUsage]:
    return list(session.scalars(select(AgentUsage).order_by(AgentUsage.agent_id)))


def get_totals(session: Session) -> dict[str, Any]:
    statement = select(
        func.coalesce(func.sum(AgentUsage.cost_usd), 0).label("total_cost_usd"),
        func.coalesce(func.sum(AgentUsage.prev_cost_usd), 0).label("previous_cost_usd"),
        func.coalesce(func.sum(AgentUsage.requests), 0).label("total_requests"),
        func.coalesce(func.sum(AgentUsage.errors), 0).label("total_errors"),
        func.count(AgentUsage.agent_id).label("agent_count"),
        func.coalesce(
            func.sum(case((AgentUsage.cost_usd > AgentUsage.budget_usd * 0.9, 1), else_=0)),
            0,
        ).label("budget_over_90_count"),
    )
    row = session.execute(statement).one()
    return dict(row._mapping)
