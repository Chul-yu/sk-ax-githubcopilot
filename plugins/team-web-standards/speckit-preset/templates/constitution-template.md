# Contoso Web Team Constitution

이 저장소는 **team-web-standards 1.0.0**을 따릅니다. 이 문서는 Contoso 팀 공통 원칙이며
모든 Spec Kit 산출물(spec, plan, tasks)과 구현이 지킵니다. 기술 값의 상세는
`team-web-standards` plugin의 `team-starter`, `team-ui`, `team-check` skill이 기준입니다.

## Core Principles

### I. Team Profile Stack (NON-NEGOTIABLE)

Frontend는 React 19, Vite 8, TypeScript 6 strict, Backend는 Python 3.12+, FastAPI,
SQLAlchemy 2, SQLite로 만듭니다. Runtime 하한은 Node.js 22.12, Python 3.12입니다.
승인 목록에 없는 framework, UI library, CSS framework, HTTP client를 추가하지 않습니다.
필요하면 plan의 Open questions에 근거를 남기고 팀 승인을 받습니다.

### II. Golden Path First

새 앱은 `team-starter` skill의 `scripts/scaffold.mjs`로 시작합니다. 다른 generator를
사용하지 않습니다. 팀 소유 파일(`tokens.css`, `components.css`, `standard.ts`,
`.team/standard.json`)은 수정하지 않고, plugin 새 version이 나오면 `--sync`로 갱신합니다.

### III. Domain Modules and Contracts

Backend 기능은 `backend/app/<domain>/`의 models, schemas, repository, service, routes로
나눕니다. 모든 API 오류는 `{"error": {"code", "message"}}` 형식입니다. Frontend 기능은
`frontend/src/features/<domain>/`에 두고 API는 `shared/api/client.ts`로만 호출합니다.
원천 데이터 파일(CSV 등)은 수정하지 않고 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재하며,
집계는 SQL로 합니다.

### IV. Contoso Design System

모든 화면은 `AppShell`과 Contoso UI kit으로 조립하고 `var(--ct-*)` token만 사용합니다.
화면 골격은 `team-design` skill을 따릅니다. 매일 판단과 조치를 이끄는 운영 화면(control tower)은
맨 위 briefing(headline 한 문장 + insight 3~5개, 각각 숫자 · 원인 · 조치 · 근거 widget 링크) → 핵심 지표
(`QueryValue`, 비교 기준이 있는 숫자) → 근거 widget(`DataTable`, 차트) 순서입니다. 상태는 색 + 모양 + 단어로
표시하고, 데이터 없음은 0이 아닙니다. Insight 문장은 server가 `app.insights` builder(`limit_insight`,
`rate_insight`, `saving_insight`, `headline`, `rank`)로 만들고 문장까지 테스트합니다. 데이터를 다루는 화면은
loading, empty, error 상태를 표시하고, 모든 입력은 label과 연결하며, light/dark와 reduced motion을 지원합니다.

### V. Test-First Acceptance (NON-NEGOTIABLE)

spec의 수용 기준마다 backend(pytest)와 frontend(Vitest)에서 관찰 가능한 동작을 검증하는
테스트를 먼저 작성하고 실패를 확인한 뒤 구현합니다. 테스트 기대값을 구현에 맞춰
약화하지 않습니다.

## Quality Gates

| Gate | 명령 | 기준 |
|---|---|---|
| Backend tests | `npm run test:api` | 전부 통과 |
| Frontend tests | `npm run test:web` | 전부 통과 |
| Build | `npm run build` | 성공 |
| Team Check | `/team-check` | 12/12 |

## Development Workflow

이 preset은 Spec Kit의 specify, plan, tasks, implement를 짧은 팀 버전으로 바꿉니다.

1. `/speckit-specify`는 spec.md 하나만 씁니다: 사용자 가치와 수용 기준(AC), 기술 선택은 쓰지 않습니다.
2. `/speckit-plan`은 plan.md 하나만 씁니다: Team Profile은 고정, domain 설계와 builder 선택만 추가합니다.
3. `/speckit-tasks`는 12개 이하의 task로 golden path → 테스트 → 구현 → gate(`/team-check`) 순서를 지킵니다.
4. `/speckit-implement`의 완료 보고에는 실행한 명령과 결과를 그대로 적습니다.

## Governance

이 constitution은 다른 관행보다 우선합니다. 원칙과 기술 값의 변경은
`team-web-standards` plugin의 새 version으로만 배포합니다. 프로젝트별 예외는 plan의
Complexity Tracking에 이유와 만료 조건을 기록하고 팀 승인을 받습니다.

**Version**: 1.0.0 | **Ratified**: 2026-12-09 | **Last Amended**: 2026-12-09
