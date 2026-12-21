# Tasks: Agent Control Tower

## Phase 1: Golden path
- [x] T001 Check the team starter is in place (`.team/standard.json`, `backend/app/insights.py`, `frontend/node_modules`)

## Phase 2: Backend (tests first)
- [x] T002 Write failing pytest for AC1–AC6 in backend/tests/test_agents.py (exact headline and insight sentences)
- [x] T003 Add models.py and schemas.py in backend/app/agents/
- [x] T004 Add repository.py (load with read_csv, SQL totals) in backend/app/agents/
- [x] T005 Add service.py (states, `app.insights` builders, `rank`, `headline`) and routes.py; include the router and load the data in backend/app/main.py

## Phase 3: Frontend (tests first)
- [x] T006 Write failing Vitest for AC1–AC6 in frontend/src/features/agents/agents.test.tsx
- [x] T007 Add api.ts and useOverview.ts in frontend/src/features/agents/
- [x] T008 Add ControlTower.tsx (briefing headline → KPI overview slot → ranked insights → Blueprint → agent table; loading, empty, error with `StatusMessage`) and compose it with workspace navigation in frontend/src/app/App.tsx

## Phase 4: Gates
- [x] T009 Run `npm run build`; fix until it passes
- [x] T010 Replace README.md with how to run the app and what the screen answers
- [x] T011 Mark T001–T011 `[x]`, then run Team Check once and fix until 12/12
