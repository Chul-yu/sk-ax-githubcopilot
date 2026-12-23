---
name: speckit-plan
description: 'Team plan: fill the team plan for the spec (tech stack fixed by team-web-standards)'
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: github-spec-kit
  source: preset:team-web-standards
  version: 1.0.0
---

# Speckit Plan Skill

## User Input

```text
$ARGUMENTS
```

## Read (only these)

1. `.specify/feature.json` for the feature directory, then `<feature_directory>/spec.md`.
2. `.specify/memory/constitution.md` (team principles).
3. `backend/app/insights.py` (module docstring and builder signatures) and `frontend/src/shared/ui/index.ts`
   (component list) if the project is already scaffolded. Do not read other starter files.

## Write `<feature_directory>/plan.md`

In Korean (keep English technical terms), at most 80 lines, with exactly these sections:

```markdown
# Implementation Plan: <title>

**Spec**: spec.md | **Team Standard**: team-web-standards 1.0.0

## Technical Context

Team Profile 고정값 (바꾸지 않습니다): React 19 + Vite 8 + TypeScript strict, FastAPI + SQLAlchemy 2 + SQLite,
pytest + Vitest, golden path = team-starter scaffold, 승인 패키지만 (chart library, pandas 없음).
원천 데이터: <data files>는 읽기 전용, 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재, 집계는 SQL.

## Team Standard Check

| 원칙 | 이 기능의 결정 | 상태 |
|---|---|---|
| I Team Profile Stack | ... | PASS |
| II Golden Path First | ... | PASS |
| III Domain Modules and Contracts | ... | PASS |
| IV Contoso Design System | ... | PASS |
| V Test-First Acceptance | ... | PASS |

## Backend: `backend/app/<domain>/`

models.py, schemas.py, repository.py, service.py, routes.py: one line each saying what it holds.
API: `GET /api/<domain>/<resource>`: the response fields (camelCase), in one short block.

## Briefing (control tower)

| AC | 조건 | `app.insights` builder | 근거 widget id |
|---|---|---|---|
One row per insight kind. The headline uses `headline(...)`. Ranking uses `rank(...)`. Write no sentence by hand.

## Frontend: `frontend/src/features/<domain>/`

api.ts (types + fetch through `shared/api/client.ts`), use<Name>.ts (loading/ready/error + retry, shown with `StatusMessage`),
<Name>.tsx (screen), <domain>.test.tsx. Use `Briefing title="운영 개요"`: one short server headline, then its `overview`
slot with a `WidgetGroup` of four `QueryValue` KPIs, then the ranked insight cards. Do not repeat the same cards in a separate action list.
Follow with `02 · BLUEPRINT` `Widget id="widget-blueprint"` with `Blueprint` (tree from `groupBlueprint`:
all → group → item, value = cost, severity = state, note = reasons + change) → `03 · <ITEMS>` `Widget` with `DataTable`.
Every widget has an `id` the insights link to.
App.tsx: `AppShell width="wide"` with `navigation` links for 개요 (`#main-content`), 비용 분석
(`#widget-blueprint`), and Agent 현황 (the agent table widget ID). Use section links, not new routes.
The kit supplies a neutral workspace header, desktop sidebar, and compact navigation on narrow screens.

## Tests (one per AC, written first)

| AC | pytest (`backend/tests/test_<domain>.py`) | Vitest (`<domain>.test.tsx`) |
|---|---|---|
```

Fill every `...` and table with this feature's decisions. Use only UI kit components and builders that exist.

## Do not

- Create research.md, data-model.md, quickstart.md, contracts/, or any other file.
- Run scripts, install packages, or write code.
