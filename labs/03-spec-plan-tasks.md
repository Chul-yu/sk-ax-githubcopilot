---
description: 한 줄 요청에서 팀 표준에 맞춘 Spec Kit 산출물 세 개를 만듭니다.
---

# 03 · Specify, Plan, Tasks

## 진행할 것

**입력할 곳: Lab 02에서 연 Run B용 Copilot Chat → Agent.** 새 Chat을 추가로 열지 않습니다.
아래 세 명령은 각각 산출물을 확인한 뒤 같은 Chat에서 다음 명령을 실행하세요.

### 1. Specify

```text
/speckit-specify data/agents.csv로 Agent Control Tower 웹앱을 만들어줘. 사내 AI agent 운영 책임자가 아침에 열어서 이번 30일 비용과 문제 있는 agent, 지금 해야 할 일을 한눈에 보는 화면이야.
```

**예상 결과:** `spec.md`에 판단 기준과 화면 요구사항이 적힙니다.

![Codespaces에서 /speckit-specify가 완료되고 Explorer와 Markdown 미리보기에 spec.md가 표시된 화면](../docs/images/codespace-run-b-specify.png)

### 2. Plan

**입력할 곳: 같은 Copilot Chat.**

```text
/speckit-plan
```

**예상 결과:** `plan.md`에 팀 스택, 화면 구성, 브리핑 계산 규칙이 적힙니다.
다른 방식으로 구현하길 원한다면 이 단계에서 계획을 수정하세요.
`plan.md`를 연 뒤 편집기 오른쪽 위 빨간 상자의 **Preview** 버튼을 누르면 Markdown 미리보기를 볼 수 있습니다.

![Codespaces에서 /speckit-plan이 완료되고 plan.md와 편집기 오른쪽 위 Preview 버튼이 표시된 화면](../docs/images/codespace-run-b-plan.png)

### 3. Tasks

**입력할 곳: 같은 Copilot Chat.**

```text
/speckit-tasks
```

**예상 결과:** `tasks.md`에 테스트 → 구현 → 개발 표준 준수 검사 순서의 체크리스트가 생깁니다.

![Codespaces에서 /speckit-tasks가 완료되고 새 tasks.md에 미완료 체크박스가 표시된 화면](../docs/images/codespace-run-b-tasks.png)

> [!NOTE]
> **의미:** 코드를 받은 뒤 설계를 되돌리는 대신, 작은 계획 문서에서 구현 방향과 테스트할 조건을 먼저 검토합니다.

## 확인

* `specs/001-agent-control-tower/`에 `spec.md`, `plan.md`, `tasks.md`가 있으면 [Lab 04](04-implement.md)로 갑니다.

## 추가 설명

팀 preset이 예산·오류 임계값과 화면 구성 기준을 명세에 넣습니다. `plan.md`에서
React와 FastAPI 스택, `app.insights`의 브리핑 계산 규칙을 확인할 수 있습니다.

## 막혔을 때

* `/speckit-specify`가 보이지 않으면 [Lab 02](02-team-plugin.md)의 `hol init`을 확인하고 새 Chat을 엽니다.
* Copilot CLI에서는 같은 slash 명령을 CLI 입력창에 순서대로 넣습니다.
