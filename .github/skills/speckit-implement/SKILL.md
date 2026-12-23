---
name: speckit-implement
description: 'Team implement: execute tasks.md in order with the team starter and
  gates'
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: github-spec-kit
  source: preset:team-web-standards
  version: 1.0.0
---

# Speckit Implement Skill

## User Input

```text
$ARGUMENTS
```

## Read

`.specify/feature.json`, `<feature_directory>/tasks.md`, `<feature_directory>/plan.md`, `<feature_directory>/spec.md`,
`.specify/memory/constitution.md`. Read starter files only when a task needs them
(`backend/app/insights.py`, `frontend/src/shared/ui/index.ts`, `frontend/src/shared/api/client.ts`).

## Do

1. Execute the tasks in order. After each task, change its `- [ ]` to `- [x]` in tasks.md.
2. Write the sentences of the briefing only through the `app.insights` builders, and test them with exact strings.
3. Use the Contoso UI kit from `frontend/src/shared/ui` and `var(--ct-*)` tokens. Do not edit team-owned files
   (`tokens.css`, `components.css`, `standard.ts`, `.team/standard.json`).
4. Draw the cost drawing with the kit's `Blueprint` and `groupBlueprint` (team-design T9); never write SVG or install a chart
   library for it.
5. Show loading, empty, and error states with `StatusMessage` (and a retry `Button` for errors). Team Check looks for it.
6. Run each test suite once, right after its code: `npm run test:api` after the backend, `npm run test:web` after the
   frontend. Do not rerun passing suites. The final gate is one Team Check run, which runs both suites again.
   Team Check also fails while any task is unchecked, so mark every task `[x]` before that run.
7. When a gate fails, fix the code, not the test expectation, and run only that gate again.
8. Finish with a report: each command you ran and its result line (passed counts, build, Team Check score).

Use `AppShell` with the plan's `navigation` links. Put the KPI group in the `Briefing` component's `overview` slot
so the KPI row precedes the insight cards, without duplicating the cards. Use the starter's layout and neutral surfaces;
reserve the Blueprint visual treatment for the cost drawing. Verify the navigation targets and visible section order.

## Do not

- Install packages outside the team profile, or add a chart library.
- Rewrite starter files that the plan does not name.
