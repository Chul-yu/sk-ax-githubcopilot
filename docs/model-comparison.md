---
description: Codespaces A/B 리허설의 모델, 시간, AI credits, 개발 표준 준수 점수와 측정 한계를 설명합니다.
---

# Model comparison — 비싼 model vs 잘 만든 harness

> **질문**: 가장 비싼 model에 요구사항만 주는 것과, 경제적인 model에 팀 harness를 붙이는 것 중
> 어느 쪽이 팀이 원하는 결과를 더 싸게 만드는가?

두 번에 나눠 답합니다. 먼저 **model만** 바꿔 봅니다. 그다음 경제적 model에 **harness를 더해**
팀 표준까지 맞는지 봅니다.

## 1. Model만 바꾸면 — Copilot CLI 실측

같은 prompt(차트, 필터, 정렬, CSV export가 있는 화면)를 Copilot CLI 두 창에서 동시에 실행했습니다.

![실측 비교: Claude Opus 5.5와 MAI Code 2가 같은 기능 4/4를 만들었고 총 비용은 $0.34 대 $0.033](images/model-race-card.svg)

| 항목 | Claude Opus 5.5 | MAI Code 2 |
|---|---|---|
| 기능 확인 (chart · filter · sort · CSV export) | 4/4 | 4/4 |
| 완료 시간 | **1:01** | 1:43 |
| Tokens (입력 / 출력) | 104.6k (96.8k / 7.8k) | 96.1k (88.2k / 7.9k) |
| AI credits | 34.27 | **3.3** |
| 총 비용 (credits × $0.01) | $0.34 | **$0.033 (−90.4%)** |
| 1M tokens당 실효 단가 | $3.28 | $0.34 |
| 변경 줄 수 | +274 | +720 |

**읽는 법**

* **결과는 같았습니다.** 요구한 기능 4개를 둘 다 만들었습니다.
* **비용은 1/10**입니다. MAI Code 2의 promotion 단가 기준이고, 정가로 계산해도 **1/5**(−80.7%)입니다.
* **시간과 코드 양은 비싼 model이 나았습니다.** 42초 빨랐고 코드가 짧았습니다.
* 여기까지는 "기능이 돌아가는가"만 본 비교입니다. 두 결과가 **우리 팀 방식**(stack, 구조, 화면, 테스트)인지는
  보지 않았습니다. 이 Lab은 그 질문을 다음 비교로 이어 갑니다.

