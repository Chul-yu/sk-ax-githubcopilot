# Implementation Plan: Agent Control Tower

**Spec**: spec.md | **Team Standard**: team-web-standards 1.0.0

## Technical Context

Team Profile 고정값 (바꾸지 않습니다): React 19 + Vite 8 + TypeScript strict, FastAPI + SQLAlchemy 2 + SQLite, pytest + Vitest, golden path = team-starter scaffold, 승인 패키지만 (chart library, pandas 없음).
원천 데이터 `data/agents.csv`는 읽기 전용이며 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재하고 집계는 SQL로 한다. 기간은 2026-11-01~2026-11-30, 비교 기간은 2026-10-02~2026-10-31로 고정한다.

## Team Standard Check

| 원칙 | 이 기능의 결정 | 상태 |
|---|---|---|
| I Team Profile Stack | 팀 고정 stack과 승인 패키지만 사용하고 새 의존성을 추가하지 않는다 | PASS |
| II Golden Path First | 기존 team-starter 구조와 팀 소유 UI kit을 재사용한다 | PASS |
| III Domain Modules and Contracts | agents domain 계층과 camelCase dashboard 응답, 공통 error envelope를 사용한다 | PASS |
| IV Contoso Design System | AppShell, UI kit, token, overview-first control tower, 접근성 상태를 적용한다 | PASS |
| V Test-First Acceptance | AC별 API와 화면 테스트를 먼저 작성하고 실패를 확인한 뒤 구현한다 | PASS |

## Backend: `backend/app/agents/`

- `models.py`: 검증된 agent 사용량과 변경 이력을 저장하는 SQLAlchemy model.
- `schemas.py`: CSV 행과 dashboard 응답 DTO; API 별칭은 camelCase.
- `repository.py`: SQLite agent 행 조회와 집계 query.
- `service.py`: 고정 기간 지표, agent 상태, 비용 도면 계층 데이터 계산.
- `routes.py`: dashboard 조회 endpoint와 service 연결.
- API: `GET /api/agents/dashboard` → `{periodStart, periodEnd, previousStart, previousEnd, summary: {totalCostUsd, previousCostUsd, totalRequests, totalErrors, overallErrorRate, budgetOver90Count, agentCount}, briefing: {headline, insights}, agents: [{id, name, department, requests, errors, errorRate, costUsd, previousCostUsd, budgetUsd, budgetUsageRate, changeDate, changeNote, severity}]}`

## Briefing (control tower)

| AC | 조건 | `app.insights` builder | 근거 widget id |
|---|---|---|---|
| AC1 | 30일 비용, 직전 기간 변화, 조치 수와 가장 급한 insight를 한 문장으로 요약 | `headline(30, total, previous, all_findings)` | `widget-agents` |
| AC2 | 예산 사용률 >90% (warn_at=0.9, >100% 위험), 각 agent 오류율 >2%, 비용 ≥30% 감소 후보를 모두 계산 | `limit_insight`, `rate_insight`, `saving_insight`; 전체 후보는 `rank`로 정렬, 표시 최대 4개 | `widget-agents` |

각 builder는 agent마다 호출하며 원인에는 해당 기간의 실제 `change_date`·`change_note`만 전달한다. 기록이 없으면 cause는 비우고 표에는 기록 없음으로 나타낸다. 예산 및 오류 상태는 `level`과 `worst`로 계산하며 표는 위험→주의→정상으로 정렬한다. `headline`에는 전체 후보를 전달해 조치 수가 화면에 보이는 insight 수 제한과 무관하게 위험+주의 전체를 세도록 한다. 조치는 builder 입력의 고정된 권고 문구로 제공하며 insight 문장을 직접 조립하거나 LLM을 호출하지 않는다.

## Frontend: `frontend/src/features/agents/`

