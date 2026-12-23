---
name: speckit-specify
description: 'Team specify: write a short, testable spec.md for one feature (team-web-standards)'
compatibility: Requires spec-kit project structure with .specify/ directory
metadata:
  author: github-spec-kit
  source: preset:team-web-standards
  version: 1.0.0
---

# Speckit Specify Skill

## User Input

```text
$ARGUMENTS
```

The input is the feature description, usually one or two sentences. If it names a file, read that file.

Short requests are normal: the team standard fills in the rest.

1. Read `data/README.md` (or the data files the description names) for the source columns and period.
2. If the screen is an operations screen ("한눈에", "문제 있는", "해야 할 일", "control tower", 운영 책임자),
   read the `team-design` skill's `references/control-tower-standard.md` and turn CT1–CT6 into the acceptance
   criteria, in that order, keeping every threshold and rule there. Use the data's own words for the subject
   (agent, 부서) and period.

## Do

1. Feature directory: `specs/001-<short-name>`, where `<short-name>` is 2–4 lowercase English words with
   hyphens taken from the feature title (for example `specs/001-agent-control-tower`). Create it and write
   `.specify/feature.json`:
   ```json
   { "feature_directory": "specs/001-<short-name>" }
   ```
2. Write `<feature_directory>/spec.md` in Korean (keep English technical terms), at most 60 lines, with exactly
   these sections:
   - `# Feature Specification: <title>` and one line `**Input**: <source file or "chat">`
   - `## 개요`: two or three sentences: who uses the screen and the first question it answers.
   - `## 사용자 시나리오`: 2–3 numbered scenarios, one line each.
   - `## 수용 기준`: `AC1`, `AC2`, … one per requirement item (CT1–CT6 for a control tower), in that order. Each is
     observable and testable and keeps every number (thresholds, counts, periods).
   - `## 데이터`: source files and the columns the feature uses.
   - `## 범위 밖`: from the request, else the standard's default list.
   - `## 가정`: the defaults you chose for anything unspecified. Do not ask the user questions.
3. Report the feature directory and the number of acceptance criteria, then stop.

## Do not

- Run scripts, create git branches, or write any file other than the two above.
- Name technologies, files, or code in spec.md. That belongs to the plan.
