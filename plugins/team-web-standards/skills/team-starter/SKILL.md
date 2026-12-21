---
name: team-starter
description: 'Contoso 팀 표준 tech stack과 golden path starter. USE FOR: Spec Kit plan/tasks 작성, /speckit-implement 시작, 새 web app 또는 API 생성, 기술 스택이나 폴더 구조 결정. DO NOT USE FOR: 화면 스타일 세부 규칙(team-ui), 적합도 점검(team-check).'
license: MIT
compatibility: 'Requires Node.js 22.12+, Python 3.12+, and uv. Works in VS Code Copilot Chat and Copilot CLI.'
metadata:
  author: Contoso Web Platform Team (sample)
  version: 1.0.0
---

# team-starter — Contoso 표준 스택과 golden path

이 skill은 Contoso Web 팀의 **규범형 Team Profile**입니다. 아래 값은 프로젝트마다 다시
고르지 않습니다. 경로는 모두 **이 SKILL.md가 있는 폴더 기준 상대 경로**입니다.
전체 기준은 [references/team-profile.md](references/team-profile.md)에 있습니다.

## 1. Team Profile (고정 값)

| 영역 | 표준 |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 6 `strict`, Vitest 5 + Testing Library |
| Backend | Python 3.12+, FastAPI, SQLAlchemy 2, pydantic 2, SQLite, pytest, uv |
| 원천 데이터 | `data/`의 CSV 등 파일 → 시작할 때 `app.ingest.read_csv`로 검증 → SQLite. 집계는 SQL |
| Runtime | Node.js 24 LTS (최소 22.12), Python 3.12 |
| 실행 | 루트에서 `npm run dev` → Web `http://localhost:5173`, API `http://localhost:8000` (`/api` proxy) |
| Error | `{"error": {"code": "...", "message": "..."}}` 하나의 형식 |
| UI | `AppShell` + Contoso UI kit + `var(--ct-*)` token (light/dark). 차트는 UI kit dashboard widget. 부품은 `team-ui`, 화면 골격과 pattern(control tower T1–T8, dashboard D1–D8)은 `team-design` skill |
| Insight | 운영 화면의 briefing 문장과 조치 목록은 server가 `app.insights`로 계산(규칙, LLM 없음) |

승인 패키지 밖의 framework, UI library, CSS framework, HTTP client, 차트 library, pandas를 추가하지 않습니다.
필요하면 설치하지 말고 plan의 **Open questions**에 남깁니다. Hook이 미승인 설치를 차단합니다.

## 2. Golden path로 시작

`backend/`와 `frontend/`가 없으면 직접 만들지 말고 starter를 먼저 생성합니다.
`npm create vite`, `create-react-app`, `create-next-app`은 사용하지 않습니다.

```bash
node <이 skill 폴더>/scripts/scaffold.mjs . --name "<App 이름>"
npm run setup
```

`<이 skill 폴더>`는 이 SKILL.md가 있는 폴더의 절대 경로입니다. 모르면 설치된
`team-web-standards` plugin 아래에서 `team-starter/scripts/scaffold.mjs`를 찾습니다
(예: `~/.copilot/installed-plugins`).

starter가 이미 제공하는 것 (다시 만들지 않음):

| 경로 | 내용 |
|---|---|
| `backend/app/main.py` | `create_app(db_url, data_path)` factory. domain router를 여기에 `include_router`, `app.state.data_dir` |
| `backend/app/db.py` | `Base`, `get_session` dependency (SQLite) |
| `backend/app/errors.py` | `AppError`, `InvalidInputError`, `NotFoundError`, `DataFileError`, 팀 error envelope handler |
| `backend/app/ingest.py` | `read_csv(path, RowModel)`: CSV를 pydantic model로 검증. 오류는 파일 이름과 행 번호. `data_dir()` |
| `backend/app/insights.py` | Control tower insight builder: `limit_insight`(예산), `rate_insight`(오류율 등 기준 비율), `saving_insight`(비용 절감), `headline`, `rank`, 상태 `level`·`worst`, 문장 형식(`pct`, `change_words`, `usd`, `day`, `event_text`, `josa`), 응답 model `InsightRead`, `BriefingRead`(camelCase) |
| `backend/tests/conftest.py` | `client` fixture (테스트마다 별도 SQLite) |
| `frontend/src/shared/api/client.ts` | `apiGet`, `apiPost`, `ApiError` (유일한 `fetch` 호출 위치) |
| `frontend/src/shared/ui/` | Layout(`AppShell`, `PageHeader`, `SplitLayout`, `Card`), control(`Button`, `TextField`, `TextAreaField`, `SelectField`, `SegmentedControl`), 상태(`Skeleton`, `StatusMessage`, `SeverityBadge`, `Tag`, `Stat`), dashboard(`TemplateBar`, `WidgetGroup`, `Widget`, `QueryValue`, `Timeseries`, `TopList`, `DataTable`), control tower(`Briefing`, `InsightCard`, `ActionList`, `EventStream`), 숫자 helper(`formatCompact`, `formatUsd`, `formatPercent`, `formatDay`, `changeBetween`, `severityOf`) |
| `frontend/src/shared/styles/` | `tokens.css`(light/dark, motion, type scale), `components.css`(Contoso Blueprint). 팀 소유, 수정 금지 |
| `scripts/dev.mjs` | API와 Web을 함께 기동 |
| `.github/copilot-instructions.md`, `.github/instructions/` | 이후 모든 요청에 붙는 팀 규칙 (backend, frontend `applyTo`) |

