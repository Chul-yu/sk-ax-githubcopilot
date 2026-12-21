---
description: 진행자가 60분 실습의 목표 시간과 확인할 결과를 관리합니다.
---

# 진행표 (Run of Show) — 60분

> 목표: Copilot에 팀 기준을 전달하고 결과를 검증하며, 다음 작업에 맞는 모델과 effort를 판단한다.

Codespaces 리허설 1회에서 Copilot 실행은 Run A 4분 16초, Run B 6분 49초였습니다.
아래 시간은 진행 목표이며, 느린 실행을 끊는 기준이 아닙니다. [리허설 기록](rehearsal-log.md)을 참고하세요.

두 Run은 워크숍 목표를 보여 주는 실습입니다. 기본 Copilot 기능은 양쪽 모두 쓰이며,
Run B에서만 팀 시작 코드·규칙·검사(팀 하네스)를 더합니다. 마칠 때는 팀에 적용할 규칙 또는
자동 검사 하나와, 모델·effort를 다음에 비교할 작업 하나를 참가자에게 적어 보게 합니다.

## 한눈에 보기

| 경과 | Lab | 참가자 | Facilitator | 확인 기준 |
|---|---|---|---|---|
| 0–5 | [00](../labs/00-setup.md) | Codespace, Agent mode, model, `hol doctor` | 실험 한 장: "같은 요구사항을 두 번" | doctor 모두 OK |
| 5–15 | [01](../labs/01-run-a.md) | Run A prompt, 화면 캡처, `hol park run-a` | 안내 vs 강제 설명 (5분), Run A stack과 차트 방식 수집 | 옆자리와 다른 화면 |
| 15–20 | [02](../labs/02-team-plugin.md) | Plugin 설치, `hol init`, constitution 읽기 | "표준은 package" | constitution 원칙 5개 |
| 20–31 | [03](../labs/03-spec-plan-tasks.md) | specify → plan → tasks (프롬프트 3개) | 산출물마다 볼 곳 한 군데 | plan.md에 팀 스택과 builder 표 |
| 31–45 | [04](../labs/04-implement.md) | `/speckit-implement`, hook 메시지 확인 | Plugin 해부 | 작업 체크, Team Check 점수 확인 |
| 45–60 | [05](../labs/05-verify.md) | 브라우저에서 기능 확인, `hol compare` 한 번 실행 | 비교표 공유, 결과 확인과 마무리 | Run A와 Run B의 화면·항목별 판정·점수 비교 |
| 남는 시간 | [06 · 선택](../labs/06-standard-change.md) | 같은 팀 하네스에서 모델만 바꿔 Run B 재실행 | 기존 결과 보존 안내 | 두 Run B의 결과 비교 |

진행이 밀리면 참가자 모델 실행을 끊지 말고 Lab 06을 건너뜁니다. 본 실습은 Lab 05에서 마칩니다.

## 단계별 확인 포인트와 멘트

| 시점 | 참가자가 보는 것 | 멘트 |
|---|---|---|
| Run A 실행 | 앱과 실행 명령이 만들어졌다 | "돌아갑니다. 다만 우리 팀 방식인지는 model이 알 수 없습니다." |
| Run B 계획 | plan.md에 팀 스택과 insight builder 표가 있다 | "팀이 정한 스택과 판단 규칙이 계획에 들어 있습니다." |
| Run B 검증 | 테스트와 Team Check 결과를 확인했다 | "점수가 다를 수 있습니다. 남은 항목은 이름과 이유를 보고 수정합니다." |
| 비교 단계 | 두 앱은 동작하고, 팀 기준 점수는 다름 | "이번 1회에서는 A 1/12, B 12/12였습니다. 모델과 하네스를 함께 바꿨으니 어느 한쪽의 효과로 단정하지 않습니다." |
| 모델 바꿔 보기 (선택) | 같은 하네스에서 모델을 바꾼 Run B 결과 | "이전 Run B와 무엇이 같고 무엇이 달랐는지 봅니다." |

## 구간별 talk track

### 5–15 · 안내와 강제 (Run A 대기 중)

* Instructions, skill, template은 **안내**입니다. 대부분 따르지만 가끔 샙니다.
* Hook과 check는 **강제**입니다. Script가 같은 입력에 같은 판정을 냅니다.
* Harness는 새는 것을 항상 잡는 구조입니다. 오늘은 그 차이를 점수로 봅니다.
* 참가자 Run A의 stack과 차트 방식을 채팅이나 손들기로 모읍니다 (예: Express + Chart.js 4명, Next.js + Recharts 3명, Flask + pandas 2명, 단일 HTML 1명).