단가는 [GitHub Copilot models and pricing](https://docs.github.com/en/copilot/reference/copilot-billing/models-and-pricing)
(2026-12-05 확인) 기준입니다.

| Model | 입력 | Cache read | Cache write | 출력 (1M tokens) |
|---|---|---|---|---|
| Claude Opus 5.5 | $4 | $0.2 | $5 | $20 |
| MAI Code 2 (promotion, 2027-05-17까지) | $0.5 | $0.025 | $0 | $2.5 |
| MAI Code 2 (정가) | $1 | $0.05 | $0 | $5 |

## 2. Codespaces 실측: Terra vs Fusion

2026-12-10, `demo-test`의 새 Linux Codespace에서 Copilot CLI로 각각 1회 실행했습니다. 같은
한 줄 요청과 원본 `data/agents.csv`를 썼고, 시간 제한과 체크포인트 없이 완료했습니다.

| 항목 | Run A | Run B |
|---|---|---|
| 요청한 모델과 effort | GPT-6.1 Terra / High | Copilot Fusion(Auto) / High |
| CLI 사용량에 기록된 모델 | GPT-6.1 Terra | GPT-6.1 Terra, GPT-6 Luna |
| 하네스 | 없음 | Spec Kit 1.4.9 + Team Plugin 1.0.0 |
| Copilot 실행 시간 | 4분 16초 (256초) | 6분 49초 (409초) |
| AI credits | 16.51 | 8.95 |
| 개발 표준 준수 (`mode=verified`) | 1/12 | 12/12 |
| 테스트 | Node.js 4개 | pytest 11개, Vitest 26개 |
| 브라우저 확인 | 총 비용 `$6,941.40`, 에이전트 검색 | 브리핑, 에이전트 20개, 영업 부서 상세, 근거 링크 |

Run B는 specify 37초, plan 50초, tasks 19초, implement 303초였습니다. 각 CLI 실행의 시작·종료
시각을 기준으로 합산했습니다. 플러그인 설치와 `hol init` 합계 14초, Codespace 준비, 별도
브라우저·테스트 재확인은 포함하지 않았습니다. AI credits는 CLI 사용량 JSON의 세션 누계이며,
Run B의 네 단계 값을 중복 합산하지 않았습니다.

Run A는 자체 스택에서 동작했고 팀 기준 검사 04(승인된 패키지)를 통과했습니다. Run B는
수용 기준 6개에 따라 작업 12개를 만들고 완료했습니다. 검사 스크립트(`Team Check`)는 통과한
항목마다 1점을 줍니다. [항목별 채점표](../labs/05-verify.md#점수는-어떻게-계산하나요)를 참고하세요.
이번 1회에서 Run B는 AI credits를
약 46% 덜 사용했고 실행 시간은 더 길었습니다. 모델과 하네스를 함께 바꿨으므로 단독 효과나
향후 비용을 추정할 수 없습니다. 아래의 이전 Claude 리허설 수치와도 합산하지 않습니다.

[Lab 05](../labs/05-verify.md)에서 동일 실행의 화면 세 장, 두 앱의 실행 위치와 포트,
실제 `hol report` 출력 예시를 볼 수 있습니다.

![Codespace 실측 비교: 개발 표준 준수 A 1/12 B 12/12, AI credits A 16.51 B 8.95, 실행 시간 A 4:16 B 6:49](images/codespace-ab-comparison.svg)

### 기업형 화면 패턴 적용 후 Run B 재실행

새 Codespace에서 개선한 팀 플러그인 원본을 로컬로 로드한 뒤 **Copilot Fusion/High**로 다시
생성했습니다. 네 단계의 CLI 세션을 별도로 실행해 합산한 결과는 **458초, 9.15 AI credits**였습니다.
작업 11개를 완료했고, pytest 15개, Vitest 28개, 빌드와 개발 표준 준수 검사(12/12)가 통과했습니다. 브라우저에서
왼쪽 메뉴, 첫 화면의 KPI·우선순위 카드, 비용 상세, Agent 20개와 모바일 배치를 확인했습니다.
모델이 라우팅한 세션과 UI 규칙이 달라진 별도 실행이며, 위와 합산하지 않았습니다.

![다시 생성한 Run B의 운영 개요](images/fusion-enterprise-overview.png)

## 이전 실험: Claude 대역으로 실행한 하네스 리허설

현재 Codespaces 실측 전의 결과입니다. 요구사항 문서 없이 **같은 한 줄 요청**과 `data/agents.csv`(agent 20개)만 줬습니다.
Run A는 비싼 model에 그 요청만, Run B는 경제적 model에 같은 요청을 `/speckit-specify`로 주고 Spec Kit + Team Plugin으로 진행했습니다.

```text
data/agents.csv로 Agent Control Tower 웹앱을 만들어줘. 사내 AI agent 운영 책임자가 아침에 열어서
이번 30일 비용과 문제 있는 agent, 지금 해야 할 일을 한눈에 보는 화면이야.
```

![리허설 실측 카드](images/harness-ab-card.svg)

| 기준 | Run A · 비싼 model, harness 없음 | Run B · 경제적 model + Spec Kit + Team Plugin |
|---|---|---|
| **팀 기준 점검** (12개, control tower 표준 CT1–CT6) | 5/12 | **12/12** |
| **Team Check** (팀 stack · 구조 · token · 테스트) | 1/12 | **12/12** |
| **비용** (추정) | 약 $0.35 | **약 $0.02** (≤ $0.09) — **약 1/19** |
| **소요 시간** | 3분 35초 | 9분 22초 (spec, plan, tasks 11개, 구현, 테스트, Team Check) |
| **수용 기준** | 없음. model이 기준을 짐작 | spec.md AC1~AC6. 팀 표준 CT1–CT6이 임계값까지 채움 |
| **Stack** | Node 내장 `http` + 직접 쓴 JavaScript | 팀 stack: FastAPI + SQLAlchemy 2 + SQLite, React 19 + Vite + UI kit |
| **테스트** | `node:test` 16개 | pytest 16 + Vitest 29, 수용 기준마다 |

팀 기준 점검은 별도 평가자가 두 앱의 API 출력과 화면 code를 같은 표로 채점했습니다.

| # | 점검 | A | B |
|---|---|---|---|
| 1 | 맨 위 한 문장 briefing (총 비용, 변화율, 조치할 일 3건, 가장 급한 일) | FAIL: 없음 | PASS |
| 2–4 | 위험 견적서 초안 작성기 142%, 주의 인프라 변경 agent 93.1%, 위험 고객 응대 봇 오류율 3.4% | PASS | PASS |
| 5 | 코드 마이그레이션 agent 42.8% 감소를 **개선**으로 (할 일이 아님) | FAIL: 할 일 P3로 넣음 | PASS |
| 6 | 위험 → 주의 → 개선, 조치할 일 3건 | FAIL: "4건" | PASS |
| 7 | 위험·주의마다 날짜가 붙은 원인(없으면 "기록된 변경 없음")과 조치 | FAIL: 인프라 변경 agent 원인 없음 | PASS |
| 8 | 숫자 카드 4개 (총 비용, 총 요청, 오류율, 예산 90% 넘은 agent 2/20) | FAIL: 요청 카드, 90% 카드 없음 | PASS |
| 9 | 비용 도면: 전체 → 부서 → agent, 누르면 펼침, 시트에 글 | FAIL: 부서별 막대 | PASS |
| 10 | Agent 표: 위험한 것부터, 상태 단어, 이유, 최근 변경 | FAIL: 최근 변경 열 없음 | PASS |
| 11 | loading(보이는 문구) · empty · 연결 실패와 다시 시도 | PASS | PASS |
| 12 | 테스트 통과, 문서대로 실행 | PASS | PASS |

* **Run A는 잘 만들었습니다.** 위험 두 개와 주의 하나를 정확히 찾았고, 원인 날짜와 조치도 적었습니다.
  빠르고(3분 35초) 화면도 깔끔합니다.
* **하지만 팀 기준은 요청에 없었습니다.** "개선은 할 일과 분리", "원인이 없으면 없다고 쓴다", "숫자 카드는 이 4개",
  "비용은 도면으로", "표에 최근 변경"은 팀이 합의한 형식입니다. 비싼 model도 이것을 알 수 없었습니다.
* **Run B는 같은 한 줄에서 시작했습니다.** 팀 preset의 `/speckit-specify`가 `team-design`의 control tower 표준을 읽어
  AC1~AC6을 썼고, 문장은 `app.insights` builder가, 도면은 UI kit `Blueprint`가 만들었습니다. 경제적 model은
  데이터를 연결만 했습니다.
* **시간은 Run A가 빠릅니다.** Run B의 9분 22초에는 spec, plan, tasks, 테스트, Team Check가 들어 있습니다.
  `hol init`(약 2분)은 따로입니다. Run A를 팀 기준으로 고치는 시간은 측정에 넣지 않았습니다.
* **비용은 약 1/19**입니다. Run B는 tokens를 2배 썼지만 단가가 1/40입니다.

### Harness도 실행 결과로 고칩니다

리허설을 거치며 harness를 세 번 고쳤습니다. model은 그대로였습니다.

| 회차 | 바꾼 것 | 결과 |
|---|---|---|
| 1 | (요구사항 문서 사용) | 15분 15초, 첫 Team Check 10/12: 테스트 반복, `StatusMessage` 누락, task 체크 누락 |
| 2 | tasks · implement command: 테스트는 한 번씩, Team Check는 마지막 한 번 | 9분 33초, 12/12. 남은 감점: loading이 글자 없는 skeleton |
| 3 | 요구사항 문서 삭제 → control tower 표준 CT1–CT6, UI kit `Blueprint`, skeleton에 보이는 문구 | **9분 22초, 12/12, 팀 기준 12/12** |

자주 남는 FAIL은 harness의 빈틈입니다. 그 항목을 skill, command, UI kit에 반영하고 plugin version을 올리면
다음 사람의 결과가 함께 올라갑니다.

### 화면

| Run A · 비싼 model, harness 없음 | Run B · 경제적 model + harness |
|---|---|
| ![Run A: 숫자 카드, 할 일 목록, 문제 agent, 부서별 막대](images/ab-run-a.png) | ![Run B: Contoso header, 한 문장 briefing, 위험·주의·개선 insight 카드](images/ab-run-b.png) |
| 할 일 목록 중심의 깔끔한 자체 디자인. briefing 문장과 도면은 없고 dark mode 설정에서도 같은 화면 | briefing → 핵심 지표 → 비용 도면 → agent 표. 상태는 색 + 모양 + 글자. 같은 token으로 dark mode |

Run B의 비용 도면(team-design T9: Overview first → zoom → details on demand):

![Run B 비용 도면: 모눈, 좌표, 치수선, 범례, 표제란이 있는 남색 도면 위 부서와 agent 고리, 옆 시트](images/ab-run-b-blueprint.png)

Run B의 dark mode:

![Run B dark mode: 같은 화면이 dark token으로 바뀜](images/ab-run-b-dark.png)

### 측정값

| 항목 | Run A (Opus 5.5) | Run B (Haiku 5.5) |
|---|---|---|
| 소요 시간 | 215초 | 562초 |
| 처리 tokens | 86,795 | 180,876 |
| Tool 호출 | 10회 | 42회 |
| 추정 비용 | 86,795 × $4/1M ≈ **$0.35** | 180,876 × $0.10/1M ≈ **$0.018** (100K 초과 단가로 모두 계산하면 ≈ $0.09) |
| 팀 기준 점검 | 5/12 | 12/12 |
| Team Check | 1/12 | 12/12 |

## 3. 30명이면 — 한 번이 아니라 분포

위 숫자는 리허설 1회입니다. Model은 확률적이라 같은 harness에서도 실행마다 결과가 조금씩 다릅니다.
30명이 같은 Lab을 하면 Team Check는 **분포**로 나옵니다.

| | 기대하는 모습 | 확인 방법 |
|---|---|---|
| Run A | 낮은 점수에 넓게 흩어짐. stack과 차트 방식이 사람마다 다름 | 채팅의 `HOL-RESULT run=A` 줄 |
| Run B | 위쪽에 모임. 모두 12/12는 아님 | 채팅의 `HOL-RESULT run=B` 줄 |
| 남은 FAIL | 이름과 이유가 있어 `/team-check` 한 번으로 고침 | `hol tally`의 "많이 남은 FAIL" |

Facilitator는 Lab 05에서 `hol tally results.txt`로 반 전체의 중앙값, 10/12 이상 비율, 많이 남은 FAIL
상위 3개를 띄웁니다. 자주 남는 FAIL은 harness의 빈틈입니다. 그 항목을 skill이나 template에 반영하고
plugin version을 올리면 다음 반의 분포가 더 위로 갑니다.

## 측정 방법

| 항목 | Run A | Run B |
|---|---|---|
| 입력 | 한 줄 요청과 `lab/data/` | 같은 요청을 `/speckit-specify`로 |
| Prompt | Lab 01과 같은 한 문장 | Lab 03–04의 `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` → `/speckit-implement` |
| Harness | 없음 (빈 git 저장소) | `hol init`과 같은 Spec Kit 1.4.9 + team preset, `team-web-standards` skill 4종 |
| 작업 환경 | 서로 분리된 폴더, Windows 11, Node.js 24, Python 3.12, uv | 같음 |
| 판정 | 같은 Team Check script (`check.mjs --strict`, pytest와 Vitest 실제 실행) | 같음 |
| 기능 확인 | 팀 기준 점검 12개(control tower 표준 CT1–CT6)를 API 출력과 화면 code로 독립 평가 | 같음 |
| 화면 | 1440px에서 첫 화면 캡처 | 같음 |

### 리허설의 model 대응

이전 리허설은 GitHub Copilot이 아닌 환경에서 Claude model로 같은 실험을 했습니다. 같은 계열에서 가격 차이가
큰 두 model을 골라 Copilot의 선택지를 대신했습니다.

| 역할 | 당시 가이드 모델 | 리허설 | 공식 단가 (입력 / 출력, 1M tokens) |
|---|---|---|---|
| Run A · 비싼 model | GPT-6.1 Sol | Claude Opus 5.5 | $4.00 / $20.00 |
| Run B · 경제적 model | MAI Code 2 또는 Copilot Fusion (effort High) | Claude Haiku 5.5 | $0.10 / $0.50 (prompt 100K tokens 초과 시 $0.50 / $2.50) |

추정 비용은 처리 tokens 전체에 입력 단가를 곱한 단순 계산입니다. 실제 청구는 입력, 출력, cache
비율에 따라 달라지고, GitHub Copilot은 AI credits와 model별 단가로 계산합니다. 두 Run의 **상대 크기**를
보는 용도로만 씁니다.

## 왜 이런 결과가 나오나

Run A의 model은 유능합니다. 돌아가는 dashboard를 빠르게 만듭니다. 하지만 **우리 팀 표준을 알 수
없었습니다.** 그래서 stack, 구조, 차트 방식, 테스트 방식을 스스로 골랐고, 그 선택은 팀 표준과 거의
겹치지 않았습니다.

Run B의 model은 훨씬 작고 쌉니다. 대신 harness가 결정을 미리 해 두었습니다.

| 결정 | 누가 했나 |
|---|---|
| 무엇을 만들지 (수용 기준, 작업 순서) | Spec Kit: spec → plan → tasks |
| 무엇으로 만들지 (stack, 구조, CSV 적재) | Team preset의 plan template, `team-starter` golden path, `app.ingest.read_csv` |
| 어떻게 말하고 보이게 할지 (briefing 문장, 순서, widget, 색) | `app.insights` builder, `team-design`의 control tower 순서, `team-ui`의 UI kit |
| 무엇을 쓰면 안 되는지 (chart library, pandas) | `preToolUse` hook |
| 다 됐는지 (12항목) | `team-check` script |

Model이 할 일이 "결정"에서 "정해진 틀 안의 구현"으로 줄어들자, 작은 model로도 팀 수준의 결과가
나왔습니다. **좋은 harness가 model 등급을 대신합니다.**

## Lab에서 재현하기

1. Lab 01 (Run A): **GPT-6.1 Terra / Medium**을 고르고 프롬프트를 보낼 때 측정을 시작합니다.
2. Lab 02–04 (Run B): **Copilot Fusion(Auto) / High**로 바꿉니다. Fusion을 쓸 수 없으면 **MAI Code 2**로 진행하고 실제 설정을 기록합니다.
3. Lab 05: `hol compare`의 항목별 결과와 점수, 두 화면, 시간, 사용한 AI credits(Copilot CLI는 `/usage`)를
   기록합니다. 기록 양식은 [리허설 기록](../facilitator/rehearsal-log.md)에 있습니다.

## 한계

* 1절과 2절은 각 조건을 Copilot CLI에서 1회씩 실행했습니다. 이전 Claude 대역 리허설은 별도 결과입니다.
* 팀 기준 점검은 팀 표준을 기준으로 삼습니다. 요청에 없던 기준이므로 Run A에 불리한 것이 정상이고, 그것이 이 실험이 보여 주려는 차이입니다. 행사 전 리허설에서 3회씩 반복해
  분포를 확인합니다.
* 1절의 기능 확인은 요구 기능 4개의 동작 여부만 봤습니다. 팀 표준 적합도는 보지 않았습니다.
* 이전 Claude 리허설에서는 plugin hook이 실행되지 않아 agent가 규칙을 스스로 지켰습니다. Copilot에서는
  hook이 결정적으로 막습니다.