## 3. Backend domain 패턴

새 domain은 `backend/app/<domain>/`에 아래 파일을 만듭니다.

| 파일 | 책임 |
|---|---|
| `models.py` | SQLAlchemy 2 `Mapped` model (`Base` 상속) |
| `schemas.py` | Pydantic 요청/응답 DTO. 길이 제한은 service에서도 검증 |
| `repository.py` | Session을 받아 SELECT/INSERT. 다른 계층은 DB를 직접 만지지 않음 |
| `service.py` | 업무 규칙과 validation. 위반 시 `InvalidInputError` |
| `routes.py` | `APIRouter(prefix="/api/<domain>")`. `Depends(get_session)`으로 service 호출 |

* `HTTPException`을 직접 던지지 않고 `app.errors`의 예외를 사용합니다.
* `main.py`에서 `app.include_router(<domain>_router)`로 연결합니다.
* 원천 파일이 있으면 `schemas.py`에 행 model(snake_case, CSV 열 이름 그대로)을 두고, `service.py`의
  `load_source_data(session, data_dir)`가 `read_csv`로 읽어 `repository.replace_all`로 적재합니다.
  `main.py`는 시작할 때 이를 호출하고, `DataFileError`는 저장해 두었다가 API 요청에서 envelope로 돌려줍니다.
* Dashboard API는 조건 하나에 응답 하나(`GET /api/<domain>/dashboard?days=&<scope>=`)로 모든 widget 데이터를 묶습니다.
* Control tower는 같은 응답에 `briefing`(headline, insights), `actions`, `events`를 넣습니다. `backend/app/<domain>/briefing.py`가
  plan의 builder 표대로 `app.insights` 함수로 문장을 만들고, 테스트는 fixture로 문장까지 정확히 비교합니다.
* 테스트는 `backend/tests/test_<domain>.py`에 수용 기준마다 하나 이상 작성합니다.

## 4. Frontend feature 패턴

새 기능은 `frontend/src/features/<domain>/`에 둡니다.

| 파일 | 책임 |
|---|---|
| `api.ts` | `apiGet`/`apiPost`로 backend 호출. `fetch` 직접 호출 금지 |
| `model.ts` | 타입과 입력 validation (React import 없음) |
| `<Feature>Page.tsx` 등 | 화면. `team-design`의 page anatomy와 `team-ui`의 UI kit만 사용 |
| `<feature>.test.tsx` | 수용 기준마다 사용자 관점 테스트. `vi.stubGlobal('fetch', ...)`로 API를 대체 |

화면은 `frontend/src/app/App.tsx`에서 `<AppShell appName="..." description="...">`로 감쌉니다. Dashboard는 `width="wide"`.

## 5. Spec Kit 단계별 적용

| 단계 | 할 일 |
|---|---|
| `/speckit-plan` | Technical Context와 Project Structure를 위 표로 채우고 Team Standard Check 표를 작성. UI Design 절은 `team-design` 절차로 작성 |
| `/speckit-tasks` | T001 golden path scaffold → backend 테스트/구현 → frontend 테스트/구현 → 마지막 `/team-check` |
| `/speckit-implement` | scaffold → `npm run setup` → 테스트 먼저 → 구현 → 완료 기준 실행 |

## 6. 완료 기준

완료를 보고하기 전에 실행하고 결과를 그대로 보고합니다.

```bash
npm run test:api
npm run test:web
npm run build
node <이 skill 폴더>/../team-check/scripts/check.mjs .
```

Team check는 **12/12**여야 합니다. 실행하지 않은 명령을 통과했다고 보고하지 않습니다.
