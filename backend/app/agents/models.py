from __future__ import annotations

import datetime as dt
from decimal import Decimal

from sqlalchemy import Date, Integer, Numeric, String
from sqlalchemy.orm import Mapped, mapped_column

from app.db import Base


class AgentUsage(Base):
    __tablename__ = "agent_usage"

    agent_id: Mapped[str] = mapped_column(String(32), primary_key=True)
    agent_name: Mapped[str] = mapped_column(String(160), nullable=False)
    department: Mapped[str] = mapped_column(String(120), nullable=False)
    model: Mapped[str] = mapped_column(String(120), nullable=False)
    model_tier: Mapped[str] = mapped_column(String(32), nullable=False)
    requests: Mapped[int] = mapped_column(Integer, nullable=False)
    errors: Mapped[int] = mapped_column(Integer, nullable=False)
    cost_usd: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    prev_cost_usd: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    budget_usd: Mapped[Decimal] = mapped_column(Numeric(12, 2), nullable=False)
    change_date: Mapped[dt.date | None] = mapped_column(Date, nullable=True)
    change_note: Mapped[str | None] = mapped_column(String(500), nullable=True)
