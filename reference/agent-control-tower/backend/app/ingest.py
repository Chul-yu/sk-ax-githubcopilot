"""Team CSV ingestion: read a data file into validated pydantic rows.

Domains load their source files once at startup and store them through their repository:

    rows = read_csv(data_dir / "agents.csv", AgentCsvRow)

A missing file or a bad row raises DataFileError with the file name and line number,
so the API fails fast with a message a person can act on.
"""

from __future__ import annotations

import csv
import os
from pathlib import Path
from typing import TypeVar

from pydantic import BaseModel, ValidationError

from app.errors import DataFileError

DEFAULT_DATA_DIR = Path(__file__).resolve().parents[2] / "data"

RowT = TypeVar("RowT", bound=BaseModel)


def data_dir() -> Path:
    """Return the source data folder from TEAM_APP_DATA or <project>/data."""
    return Path(os.environ.get("TEAM_APP_DATA", str(DEFAULT_DATA_DIR)))


def read_csv(path: Path, row_model: type[RowT]) -> list[RowT]:
    """Read a UTF-8 CSV file with a header row; validate every row with row_model."""
    if not path.is_file():
        raise DataFileError(f"데이터 파일이 없습니다: {path.name}")
    rows: list[RowT] = []
    with path.open(encoding="utf-8-sig", newline="") as handle:
        for line, record in enumerate(csv.DictReader(handle), start=2):
            try:
                rows.append(row_model.model_validate(record))
            except ValidationError as exc:
                first = exc.errors()[0]
                field = ".".join(str(part) for part in first.get("loc", ()))
                raise DataFileError(f"{path.name} {line}행 {field}: {first.get('msg', '형식 오류')}") from exc
    return rows
