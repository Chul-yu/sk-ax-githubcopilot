"""HTTP routes for the health check."""

from __future__ import annotations

from fastapi import APIRouter

router = APIRouter(prefix="/api/health", tags=["health"])


@router.get("")
def read_health() -> dict[str, str]:
    """Report that the API is running."""
    return {"status": "ok"}
