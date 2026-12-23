---
name: speckit-tasks
description: 'Team tasks: a short, ordered task list (golden path → tests → code →
  gates)'
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: github-spec-kit
  source: preset:team-web-standards
  version: 1.0.0
---

# Speckit Tasks Skill

## User Input

```text
$ARGUMENTS
```

## Read

`.specify/feature.json`, then `<feature_directory>/spec.md` and `<feature_directory>/plan.md`. Nothing else.

## Write `<feature_directory>/tasks.md`

At most 12 tasks, one task per file or command, in this order and format
(`- [ ] T001 <verb> <what> in <path>`). Keep the AC numbers from the spec in the test tasks.

```markdown
# Tasks: <title>

## Phase 1: Golden path
- [ ] T001 Check the team starter is in place (`.team/standard.json`, `backend/app/insights.py`, `frontend/node_modules`); if not, create it with the team-starter skill and run `npm run setup`

## Phase 2: Backend (tests first)
- [ ] T002 Write failing pytest for AC… in backend/tests/test_<domain>.py (exact headline and insight sentences)
- [ ] T003 Add models.py and schemas.py in backend/app/<domain>/
- [ ] T004 Add repository.py (load with read_csv, SQL totals) in backend/app/<domain>/
- [ ] T005 Add service.py (states, `app.insights` builders, `rank`, `headline`) and routes.py; include the router and load the data in backend/app/main.py

## Phase 3: Frontend (tests first)
- [ ] T006 Write failing Vitest for AC… in frontend/src/features/<domain>/<domain>.test.tsx (headline, insight, KPI, blueprint, table, loading/empty/error)
- [ ] T007 Add api.ts and use<Name>.ts in frontend/src/features/<domain>/
- [ ] T008 Add <Name>.tsx (briefing headline → KPI overview slot → ranked insights → Blueprint → table; loading, empty, error with `StatusMessage`) and compose it with workspace navigation in frontend/src/app/App.tsx

## Phase 4: Gates
- [ ] T009 Run `npm run build`; fix until it passes
- [ ] T010 Replace README.md with how to run the app and what the screen answers
- [ ] T011 Mark T001–T011 `[x]`, then run Team Check once (the team-check skill; in the lab `hol check`; it also runs pytest and Vitest) and fix until 12/12
```

Replace `<…>` with this feature's names. Add or drop a task only if the plan needs it.

## Do not

Run scripts, write code, or create any other file.
