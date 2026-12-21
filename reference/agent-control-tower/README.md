---
description: 팀 표준으로 구성된 에이전트 운영 대시보드의 실행과 검증 방법입니다.
---

# Agent Control Tower

> Contoso **team-web-standards 1.0.0** golden path로 만든 웹앱입니다.

## 실행

```bash
npm run setup     # frontend npm install + backend uv sync
npm run dev       # API :8000 + Web :5173
```

브라우저에서 <http://localhost:5173>을 엽니다. API는 시작할 때 `data/agents.csv`를 검증해 SQLite에 적재합니다.
다른 데이터 폴더를 쓰려면 `TEAM_APP_DATA` 환경 변수에 경로를 넣습니다.

넓은 화면의 왼쪽 메뉴에서 **개요**, **비용 분석**, **Agent 현황**으로 이동할 수 있습니다.
좁은 화면에서는 같은 링크가 헤더 아래에 표시됩니다.

## 검증

| 목적 | 명령 |
|---|---|
| Backend tests | `npm run test:api` |
| Frontend tests | `npm run test:web` |
| Build | `npm run build` |
| Team conformance | `/team-check` (12/12) |

## 화면이 답하는 것

**Agent Control Tower** ([spec](specs/001-agent-control-tower/spec.md) · [plan](specs/001-agent-control-tower/plan.md) · [tasks](specs/001-agent-control-tower/tasks.md))

| 영역 | 내용 |
|---|---|
| Briefing | 최근 30일 요약 한 문장(총 비용, 직전 30일 대비, 조치할 일 건수) + insight 4개(위험 → 주의 → 개선). 각 insight는 숫자, 원인(그 agent의 변경 내용과 날짜), 조치, 근거 링크 |
| 01 · 핵심 지표 | 총 비용(직전 30일 대비), 총 요청, 전체 오류율(기준 2%), 예산 90%를 넘은 agent 수 |
| 02 · 비용 도면 | `Blueprint`(team-design T9): 가운데 전체 비용 → 안쪽 고리 부서 → 바깥 고리 agent(면적 = 비용, 상태 = 색 + 모양 + 빗금). 부서를 누르면 펼쳐지고 옆 시트가 agent별 비용, 비율, 이유를 글로 보여 줌 |
| 03 · Agent별 상태 | agent 20개, 위험한 agent부터. 상태(색 + 모양 + 단어)와 이유(예산 사용률, 오류율), 최근 변경 |

Briefing 문장은 server(`backend/app/agents/service.py`)가 팀 insight builder(`app.insights`)로 만듭니다.
LLM을 부르지 않으므로 같은 데이터면 같은 문장이 나오고, 테스트가 문장을 정확히 확인합니다.

| Method | Path | 설명 |
|---|---|---|
| `GET` | `/api/agents/overview` | briefing, KPI, agent 표 |

## 구조

```text
backend/app/agents/       models, schemas, repository, service, routes
backend/tests/            pytest (수용 기준마다 1개 이상)
data/                     원천 CSV와 설명(README.md), 수정하지 않음
frontend/src/features/agents/   api, useOverview, ControlTower, 테스트
frontend/src/shared/      Contoso UI kit, API client, design tokens (팀 소유)
specs/                    Spec Kit 산출물
```
