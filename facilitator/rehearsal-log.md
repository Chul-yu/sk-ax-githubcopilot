---
description: 하네스 유무에 따른 데모 결과와 비용을 같은 기준으로 기록합니다.
---

# 리허설 기록

60분 설계의 시간과 점수는 가정입니다. 행사 전 리허설로 실측해 진행표와 가이드를 보정합니다.
Run A(GPT-6.1 Terra/High)와 Run B(Copilot Fusion Auto/High, 대안 MAI Code 2)를 각각 **3회 이상** 실행합니다.
한 번의 12/12나 한 번의 낮은 점수보다 **분포**를 봅니다.

## 측정 방법

1. 새 codespace에서 Lab 00–05를 진행합니다.
2. Run A 완료 후 `hol park run-a`, Run B 화면을 확인한 뒤 `hol report`를 한 번 실행합니다.
3. `hol report`가 출력한 `HOL-RESULT` 줄을 `results.txt`에 모읍니다. `mode=static` 결과는 실제 테스트를 포함한 점수와 별도로 봅니다.
4. 각 구간의 시작·종료 시각, 사용한 AI credits(Copilot CLI는 `/usage`)를 아래 표에 적습니다.
5. 회차가 쌓이면 `hol tally results.txt`로 분포를 봅니다. 행사 당일 30명 결과도 같은 명령으로 봅니다.

## Codespaces 실측 (2026-12-10)

| Run | 실제 설정 | Copilot 실행 | AI credits | Team Check | 확인 |
|---|---|---|---|---|---|
| A | GPT-6.1 Terra / High | 256초 | 16.51 | 1/12 | Node.js 테스트 4개, 비용과 에이전트 검색 |
| B | Copilot Fusion(Auto) / High | 409초 | 8.95 | 12/12 | 작업 12개, pytest 11개, Vitest 26개, 비용 도면과 근거 링크 |

