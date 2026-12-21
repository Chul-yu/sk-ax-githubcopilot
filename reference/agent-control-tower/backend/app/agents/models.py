"""ORM table loaded from data/agents.csv."""

from __future__ import annotations

import datetime as dt

from sqlalchemy import Date, Float, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class AgentUsage(Base):
    """One agent: this period's and the previous period's usage, and its budget."""

    __tablename__ = "agent_usage"

    id: Mapped[str] = mapped_column(String(40), primary_key=True)
    name: Mapped[str] = mapped_column(String(120))
    department: Mapped[str] = mapped_column(String(80))
    model: Mapped[str] = mapped_column(String(80))
    model_tier: Mapped[str] = mapped_column(String(20))
    requests: Mapped[int] = mapped_column(Integer)
    errors: Mapped[int] = mapped_column(Integer)
    cost_usd: Mapped[float] = mapped_column(Float)
    prev_cost_usd: Mapped[float] = mapped_column(Float)
    budget_usd: Mapped[float] = mapped_column(Float)
    change_date: Mapped[dt.date | None] = mapped_column(Date, nullable=True)
    change_note: Mapped[str] = mapped_column(String(200), default="")
