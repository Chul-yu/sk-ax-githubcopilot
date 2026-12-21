---
title: team-web-standards
description: Spec Kit 기반 개발에 Contoso 팀 tech stack, golden path, 품질 기준을 얹는 GitHub Copilot Team Plugin
---

# team-web-standards

Spec Kit이 **절차**(specify → plan → tasks → implement)를 고정한다면, 이 plugin은
**팀 표준**(무엇으로, 어떤 구조로, 어떤 기준으로 만드는가)을 고정합니다. 누가 요청해도
팀 공통 Spec을 충족하는 고품질 결과물이 나오도록, 팀이 합의한 품질 기준을 모든 결과물의
바닥(floor)으로 만드는 것이 목적입니다.

> Contoso는 예시 팀입니다. 고객 팀에 맞게 바꾸는 방법은 [Make it yours](#make-it-yours)를 보세요.

## 구성

| 유형 | 이름 | 역할 | 성격 |
|---|---|---|---|
| Spec Kit preset | `speckit-preset/` | 팀 constitution 배치, plan/tasks template에 Team Profile 기본값 | 안내 (template) |
| Skill | `team-starter` | Team Profile, golden path starter(insight engine `app.insights` 포함), backend/frontend 패턴 | 안내 |
| Skill | `team-ui` | Contoso UI kit(layout, form, dashboard widget, control tower: Briefing · ActionList · EventStream · 이벤트 깃발), design token, 숫자 형식, UI 상태, 접근성 | 안내 |
| Skill | `team-design` | Control tower 규칙 T1–T8(briefing, insight, 조치 목록, 변경 이벤트), Dashboard 규칙 D1–D8(Datadog 원칙 기반), overview-first 화면 골격, pattern catalog 10종, Contoso Blueprint 시각 언어, design review checklist | 안내 |
| Skill | `team-check` | 12항목 적합도 검사 script (`/team-check`) | 강제 (script 판정) |
| Agent | `team-reviewer` | 표준과 명세 기준 독립 리뷰. 코드를 수정하지 않음 | 검토 |
| Hook | `preToolUse` | 위험 명령, 미승인 package, 다른 generator, 팀 소유 파일 편집 차단 | 강제 |
| Hook | `postToolUse` | 편집 직후 빠른 표준 검사 결과를 agent에게 전달 | 강제 (피드백) |
| Starter instructions | `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` | golden path로 생성한 프로젝트에 지속 규칙 배치 | 안내 |

```text
team-web-standards/
├── plugin.json                         # Agent Plugins 1.0 manifest
├── speckit-preset/                     # Spec Kit preset (constitution, plan, tasks template)
├── skills/
│   ├── team-starter/
│   │   ├── SKILL.md
│   │   ├── references/team-profile.md  # 사람이 읽는 Team Profile
│   │   ├── references/team-profile.json# hook과 check가 읽는 정책 데이터
│   │   ├── assets/starter/             # golden path (backend, frontend, instructions)
│   │   └── scripts/scaffold.mjs        # starter 생성, --sync
│   ├── team-ui/SKILL.md
│   ├── team-design/
│   │   ├── SKILL.md
│   │   └── references/{control-tower-patterns.md, dashboard-patterns.md, pattern-catalog.md, review-checklist.md}
│   └── team-check/
│       ├── SKILL.md
│       └── scripts/{check.mjs, rules.mjs}
├── com.github.copilot/
│   ├── agents/team-reviewer.agent.md
│   └── hooks/{hooks.json, guard.mjs, post-edit.mjs, policy.mjs, hook-io.mjs, README.md}
└── tests/plugin.test.mjs
```

## 설치

### Copilot CLI

```bash
copilot plugin marketplace add daeungo1/msft-ghcp-ignite-lab
copilot plugin install team-web-standards@ghcp-ignite-lab
copilot plugin list
```

CLI로 설치한 plugin은 VS Code Copilot Chat에서도 자동으로 인식됩니다.

### VS Code

1. Command Palette → **Chat: Open Customizations** → **Plugins** → **Browse**
2. Source 메뉴 → **Configure Marketplaces** → **Add Marketplace** → `daeungo1/msft-ghcp-ignite-lab`
3. `team-web-standards` → **Install**
4. 목록에 보이지 않으면 **Developer: Reload Window**

설정 `chat.plugins.enabled`가 `true`여야 합니다.

## Spec Kit과 함께 쓰기

```bash
specify init --here --force --integration copilot --preset <plugin 경로>/speckit-preset
```

Spec Kit은 preset을 먼저 설치한 뒤 constitution을 만듭니다. 그래서 `/speckit-constitution`을
따로 실행하지 않아도 `.specify/memory/constitution.md`에 팀 원칙이 놓이고,
`/speckit-plan`과 `/speckit-tasks`는 팀 template에서 시작합니다.

| Spec Kit 단계 | Plugin 개입 |
|---|---|
| constitution | preset이 팀 constitution(원칙 5개)을 배치 |
| specify | 팀 버전 `/speckit-specify`: 한 줄 요청을 `team-design`의 control tower 표준(CT1–CT6, 팀 임계값)으로 펼쳐 spec.md 한 장(AC1..), 기술 선택은 plan에서만 |
| plan | 팀 버전 `/speckit-plan`: Technical Context, Team Standard Check, Backend, briefing builder 표(수용 기준 · 조건 · builder · widget), Frontend, 테스트 |
| tasks | 팀 버전 `/speckit-tasks`: 11개, T001 golden path 확인 → backend → frontend → build → README → Team Check |
| implement | 팀 버전 `/speckit-implement`, `team-starter`, `team-ui`, `team-design` skill, hook 2종, starter instructions |
| verify | `/team-check` 12항목, `team-reviewer` agent |

## Team Check

```bash
node <plugin 경로>/skills/team-check/scripts/check.mjs .          # 12항목, 테스트 실행 포함
node <plugin 경로>/skills/team-check/scripts/check.mjs . --fast   # 정적 검사만
node <plugin 경로>/skills/team-check/scripts/check.mjs . --strict # CI gate
```

## Make it yours

고객 팀 표준으로 바꿀 때 손대는 곳은 세 곳입니다.

1. `skills/team-starter/references/team-profile.json`과 `team-profile.md`: stack, 승인 package, port, 팀 소유 파일
2. `skills/team-starter/assets/starter/`: 팀 golden path (예: Spring Boot + React, .NET + Blazor)
3. `speckit-preset/templates/`: constitution 원칙, plan의 Technical Context

`team-check/scripts/rules.mjs`의 12항목은 stack에 맞게 판정 기준을 조정합니다.
version을 올리고 marketplace에 push하면 팀 전체가 `copilot plugin update`로 같은 표준을 받습니다.

## 검증

```bash
node --test plugins/team-web-standards/tests/
python scripts/validate-marketplace.py
```
