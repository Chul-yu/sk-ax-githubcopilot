"""Team error envelope: every error is {"error": {"code": "...", "message": "..."}}.

Domain code raises AppError subclasses. Do not raise fastapi.HTTPException directly.
"""

from __future__ import annotations

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException


class AppError(Exception):
    """Base class for errors that map to the team error envelope."""

    status_code = 400
    code = "BAD_REQUEST"

    def __init__(self, message: str) -> None:
        super().__init__(message)
        self.message = message


class InvalidInputError(AppError):
    """Input that breaks a business rule."""

    status_code = 422
    code = "VALIDATION_ERROR"


class NotFoundError(AppError):
    """A requested resource does not exist."""

    status_code = 404
    code = "NOT_FOUND"


class DataFileError(AppError):
    """A source data file is missing or has an invalid row (see app.ingest)."""

    status_code = 500
    code = "DATA_ERROR"


def error_body(code: str, message: str) -> dict[str, dict[str, str]]:
    """Build the team error envelope."""
    return {"error": {"code": code, "message": message}}


def register_error_handlers(app: FastAPI) -> None:
    """Map every error path to the team envelope."""

    @app.exception_handler(AppError)
    async def handle_app_error(_: Request, exc: AppError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content=error_body(exc.code, exc.message))

    @app.exception_handler(RequestValidationError)
    async def handle_request_validation(_: Request, exc: RequestValidationError) -> JSONResponse:
        errors = exc.errors()
        first = errors[0] if errors else {}
        field = ".".join(str(part) for part in first.get("loc", ())[1:])
        detail = str(first.get("msg", "invalid input"))
        message = f"{field}: {detail}" if field else "입력값이 올바르지 않습니다."
        return JSONResponse(status_code=422, content=error_body("VALIDATION_ERROR", message))

    @app.exception_handler(StarletteHTTPException)
    async def handle_http_error(_: Request, exc: StarletteHTTPException) -> JSONResponse:
        code = "NOT_FOUND" if exc.status_code == 404 else "HTTP_ERROR"
        return JSONResponse(status_code=exc.status_code, content=error_body(code, str(exc.detail)))
