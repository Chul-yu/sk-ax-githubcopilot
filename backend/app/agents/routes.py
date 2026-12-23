from __future__ import annotations

from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.agents.schemas import DashboardRead
from app.agents.service import build_dashboard
from app.db import get_session
from app.errors import DataFileError

router = APIRouter(prefix="/api/agents", tags=["agents"])


@router.get("/dashboard", response_model=DashboardRead)
def dashboard(request: Request, session: Session = Depends(get_session)) -> DashboardRead:
    data_error: DataFileError | None = request.app.state.data_error
    if data_error is not None:
        raise data_error
    return build_dashboard(session)
