# Tasks: Agent Control Tower

## Phase 1: Golden path
- [x] T001 Check the team starter is in place (`.team/standard.json`, `backend/app/insights.py`, `frontend/node_modules`) in `workspace`; if not, create it with the team-starter skill and run `npm run setup`

## Phase 2: Backend (tests first)
- [x] T002 Write failing pytest for AC1–AC6 in `backend/tests/test_agents.py`, including exact headline and insight sentences, thresholds, totals, blueprint hierarchy data, status ranking, and empty/error cases
- [x] T003 Add the agent usage SQLAlchemy model and CSV/dashboard Pydantic schemas in `backend/app/agents/models.py` and `backend/app/agents/schemas.py`
- [x] T004 Add CSV loading, validated replacement, agent queries, and SQL aggregates in `backend/app/agents/repository.py`
- [x] T005 Add metric/status and insight-building service, dashboard route, router registration, and startup data loading in `backend/app/agents/service.py`, `backend/app/agents/routes.py`, and `backend/app/main.py`

## Phase 3: Frontend (tests first)
- [x] T006 Write failing Vitest for AC1–AC6 in `frontend/src/features/agents/agent-control-tower.test.tsx`, covering headline, insights, KPI, blueprint, table, loading, empty, error, and retry
- [x] T007 Add typed dashboard API access and loading/ready/error/retry state in `frontend/src/features/agents/api.ts` and `frontend/src/features/agents/useAgentDashboard.ts`
- [x] T008 Add the briefing, KPI overview, Blueprint, prioritized agent table, responsive states, and navigation in `frontend/src/features/agents/AgentControlTowerPage.tsx` and `frontend/src/app/App.tsx`

## Phase 4: Gates
- [x] T009 Run `npm run build` in `workspace`; fix failures until it passes
- [x] T010 Replace `workspace/README.md` with how to run the app and what the control tower answers
- [x] T011 Mark every task T001–T011 `[x]`, then run Team Check once (`hol check` in the lab) from `workspace`; fix failures until 12/12
