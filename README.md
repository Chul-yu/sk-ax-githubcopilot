# Agent Control Tower

> 사내 AI agent 운영 책임자가 30일 비용, 문제가 있는 agent, 우선 조치를 확인하는 control tower입니다.

## 화면 안내

- 기간은 2026-11-01~2026-11-30이며, 비용 변화는 직전 30일(2026-10-02~2026-10-31)과 비교합니다.
- 맨 위 한 문장 briefing과 위험·주의·개선 insight가 상황과 근거, 권장 조치를 요약합니다.
- 총비용, 요청 수, 전체 오류율(2% 기준), 예산 사용률 90% 초과 agent 수를 KPI로 보여 줍니다.
- 비용 도면에서 전체→부서→agent를 살펴보고, 위험도가 높은 순서의 표에서 비용·예산·오류·최근 변경을 확인합니다.
- 첫 버전은 가상 CSV의 고정 기간을 사용하며 기간/부서 필터, 데이터 수정, 로그인과 알림은 제공하지 않습니다.

## 실행

```bash
npm run setup     # frontend npm install + backend uv sync
npm run dev       # API :8000 + Web :5173
```

브라우저에서 <http://localhost:5173>을 엽니다.

원천 데이터는 `data/agents.csv`이며 읽기 전용입니다. 앱 시작 시 행을 검증해 SQLite에 적재합니다.

## 검증

| 목적 | 명령 |
|---|---|
| Backend tests | `npm run test:api` |
| Frontend tests | `npm run test:web` |
| Type check | `npm run typecheck` |
| Build | `npm run build` |
| Team conformance | `/team-check` (12/12) |

## 구조

```text
backend/app/<domain>/     models, schemas, repository, service, routes
backend/tests/            pytest (수용 기준마다 1개 이상)
data/                     원천 데이터 파일(있으면). 수정하지 않고 시작할 때 SQLite에 적재
frontend/src/app/         화면 조립 (AppShell)
frontend/src/features/    기능별 components, model, api, 테스트
frontend/src/shared/      Contoso UI kit, API client, design tokens (팀 소유)
specs/                    Spec Kit 산출물
```
