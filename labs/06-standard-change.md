---
description: 시간이 남으면 같은 팀 하네스에서 모델만 바꿔 Run B를 다시 실행합니다.
---

# 06 · 모델 바꿔 보기 (선택)

## 진행할 것

**Stretch (Optional) · Lab 05를 마치고 시간이 남는 분만 진행합니다.** 팀 하네스는 그대로 두고
모델만 바꾸면 Run B의 결과·실행 시간·AI credits가 어떻게 달라지는지 확인합니다.

### 1. 기존 결과를 남기고 새 실습 환경 준비하기

기존 Run A와 Run B를 덮어쓰지 않도록 [Lab 00](00-setup.md)의 행사용 저장소에서 **새 Codespace**를
만듭니다. 기존 실행과 같은 브랜치·커밋인지 확인합니다. 새 Codespace에서는 Run A를 만들거나
보관하지 않고, [Lab 02의 플러그인과 시작 코드 준비](02-team-plugin.md#1-플러그인과-시작-코드-준비)로
바로 갑니다. 기존 Run B와 **같은 버전의 Team Plugin과 Spec Kit**을 사용합니다.

### 2. 모델만 바꿔 Run B 다시 실행하기

새 Copilot Chat에서 **MAI Code 2**를 선택합니다. 기존 Run B에서 이미 MAI Code 2를 썼다면
**Copilot Fusion(Auto)** 등 다른 사용 가능한 모델을 고릅니다. 기존과 같은 추론 강도를
선택할 수 없다면, 결과를 모델만 바꾼 비교로 해석하지 않습니다.

같은 CSV와 [Lab 03의 한 줄 요청](03-spec-plan-tasks.md#1-specify)을 사용합니다.
실제 모델과 추론 강도를 기록한 뒤 [Lab 03](03-spec-plan-tasks.md)과 [Lab 04](04-implement.md)를
같은 순서로 진행합니다. 모델 외의 설정과 프롬프트는 가능한 한 그대로 둡니다.

### 3. 두 Run B 결과 비교하기

Lab 04에서 새 대시보드와 Team Check 점수를 확인하고, Lab 05에서 확인한 기존 Run B와 비교합니다.
기능, 화면, Team Check 점수, 생성 시간, 확인할 수 있는 AI credits를 함께 봅니다.
시간은 두 실험 모두 `/speckit-specify` 시작부터 `/speckit-implement` 완료까지 같은 기준으로 잽니다.
한 번의 결과만으로 어느 모델이 항상 더 낫다고 결론 내리지는 않습니다.

## 확인

* 기존 Run A와 Run B를 남긴 상태에서 모델을 바꾼 Run B 결과를 확인했습니다.
* 실습이 끝나면 앱 서버를 중지합니다. 결과를 다시 보려면 Codespace를 삭제하지 말고 중지하세요.

## 추가 설명

표준 변경은 이번 실습에 포함하지 않습니다. 별도로 시연할 때는 [진행자용 표준 변경 시연](../facilitator/standard-change-demo.md)을 참고하세요.

### 우리 팀 버전으로 바꾸기

| 바꿀 곳 | 내용 |
|---|---|
| `skills/team-starter/references/team-profile.json`, `.md` | stack, 승인 package, port, 팀 소유 파일 |
| `skills/team-starter/assets/starter/` | 우리 팀 golden path (예: Spring Boot + React) |
| `speckit-preset/templates/` | constitution 원칙, plan의 Technical Context |
| `skills/team-check/scripts/rules.mjs` | 12항목 판정 기준 |

1. 이 저장소를 조직 저장소로 가져와 위 파일을 바꿉니다.
2. `plugin.json`과 marketplace의 version을 올리고 push합니다.
3. 팀원은 `copilot plugin marketplace add <org>/<repo>` 후 설치합니다.
4. 조직 단위로 고정하려면 프로젝트 저장소의 `.github/copilot/settings.json`에
   `extraKnownMarketplaces`와 `enabledPlugins`를 둡니다. 자세한 내용은
   [concepts](../docs/concepts.md#3단-조직-통제)를 보세요.

### 돌아보기

| 질문 | 오늘의 답 |
|---|---|
| Harness가 없으면? | 돌아가는 앱. 다만 사람마다, 실행마다 다른 앱 |
| Spec Kit은 무엇을 고정했나? | 무엇을 만들지: 요구, 수용 기준, 작업 순서 |
| Team Plugin은 무엇을 고정했나? | 어떻게 만들지: stack, 구조, 화면, 품질 기준 |
| 무엇이 강제이고 무엇이 안내인가? | Preset, skill, instructions는 안내. Hook과 개발 표준 준수 검사는 스크립트로 판정 |
| 표준이 바뀌면? | Plugin version을 올리면 모두가 같이 바뀐다 |
