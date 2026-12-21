"""Source-file rows and API responses for the agent control tower."""

from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

from app.insights import BriefingRead, Level


class AgentCsvRow(BaseModel):
    """One row of data/agents.csv."""

    agent_id: str = Field(min_length=1)
    agent_name: str = Field(min_length=1)
    department: str = Field(min_length=1)
    model: str = Field(min_length=1)
    model_tier: Literal["premium", "standard", "economy"]
    requests: int = Field(ge=0)
    errors: int = Field(ge=0)
    cost_usd: float = Field(ge=0)
    prev_cost_usd: float = Field(ge=0)
    budget_usd: float = Field(gt=0)
    change_date: dt.date | None = None
    change_note: str = ""

    @field_validator("change_date", mode="before")
    @classmethod
    def blank_is_none(cls, value: object) -> object:
        return None if value == "" else value


class _ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class AgentRead(_ApiModel):
    """One row of the agent table: numbers, the worst state, and why."""

    id: str
    name: str
    department: str
    model: str
    model_tier: str
    requests: int
    errors: int
    #: errors / requests; None when the agent had no requests (no data is not 0%).
    error_rate: float | None
    cost_usd: float
    prev_cost_usd: float
    budget_usd: float
    budget_ratio: float
    status: Level
    #: "예산 142.0%", "오류율 3.4%": the lines this agent crossed. Empty when it is fine.
    reasons: list[str]
    change: str | None


class KpisRead(_ApiModel):
    total_cost_usd: float
    prev_cost_usd: float
    total_requests: int
    error_rate: float | None
    error_limit: float
    agents_over_warn: int
    agent_count: int


class OverviewRead(_ApiModel):
    """Everything the control tower screen shows, in one response."""

    period_start: dt.date
    period_end: dt.date
    days: int
    briefing: BriefingRead
    kpis: KpisRead
    agents: list[AgentRead]