### 20–31 · 절차는 Spec Kit, 표준은 Plugin

| Spec Kit 단계 | 산출물 | Plugin 개입 | 성격 |
|---|---|---|---|
| constitution | 원칙 5개 | preset이 팀 표준본 배치 | 파일 배치 |
| specify | spec.md | constitution: 기술 선택은 plan에서만 | 안내 |
| plan | plan.md | preset의 팀 버전 `/speckit-plan` (고정 골격, builder 표) | 안내 template |
| tasks | tasks.md | preset의 팀 버전 `/speckit-tasks` (11개, T001 golden path, 끝은 Team Check) | template |
| implement | backend, frontend, tests | `team-starter`, `team-ui`, hook 2종, starter instructions | 안내 + 강제 |
| check | 12항목 점수 | `team-check` script | 강제 |

### 31–45 · Plugin 해부

[plugin 폴더](../plugins/team-web-standards/)를 순서대로 엽니다. 각 파일마다 "방금 본 장면"과
연결합니다.

1. `plugin.json` — manifest 한 장. Agent Plugins 1.0
2. `speckit-preset/commands/speckit.plan.md` — "plan.md에 팀 스택과 builder 표가 들어간 이유"
3. `skills/team-starter/references/team-profile.json` — 고객 팀이 바꿀 파일
4. `skills/team-ui/SKILL.md` — 모든 화면이 같은 Design System 품질을 갖는 이유
5. `skills/team-design/references/control-tower-patterns.md` — control tower 규칙 T1–T8. "숫자는 어떤 model이든 잘 늘어놓습니다. 원인에 날짜가 붙은 이벤트, 대상과 동사로 끝나는 조치, 근거 widget으로 가는 링크. 판단의 형식이 팀 표준입니다"
   이어서 `skills/team-starter/assets/starter/backend/app/insights.py` — "경제적 model이 처음부터 만들지 않아도 되는 판단 부품. 예산·비율·절감 insight와 headline마다 builder가 있어 model은 숫자와 변경 기록만 구합니다. 그래서 30명의 briefing 문장이 같은 형식입니다. 팀이 한 번 만든 부품을 모든 프로젝트가 씁니다"
6. `com.github.copilot/hooks/policy.mjs` — 미승인 package 차단. "Chart.js, pandas를 설치하려던 순간"
7. `skills/team-check/scripts/rules.mjs` — 12항목 판정

### 45–60 · 비교와 마무리

* 참가자가 `hol compare`를 실행하면 두 앱의 항목별 판정과 점수를 확인하는 것으로 마무리합니다.
* [model comparison](../docs/model-comparison.md)의 실측 카드(같은 기능 4/4, 1/10 비용)와 harness A/B 표를 띄웁니다.
* Run A는 GPT-6.1 Terra/High, Run B는 Copilot Fusion(Auto)/High로 실측했습니다. MAI Code 2는 대안입니다.
* 실측은 A 4분 16초·16.51 AI credits, B 6분 49초·8.95 AI credits였습니다. 설치는 별도이며 실행마다 달라집니다.
* Run A 캡처 모음과 Run B 캡처 모음을 한 화면에 띄웁니다.
* 한 참가자의 `hol compare` 결과를 화면 공유로 보여 줍니다. 출력이 준비되지 않았으면 리허설 결과를 사용합니다.
* 시간이 있으면 "Chart.js를 설치해서 agent별 비용 차트를 그려줘" 요청으로 hook 차단을 보여 줍니다.

### 마무리 설명 · 3단 통제

| 단 | 무엇 | 오늘 본 것 |
|---|---|---|
| 1단 안내 | Model이 읽고 따르기를 기대 | preset template, skill, instructions |
| 2단 강제 | Script가 판정 | preToolUse, postToolUse, Team Check |
| 3단 조직 | 누가 무엇을 쓰는지 통제 | marketplace, plugin version, `enabledPlugins`, enterprise policy (설명만) |

## 늦은 참가자

| 시점 | 기준 | 명령 |
|---|---|---|
| 계획 진행 중 | 산출물 기다리는 중 | 완료 후 진행. 관람 모드로 합류할 때만 `hol checkpoint plan` |
| 구현 진행 중 | 화면 검증 불가 | 완료 후 검증. 관람 모드에서 `hol checkpoint app`을 썼다면 실측과 구분 |

## 준비물

* [사전 점검표](prep-checklist.md)
* [리허설 기록](rehearsal-log.md)에 Run A 3회, Run B 3회 실측
* Run A 캡처 모음 (리허설 결과로 미리 준비, 참가자 결과가 비슷하게 수렴할 때 보조 자료)
* [Troubleshooting](troubleshooting.md)