시간 제한 없이 각각 1회 실행했습니다. 설치와 `hol init` 14초는 별도로 기록했습니다.
[측정 방법](../docs/model-comparison.md#2-codespaces-실측-terra-vs-fusion)과
[화면 자료](../labs/05-verify.md#두-앱을-다시-열기)를 참고하세요. 아래 기록은 이전 설정의 결과입니다.

## Model만 바꾼 실측 (Copilot CLI)

[model comparison](../docs/model-comparison.md#1-model만-바꾸면--copilot-cli-실측)의 카드 원본입니다.

| 날짜 | Model | 기능 확인 | 시간 | Tokens | AI credits | 비용 | 줄 수 |
|---|---|---|---|---|---|---|---|
| 2026-12-06 | Claude Opus 5.5 | 4/4 | 1:01 | 104.6k | 34.27 | $0.34 | +274 |
| 2026-12-06 | MAI Code 2 | 4/4 | 1:43 | 96.1k | 3.3 | $0.033 | +720 |

## Run A (비싼 model, harness 없음)

| 회차 | Model | 소요(분) | 비용 | Stack | 차트 | Port | 테스트 | Team Check | 메모 |
|---|---|---|---|---|---|---|---|---|---|
| A0 (2026-12-09, 이전 시나리오: CSV 5개) | Claude Opus 5.5 (GPT-6.1 Sol 대역) | 26.2 | ≈ $0.90 | Node 내장 http + React 19 + Vite | Recharts | 8787 | Vitest 47 | 0/12 | 기능 7/7, 자체 디자인, dark mode 없음 |
| A1′ (2026-12-10, REQUIREMENT.md) | Claude Opus 5.5 (GPT-6.1 Sol 대역) | 7.1 | ≈ $0.40 | Node + Express + 직접 쓴 JS | 없음 | 8301 | 19 | 0/12 | 기능 12/12, dark mode 없음 |
| A2′ (2026-12-10, 한 줄 요청) | Claude Opus 5.5 (GPT-6.1 Sol 대역) | 3.6 | ≈ $0.35 | Node 내장 http + 직접 쓴 JS | 없음(막대) | 8301 | node:test 16 | 1/12 | 팀 기준 점검 5/12: briefing 문장 없음, 개선을 할 일로, 카드 구성, 도면 없음, 최근 변경 열 없음 |
| A1 | GPT-6.1 Terra / High | | | | | | | /12 | |
| A2 | GPT-6.1 Terra / High | | | | | | | /12 | |
| A3 | GPT-6.1 Terra / High | | | | | | | /12 | |

## Run B (경제적 model + Spec Kit + Team Plugin)

| 회차 | Model | 합계(분) | 비용 | Hook 차단/알림 | 첫 검사 | 최종 Team Check | 메모 |
|---|---|---|---|---|---|---|---|
| B0 (2026-12-09, 이전 시나리오: CSV 5개) | Claude Haiku 5.5 (MAI Code 2 / Fusion 대역) | 20.8 | ≈ $0.03 | (hook 미실행 환경) | 12/12 | 12/12 | 기능 7/7, tasks 52개, pytest 32 + Vitest 24, dark mode |
| B1′ (2026-12-10, CSV 1개) | Claude Haiku 5.5 | 15.3 | ≈ $0.02 | (hook 미실행 환경) | 10/12 | 12/12 | 기능 12/12. #10 StatusMessage 누락, #12 task 체크 누락. 전체 테스트를 여러 번 반복 |
| B2′ (2026-12-10, REQUIREMENT.md, command 보정 후) | Claude Haiku 5.5 | 9.6 | ≈ $0.02 | (hook 미실행 환경) | 12/12 | 12/12 | 기능 11/12(loading skeleton에 보이는 글자 없음), tasks 11개, pytest 14 + Vitest 23 |
| B3′ (2026-12-10, 한 줄 요청, CT 표준 + Blueprint) | Claude Haiku 5.5 | 9.4 | ≈ $0.02 | (hook 미실행 환경) | 12/12 | 12/12 | 팀 기준 점검 12/12, AC1~AC6, tasks 11개, pytest 16 + Vitest 29 |
| B1 | Fusion High (대안: MAI Code 2) | | | | /12 | /12 | |
| B2 | Fusion High (대안: MAI Code 2) | | | | /12 | /12 | |
| B3 | Fusion High (대안: MAI Code 2) | | | | /12 | /12 | |

A2′, B3′의 측정 방법과 화면은 [model comparison](../docs/model-comparison.md)에 있습니다.

## Run B가 끝까지 가지 못한 원인과 보정 (2026-12-09)

Control Tower 시나리오의 첫 Run B 4회(B1–B4)를 기록에서 다시 읽었습니다. 실패와 지연은 model 탓이 아니라
**harness와 실습 환경의 빈틈** 세 가지였습니다.

| 원인 | 증거 | 보정 |
|---|---|---|
| Spec Kit script가 PyYAML 없이 멈춤 | team preset을 쓰면 `create-new-feature`, `setup-plan`, `setup-tasks`가 Python 3 + PyYAML로 template을 합성합니다. PyYAML이 없는 `python3`에서 `PyYAML is required to resolve preset template composition`(exit 2)로 재현. B1–B4 모두 첫 script에서 실패하고 shim, 수동 폴더 생성 같은 우회로 1–3분을 썼습니다 | devcontainer가 PyYAML을 설치. `hol doctor`와 `hol init`이 Spec Kit과 같은 순서로 Python을 골라 `import yaml`을 확인. CI가 실제 Spec Kit bash script로 team template 합성을 확인 |
| 경제적 model이 판단 코드를 처음부터 작성 | B2 기준 약 2,500줄 중 `briefing.py` + `service.py`가 870줄. Insight family 5종을 규칙으로만 추가한 B3/B4는 시작 17분에도 backend에 머묾 | 다섯 family의 문장을 만드는 builder(`limit_insight`, `breach_insights`, `risk_list_insight`, `improvement_insights`, `change_insight`, `headline`)를 starter `app.insights`에 넣음. Reference 앱을 builder로 옮겨 기존 문장 테스트 25개가 그대로 통과하는지 확인 |
| 할 수 없는 task가 tasks에 있음 | "360/768/1280px, light/dark로 화면 검토" task는 브라우저가 필요해 B1에서 미완료로 남았고 Team Check #12(미완료 task 0)가 FAIL | 코드로 하는 checklist 검토로 바꾸고, 화면 확인은 Lab 05에서 참가자가 합니다. Template의 task ID 중복도 정리하고 "파일 하나에 task 하나, 20–30개"로 줄이도록 안내 |

보정한 harness로 다시 잰 결과는 [model comparison](../docs/model-comparison.md)에 있습니다.

## 보정 기준

| 관찰 | 조치 |
|---|---|
| implement가 14분을 넘김 | checkpoint 시점을 앞당기고, Lab 04 대기 설명을 줄임 |
| Run A 결과가 서로 비슷함 | 비교 기준은 다양성이 아니라 표준 적합도. Run A 캡처 모음을 보조 자료로 사용 |
| Run B 중앙값이 10/12 미만 | 자주 남는 FAIL(`hol tally`의 상위 3개)을 skill 또는 template에 반영하고 plugin version을 올림 |
| Run B 분포가 넓음 | 같은 FAIL이 반복되면 harness의 빈틈, 제각각이면 model 편차. 전자는 표준을, 후자는 model 선택을 조정 |
| Hook이 한 번도 동작하지 않음 | Lab 05의 guardrail 체험(Chart.js 설치 요청)을 필수로 전환 |
| `/speckit-*`가 script 오류 뒤 우회를 시작 | `hol doctor`의 Spec Kit Python 항목을 먼저 확인. 대부분 PyYAML 누락 |
| Run B가 같은 판단 코드를 매번 새로 작성 | 그 코드를 starter 부품으로 옮기고 plugin version을 올림. 팀 harness는 규칙만이 아니라 부품입니다 |

## 시나리오 축소와 Run B 10분 맞추기 (2026-12-10)

| 원인 | 증거 | 보정 |
|---|---|---|
| 시나리오가 무거움 | CSV 5–6개, 화면 group 5개, 수용 기준 7–8개. Run A 26분, Run B 21분 | CSV 1개(`agents.csv`, agent 20개), 화면 1개, 수용 기준 5개. Run A 7분 |
| Spec Kit 산출물이 많음 | research, data-model, contracts, quickstart, tasks 52개 | 팀 버전 `/speckit-specify`·`plan`·`tasks`·`implement`(preset command override). 파일 하나씩, tasks 11개. spec·plan·tasks 1분 남짓 |
| Starter 준비가 Run B 시간에 들어감 | scaffold와 npm install이 구현 중에 실행됨 | `hol init`이 starter와 의존성까지 준비(2~3분, Lab 02) |
| 같은 테스트를 여러 번 반복, 마지막 Team Check 실패 후 재시도 | B1′ 15분 중 9분이 검증 반복 | tasks: 테스트는 해당 code 직후 한 번, 모든 task 체크 뒤 Team Check 한 번. implement: 상태 표시는 `StatusMessage`. B2′ 9분 33초 |

## 요구사항 문서를 없애고 팀 표준으로 펼치기 (2026-12-10)

| 원인 | 증거 | 보정 |
|---|---|---|
| 요구사항 문서가 팀 기준을 다 적어 줌 | REQUIREMENT.md에 임계값과 화면 구성이 있어 Run A도 기능 12/12. harness의 차이가 Team Check에만 보임 | 문서를 없애고 두 Run 모두 같은 한 줄 요청. 팀 기준은 `team-design`의 control tower 표준(CT1–CT6)에만 둠. Run A 팀 기준 5/12, Run B 12/12 |
| Prompt 한 줄로는 나오기 어려운 화면이 없음 | 두 Run의 화면 구성이 비슷 | UI kit `Blueprint`(team-design T9: overview → zoom → details, 모눈 · 좌표 · 치수선 · 표제란 · 시트). Model은 `groupBlueprint`에 데이터만 넘김 |
| `hol init`이 workspace git 없이 실행되면 상위 git 저장소에 commit을 시도 | 리허설 PC의 홈 폴더 git에서 `git add -A`가 멈춤(중단, index 변경 없음) | `gitCommit`이 workspace에 `.git`이 없으면 먼저 `git init` |
