from __future__ import annotations

import datetime as dt
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator
from pydantic.alias_generators import to_camel

from app.insights import BriefingRead


class AgentCsvRow(BaseModel):
    model_config = ConfigDict(extra="ignore")

    agent_id: str = Field(min_length=1, max_length=32)
    agent_name: str = Field(min_length=1, max_length=160)
    department: str = Field(min_length=1, max_length=120)
    model: str = Field(min_length=1, max_length=120)
    model_tier: str = Field(min_length=1, max_length=32)
    requests: int = Field(ge=0)
    errors: int = Field(ge=0)
    cost_usd: float = Field(ge=0)
    prev_cost_usd: float = Field(ge=0)
    budget_usd: float = Field(gt=0)
    change_date: dt.date | None = None
    change_note: str | None = Field(default=None, max_length=500)

    @field_validator("change_date", "change_note", mode="before")
    @classmethod
    def empty_optional_fields_are_none(cls, value: object) -> object:
        return None if value == "" else value


class _ApiModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class AgentRead(_ApiModel):
    id: str
    name: str
    department: str
    requests: int
    errors: int
    error_rate: float | None
    cost_usd: float
    previous_cost_usd: float
    budget_usd: float
    budget_usage_rate: float | None
    change_date: dt.date | None
    change_note: str | None
    severity: Literal["alert", "warn", "ok"]


class SummaryRead(_ApiModel):
    total_cost_usd: float
    previous_cost_usd: float
    total_requests: int
    total_errors: int
    overall_error_rate: float | None
    budget_over_90_count: int
    agent_count: int


class DashboardRead(_ApiModel):
    period_start: dt.date
    period_end: dt.date
    previous_start: dt.date
    previous_end: dt.date
    summary: SummaryRead
    briefing: BriefingRead
    agents: list[AgentRead]
