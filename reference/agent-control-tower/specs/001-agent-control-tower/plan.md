# Implementation Plan: Agent Control Tower

**Spec**: spec.md | **Team Standard**: team-web-standards 1.0.0

## Technical Context

Team Profile 고정값 (바꾸지 않습니다): React 19 + Vite 8 + TypeScript strict, FastAPI + SQLAlchemy 2 + SQLite,
pytest + Vitest, golden path = team-starter scaffold, 승인 패키지만 (chart library, pandas 없음).
원천 데이터: `data/agents.csv`는 읽기 전용, 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재, 집계는 SQL.

## Team Standard Check

| 원칙 | 이 기능의 결정 | 상태 |
|---|---|---|
| I Team Profile Stack | 추가 패키지 없음 | PASS |
| II Golden Path First | team starter 위에 domain `agents`만 추가, 팀 소유 파일 수정 없음 | PASS |
| III Domain Modules and Contracts | `backend/app/agents/`, `frontend/src/features/agents/`, error envelope, `shared/api/client.ts` | PASS |
| IV Contoso Design System | `AppShell` → `Briefing` → `QueryValue` 4개 → `Blueprint` 도면(T9) → `DataTable`, 문장은 `app.insights` builder | PASS |
| V Test-First Acceptance | AC마다 pytest와 Vitest를 먼저 작성 | PASS |

## Backend: `backend/app/agents/`

- models.py: `AgentUsage` 표 (CSV 한 행 = agent 하나)
- schemas.py: `AgentCsvRow`(CSV 검증), `AgentRead`, `KpisRead`, `OverviewRead`
- repository.py: `replace_all`(적재), `list_agents`, `totals`(SQL 합계)
- service.py: `load_source_data`, agent별 상태(`level`, `worst`), insight, `get_overview`
- routes.py: `GET /api/agents/overview`, 적재 오류는 `DataFileError`로 envelope 응답

API: `GET /api/agents/overview` → `{ periodStart, periodEnd, days, briefing: { headline, insights[] },
kpis: { totalCostUsd, prevCostUsd, totalRequests, errorRate, errorLimit, agentsOverWarn, agentCount }, agents[] }`

## Briefing (control tower)

| AC | 조건 | `app.insights` builder | 근거 widget id |
|---|---|---|---|
| AC2 | `cost_usd / budget_usd` > 100% 위험, > 90% 주의 | `limit_insight` | `widget-agents` |
| AC2 | `errors / requests` > 2% 위험 | `rate_insight` | `widget-agents` |
| AC2 | 비용이 직전 30일보다 30% 이상 감소 | `saving_insight` | `widget-agents` |
| AC1 | 총 비용, 직전 대비, 조치할 일 건수, 가장 급한 일 | `headline` | — |

원인은 그 agent의 `change_date`, `change_note`(`event_text`). 순서는 `rank`(위험 → 주의 → 개선, 기준선 대비 배수 순).

## Frontend: `frontend/src/features/agents/`

api.ts (types + `fetchOverview` through `shared/api/client.ts`), useOverview.ts (loading/ready/error + retry),
ControlTower.tsx (screen), agents.test.tsx. 화면 순서: `Briefing` 요약 → `overview` 슬롯의 "핵심 지표"(`QueryValue` × 4) → 우선순위 카드
→ `WidgetGroup` "02 · BLUEPRINT 비용 도면"(`Widget id="widget-blueprint"` + `Blueprint`, tree는 `groupBlueprint`:
전체 → 부서 → agent, value = costUsd, severity = status, note = 이유 · 변경)
→ `WidgetGroup` "03 · AGENTS"(`Widget id="widget-agents"` + `DataTable`, `SeverityBadge`). App.tsx: `AppShell width="wide"`.

## Tests (one per AC, written first)

| AC | pytest (`backend/tests/test_agents.py`) | Vitest (`agents.test.tsx`) |
|---|---|---|
| AC1 | headline 문장 정확히 | headline 표시 |
| AC2 | insight 4개 순서, 제목·설명·원인 문장 | insight 카드의 등급, 원인, 조치, 근거 링크 |
| AC3 | KPI 값 | 카드 4개의 값과 증감 |
| AC4 | 부서 · agent 값 (같은 응답) | 도면, 부서를 누르면 시트에 agent와 이유 |
| AC5 | 행 순서, 상태, 이유 | 표 순서, 상태 단어, 열 정렬 |
| AC6 | 빈 CSV, 깨진 CSV의 envelope | loading, empty, 연결 실패와 다시 시도 |
