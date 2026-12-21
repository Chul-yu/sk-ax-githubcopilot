"""HTTP routes for the agent control tower. Translation only; rules live in service.py."""

from __future__ import annotations

from collections.abc import Iterator

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.agents import service
from app.agents.schemas import OverviewRead
from app.db import get_session
from app.errors import DataFileError

router = APIRouter(prefix="/api/agents", tags=["agents"])


def loaded_session(
    request: Request, session: Session = Depends(get_session)
) -> Iterator[Session]:
    """A session, or the data-file error recorded at startup."""
    error: str | None = getattr(request.app.state, "data_error", None)
    if error:
        raise DataFileError(error)
    yield session


@router.get("/overview", response_model=OverviewRead)
def read_overview(session: Session = Depends(loaded_session)) -> OverviewRead:
    """Briefing, KPIs, and the agent table for the last 30 days."""
    return service.get_overview(session)
