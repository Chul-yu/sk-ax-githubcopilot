"""SQLAlchemy 2 base, engine, and request-scoped sessions (SQLite)."""

from __future__ import annotations

import os
from collections.abc import Iterator
from pathlib import Path

from fastapi import Request
from sqlalchemy import create_engine
from sqlalchemy.engine import Engine
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker

DEFAULT_DB_PATH = Path(__file__).resolve().parents[1] / "data" / "app.db"


class Base(DeclarativeBase):
    """Base class for every ORM model."""


def database_url() -> str:
    """Return the SQLite URL from TEAM_APP_DB or the default data file."""
    path = Path(os.environ.get("TEAM_APP_DB", str(DEFAULT_DB_PATH)))
    path.parent.mkdir(parents=True, exist_ok=True)
    return f"sqlite:///{path}"


def create_db_engine(url: str) -> Engine:
    """Create an engine that FastAPI worker threads can share."""
    return create_engine(url, connect_args={"check_same_thread": False})


def get_session(request: Request) -> Iterator[Session]:
    """FastAPI dependency that yields one session per request."""
    factory: sessionmaker[Session] = request.app.state.session_factory
    with factory() as session:
        yield session
