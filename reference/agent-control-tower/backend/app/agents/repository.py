"""Database access for agent usage. Totals are SQL; rules live in service.py."""

from __future__ import annotations

from dataclasses import dataclass

from sqlalchemy import delete, func, select
from sqlalchemy.orm import Session

from app.agents.models import AgentUsage
from app.agents.schemas import AgentCsvRow


@dataclass(frozen=True)
class Totals:
    cost_usd: float
    prev_cost_usd: float
    requests: int
    errors: int
    agents: int


def replace_all(session: Session, rows: list[AgentCsvRow]) -> None:
    """Replace the table with the rows read from the source file."""
    session.execute(delete(AgentUsage))
    session.add_all(
        AgentUsage(
            id=row.agent_id,
            name=row.agent_name,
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
    )
    session.commit()


def list_agents(session: Session) -> list[AgentUsage]:
    return list(session.scalars(select(AgentUsage).order_by(AgentUsage.id)))


def totals(session: Session) -> Totals:
    row = session.execute(
        select(
            func.coalesce(func.sum(AgentUsage.cost_usd), 0.0),
            func.coalesce(func.sum(AgentUsage.prev_cost_usd), 0.0),
            func.coalesce(func.sum(AgentUsage.requests), 0),
            func.coalesce(func.sum(AgentUsage.errors), 0),
            func.count(AgentUsage.id),
        )
    ).one()
    return Totals(float(row[0]), float(row[1]), int(row[2]), int(row[3]), int(row[4]))
