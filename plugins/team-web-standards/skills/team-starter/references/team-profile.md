# Team Profile — team-web-standards 1.0.0

이 문서는 Contoso Web 팀의 **규범형 표준**입니다. 프로젝트마다 다시 고르지 않을 값을
미리 고정합니다. 고객 팀에 맞게 바꿀 때는 이 표와 같은 폴더의
[`team-profile.json`](team-profile.json), [`../assets/starter/`](../assets/starter/)만 교체합니다.

## 표준 값

| 영역 | 표준 |
|---|---|
| Frontend | React 19, Vite 8, TypeScript 6 `strict`. `any` 금지 |
| Backend | Python 3.12+, FastAPI, SQLAlchemy 2, pydantic 2, SQLite, uv |
| 원천 데이터 | 파일(CSV 등)은 수정하지 않고 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재. 집계는 SQL |
| Runtime | Node.js 24 LTS (최소 22.12). `engines.node`, `requires-python`, `.nvmrc`, `.python-version`에 명시 |
| 구조 | `backend/app/<domain>/`에 `models`, `schemas`, `repository`, `service`, `routes`. `frontend/src/features/<domain>/` |
| 실행 | Web 5173, API 8000. 루트에서 `npm run dev` 한 줄로 둘 다 기동 |
| Error | 모든 API 오류는 `{"error": {"code": "...", "message": "..."}}` 하나의 형식 |
| API 호출 | `frontend/src/shared/api/client.ts`만 `fetch`를 호출. 화면 코드는 client 함수만 사용 |
| UI | `AppShell`, Contoso UI kit, `var(--ct-*)` token만 사용 (light/dark). overview-first 화면 골격, control tower 규칙 T1–T8, dashboard 규칙 D1–D8, Contoso Blueprint 시각 언어 (`team-design`). 차트는 UI kit widget. loading, empty, error 상태 표시 |
| Test | 수용 기준 하나에 테스트 하나. pytest와 Vitest |
| 금지 | 다른 framework, CSS framework, UI library, HTTP client, 차트 library, data frame library 추가. 색상 값 직접 입력. 팀 소유 파일 수정 |

## 승인 패키지

| 구분 | Package |
|---|---|
| npm | `react`, `react-dom`, `vite`, `@vitejs/plugin-react`, `typescript`, `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/dom`, `@testing-library/jest-dom`, `@testing-library/user-event`, `@types/react`, `@types/react-dom`, `@types/node` |
| Python | `fastapi`, `uvicorn`, `sqlalchemy`, `pydantic`, `pytest`, `httpx`, `httpx2` |

목록에 없는 예: Next.js, Express, Flask, Django, Tailwind CSS, Bootstrap, MUI,
styled-components, axios, Redux, Zustand, moment, lodash, requests, Recharts, Chart.js, D3, ECharts, pandas, polars.

## 팀 소유 파일

아래 파일은 Design System 팀과 Platform 팀이 소유합니다. 프로젝트에서 직접 고치지 않고,
plugin 새 version이 나오면 `scaffold.mjs --sync`로 갱신합니다. Hook이 편집을 차단합니다.

* `frontend/src/shared/styles/tokens.css`
* `frontend/src/shared/styles/components.css`
* `frontend/src/shared/ui/standard.ts`
* `.team/standard.json`

## 왜 규범형인가

AI agent는 요구사항만 받으면 그때그때 합리적인 stack을 고릅니다. 결과는 돌아가지만
팀마다, 사람마다, 실행마다 달라집니다. 규범형 profile은 **고를 필요가 없는 결정을
값으로 고정**해 리뷰, 운영, 보안 검토를 같은 기준으로 할 수 있게 합니다.
결정이 필요한 새 요구는 구현에서 우회하지 않고 plan의 Open questions로 올립니다.
