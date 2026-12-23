---
description: 'Contoso FastAPI backend 규칙: domain 구조, error envelope, SQLAlchemy 2, pytest'
applyTo: 'backend/**/*.py'
---

# Backend 규칙

## 구조

* 기능은 `backend/app/<domain>/`의 `models.py`, `schemas.py`, `repository.py`,
  `service.py`, `routes.py`로 나눕니다.
* `routes.py`는 HTTP 변환만 합니다. 업무 규칙과 입력 검증은 `service.py`에 둡니다.
* DB 접근은 `repository.py`만 합니다. `Session`은 `Depends(get_session)`으로 받습니다.
* 새 router는 `backend/app/main.py`의 `create_app()`에서 `include_router`로 연결합니다.

## 원천 데이터 파일

* `data/`의 CSV는 원천입니다. 수정하지 않고, 시작할 때 읽어 SQLite에 적재합니다.
* `app.ingest.read_csv(path, RowModel)`로 읽습니다. 행마다 pydantic model로 검증하고, 잘못된 행은
  `DataFileError`(`DATA_ERROR`, 파일 이름과 행 번호)가 됩니다. `csv` module을 직접 쓰지 않습니다.
* 폴더는 `app.state.data_dir`(기본 `data/`, 환경 변수 `TEAM_APP_DATA`)에서 받습니다. 테스트는
  `create_app(db_url, data_path)`에 작은 fixture CSV 폴더를 넘깁니다.
* 집계는 SQL(`func.sum`, `group_by`)로 합니다. 행을 모두 Python으로 가져와 더하지 않습니다.

## Insight (control tower)

* Briefing과 insight는 화면 응답에 함께 넣고 `backend/app/<domain>/service.py`에서 계산합니다.
* Insight 문장은 `app.insights` builder로 만듭니다. 직접 f-string으로 쓰지 않습니다: 한도(예산) `limit_insight`
  (90% 주의, 100% 위험), 기준 초과 비율(오류율) `rate_insight`, 비용 절감 `saving_insight`(30% 이상 감소 = 개선),
  요약 한 문장 `headline`, 순서 `rank`(위험 → 주의 → 개선). 원인 문장은 `event_text(날짜, 변경 내용)`.
  Builder는 해당 없으면 None을 돌려주므로 행마다 호출하고 None을 거릅니다.
* 표의 상태는 `level(값, warn=..., alert=...)`과 `worst(...)`로 정합니다. 문장 형식은 `pct`, `change_words`, `usd`,
  `day`, `josa`. 응답 model은 `InsightRead`, `BriefingRead`(camelCase)입니다.
* 숫자는 widget과 같은 query에서 가져옵니다. 원인은 데이터로 확인한 것만 문장에 넣습니다.
* 테스트는 손으로 계산할 수 있는 fixture로 headline과 insight 문장을 정확히 비교합니다.

## 오류

* 모든 오류 응답은 `{"error": {"code": "...", "message": "..."}}`입니다.
* `fastapi.HTTPException`을 직접 던지지 않고 `app.errors`의 `InvalidInputError`,
  `NotFoundError`, `DataFileError`를 사용합니다.
* `message`는 사용자가 이해할 수 있는 한국어 문장으로 씁니다.

## SQLAlchemy 2

* Model은 `Mapped[...]`와 `mapped_column`을 사용합니다.
* 조회는 `session.scalars(select(...))`, SQL 문자열 조립은 금지합니다.

## 테스트

* `backend/tests/test_<domain>.py`에 수용 기준마다 하나 이상 작성합니다.
* `client` fixture(`tests/conftest.py`)를 사용합니다. 테스트마다 별도 SQLite 파일이 생깁니다.
* 테스트 이름에 수용 기준을 담습니다. 예: `test_invalid_title_is_rejected_with_reason`.