- `api.ts`: dashboard 응답 타입 및 `shared/api/client.ts`를 통한 API 요청.
- `useAgentDashboard.ts`: loading/ready/error 상태, 재시도, `StatusMessage` 표시 상태 제공.
- `AgentControlTowerPage.tsx`: briefing, KPI, 도면, agent 표와 section navigation.
- `agent-control-tower.test.tsx`: 사용자 관점의 AC별 화면 검증.
- `App.tsx`: `AppShell width="wide"` navigation을 개요(`#main-content`), 비용 분석(`#widget-blueprint`), Agent 현황(`#widget-agents`)으로 연결한다. 고정 기간과 비교 기간은 상단 meta에 표시하며 필터는 두지 않는다.
- `Briefing title="운영 개요"`에 server headline과 overview slot을 두고, 그 안에 KPI 네 개(QueryValue, span 3)를 insight 카드보다 먼저 표시한다. insight 근거는 모두 실제 agent 표 widget으로 이동하며 별도 ActionList로 중복하지 않는다.
- `02 · BLUEPRINT` group의 `widget-blueprint`에서 `groupBlueprint`로 전체→부서→agent를 구성한다(value=비용, severity=상태, note=예산·오류 이유와 변경). 부서를 펼치면 선택 부서가 중심이 되고 같은 내용을 텍스트로 제공한다.
- `03 · AGENT 현황` group의 `widget-agents` DataTable은 alert→warn→ok 순서로 행을 표시하고 비용, 예산 사용률, 오류율, 최근 변경을 읽을 수 있게 제공한다. 표는 insight 근거 링크의 목적지다.
- **UI Design** — 첫 질문: “이번 30일에 무엇을 우선 조치해야 하며, 비용과 agent 상태의 근거는 무엇인가?”

| Group | Widget | Span | 답하는 질문 |
|---|---|---:|---|
| 01 · BRIEFING / OVERVIEW | Briefing + 총비용·총요청·전체 오류율·예산 90% 초과 수 QueryValue | 12 / 각 3 | 전체 상황과 비교 기준은 무엇인가? |
| 02 · BLUEPRINT | 비용 도면 | 12 | 어느 부서와 agent가 비용을 차지하는가? |
| 03 · AGENT 현황 | 우선순위 DataTable | 12 | 어떤 agent를 점검하고 근거를 볼 것인가? |

| Pattern 후보 | 판단 |
|---|---|
| Control Tower (Briefing + KPI + 근거 도면/표) | 채택: 아침 운영 판단과 우선 조치가 핵심이며 30일 비용·예산·오류 근거가 있다 |
| Operational Dashboard만 | 제외: 지표를 보고 사람이 우선순위와 조치를 해석해야 한다 |
| Bento Overview | 제외: KPI 타일만으로 agent별 근거와 계층별 비용을 설명하기 어렵다 |

색은 상태 token과 모양·단어를 함께 사용하고, 부서 색은 도면에서 일관되게 유지한다. USD는 통화 형식, 요청 수는 compact 정수, 비율은 소수점 한 자리, 날짜는 MM/DD로 표시한다. 모든 위젯은 제목·단위·근거를 제공하고 light/dark, keyboard 조작, reduced motion을 지원한다.

| 화면 상태 | 표시 |
|---|---|
| 첫 loading | KPI와 위젯 자리에 Skeleton과 “불러오는 중” 표시 |
| 데이터 없음 | 0으로 대체하지 않고 원천 데이터 확인 안내 |
| 서버 연결 오류 | 오류 안내와 다시 시도 버튼 |
| 데이터 준비됨 | 고정 기간의 briefing, 요약, 도면과 agent 표 |

## Tests (one per AC, written first)

| AC | pytest (`backend/tests/test_agents.py`) | Vitest (`agent-control-tower.test.tsx`) |
|---|---|---|
| AC1 | 고정 기간 합계·비교 변화율·조치 수·최우선 제목의 headline 문자열 | 첫 화면에서 server headline 한 문장과 근거 링크 이동 |
| AC2 | 90%·100%·2%·30% 경계, 후보별 문장·원인·조치·근거, 위험도 순위와 개선 후보 포함 | 3~4개 insight의 순서·수치·변경 없음 표시 및 표 연결 |
| AC3 | 전체 비용/요청/오류율과 예산 90% 초과 수 집계 | 4개 KPI와 비교 기준·2% 기준선 렌더링 |
| AC4 | 전체→부서→agent 비용 도면용 계층·상태·면적 데이터 | 부서 펼침과 텍스트 상세 확인 |
| AC5 | 다중 상태의 worst 계산, 정렬 및 변경 이력 필드 | 위험 우선 표와 상태 badge·이유·최근 변경 표시 |
| AC6 | 빈 dataset 및 dashboard 오류 결과 처리 | loading, empty, 연결 오류, 다시 시도 동작 |
