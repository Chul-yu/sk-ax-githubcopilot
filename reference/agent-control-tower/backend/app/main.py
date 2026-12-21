"""Application factory. Each domain adds its router here.

Run with: uv run uvicorn --factory app.main:create_app --port 8000
"""

from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from sqlalchemy.orm import sessionmaker

from app.agents.routes import router as agents_router
from app.agents.service import load_source_data
from app.db import Base, create_db_engine, database_url
from app.errors import DataFileError, register_error_handlers
from app.health.routes import router as health_router
from app.ingest import data_dir


def create_app(db_url: str | None = None, data_path: Path | None = None) -> FastAPI:
    """Create the API with its database, source data folder, error handlers, and routers."""
    app = FastAPI(title="Agent Control Tower API", version="0.1.0")
    engine = create_db_engine(db_url or database_url())
    Base.metadata.create_all(engine)
    app.state.session_factory = sessionmaker(bind=engine, expire_on_commit=False)
    app.state.data_dir = data_path or data_dir()

    # The CSV file is the source of truth; a broken file is reported through the API, not a crash.
    app.state.data_error = None
    try:
        with app.state.session_factory() as session:
            load_source_data(session, app.state.data_dir)
    except DataFileError as exc:
        app.state.data_error = exc.message

    register_error_handlers(app)
    app.include_router(health_router)
    app.include_router(agents_router)
    return app
