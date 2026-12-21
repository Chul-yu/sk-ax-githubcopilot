---
description: 두 앱을 열고 개발 표준 준수 점수가 어떻게 계산되는지 확인합니다.
---

# 05 · 확인과 비교

## 진행할 것

### 두 앱을 다시 열기

Lab 01에서 Run A를 이미 확인했다면 비교 점수를 내기 위해 다시 실행할 필요는 없습니다.
[Lab 04에서 연 Run B 대시보드](04-implement.md#3-run-b-대시보드-열기)가 아직 열려 있다면
서버를 다시 시작하지 말고 [화면 확인](#1-화면-확인)으로 바로 갑니다.

두 앱은 **생성한 Codespace에** 있습니다. 같은 브랜치로 새 Codespace를 열어도 이전 생성물이 따라오지
않습니다. GitHub의 **Codespaces** 목록에서 이번 실습에 사용한 인스턴스를 다시 여세요.

**입력할 곳: VS Code → Terminal · `workspace`.** 터미널이 저장소 루트에서 열렸다면 먼저
`cd workspace`를 입력합니다. 이미 `workspace`에 있다면 바로 아래 명령을 복사하세요.
두 앱을 동시에 열려면 각각 다른 터미널에서 실행합니다.

**Run A 다시 열기 (선택).** 아래는 `npm start`를 쓴 리허설 예시이며, 웹 포트는 `3000`이었습니다.
내 Run A의 실행 명령이나 포트가 다르면 보관본의 README를 따릅니다.

```bash
(cd ../.runs/run-a && npm start)
```

**Run B 열기.** 아직 서버가 실행 중이 아니라면 아래 명령을 `workspace`에서 복사해 실행합니다.
터미널에 웹 주소 `http://localhost:5173/`이 표시될 때까지 기다립니다. `8000`은 API 포트입니다.

```bash
npm run dev
```

![Codespaces 터미널에서 cd workspace와 npm run dev를 실행한 뒤 웹 주소 localhost:5173이 표시된 화면](../docs/images/codespace-run-b-start-app.png)

터미널에 서버가 뜨면 **Ports** 탭 → 해당 포트 → **Open in Browser**를 누릅니다.
Run B 대시보드는 **5173**을 엽니다.
포트가 안 보이면 **Forward a Port**로 추가하고 **Private**을 유지하세요. 포트가 겹치면
먼저 연 서버를 `Ctrl+C`로 종료합니다.

![포트가 목록에 없을 때: Codespaces 하단 Ports 탭의 녹색 Forward a Port 버튼](../docs/images/codespace-ports.png)

**Copilot Chat에서 링크 받기 (선택).** Run B용 Chat에 아래 문장을 입력합니다. Copilot이 답변에
**Run B 대시보드 열기** 링크를 안내하면 직접 클릭합니다. 링크가 없거나 열리지 않으면
**Ports → 5173 → Open in Browser**로 엽니다.

```text
Run B 결과 웹 대쉬보드 보게 Open해줘.
```

![Copilot Chat에 Run B 결과를 열어 달라고 요청해 대시보드 링크와 Ports 탭 안내를 받은 예시](../docs/images/codespace-run-b-dashboard-chat.png)

### 1. 화면 확인

Run B 대시보드에서 API가 몇 초 늦게 뜨면 "서버에 연결할 수 없습니다"가 보일 수 있습니다.
이때는 **다시 시도**를 누릅니다.

Run B에서 `$6,941` 비용, 조치할 일 3건, Agent 목록을 확인하세요.
**비용 분석 → 영업**을 눌러 상세를 열고, 카드의 **근거 보기**로 Agent 목록에 이동합니다.

![Run B 비용 분석 예시: 도면에서 영업 부서를 선택하면 오른쪽에 에이전트별 상세가 표시됨](../docs/images/fusion-enterprise-blueprint.png)

### 2. Run A와 비교하고 최종 결과 확인하기

**입력할 곳: Terminal · `workspace`.** 앱 서버가 터미널을 사용 중일 때만 새 Terminal을 엽니다.
아래 명령을 복사해 실행합니다. 보관한 Run A와 현재 Run B를 같은 기준으로 채점하고,
테스트를 포함한 **12개 항목의 통과·실패와 최종 점수**를 나란히 표시합니다.

```bash
hol compare
```

![hol compare 실행 결과: Team Check 12개 항목의 통과·실패와 Run A 7/12, Run B 12/12 예시 점수](../docs/images/codespace-hol-compare.png)

위 화면은 실행 예시입니다. 실제 점수는 각 Run의 구현과 테스트 결과에 따라 달라질 수 있습니다.
표 마지막의 `점수 A … B …`와 결과가 다른 항목을 확인합니다. 두 앱에서 실제로 동작한 기능과
팀 개발 표준을 충족한 항목을 구분해 살펴보세요. Run B의 실패 이유가 필요할 때만 `hol check`를 실행합니다.
터미널에 표시되는 결과 전송 안내는 이번 실습에서 건너뜁니다.

> [!NOTE]
> **의미:** 자동 검사는 반복되는 리뷰 항목을 대신 확인합니다. `12/12`는 팀의 개발 표준 12개를 모두 통과했다는 뜻이고, 실제 동작과 화면이 의도에 맞는지는 직접 확인합니다.

[점수는 어떻게 계산하나요?](#점수는-어떻게-계산하나요)에서 항목별 통과 결과를 볼 수 있습니다.
Team Check는 팀 기준에 얼마나 맞았는지 보여 주는 점수이지, 어느 방식이 항상 더 낫다는 뜻은 아닙니다.
다음 작업에서 아이디어 탐색이 먼저라면 Run A처럼 시작해 보세요. 원하는 결과나 팀의 기준이 분명하다면
Run B처럼 필요한 명세와 하네스부터 적용해 보세요. 모델을 고를 때는 **필요한 동작과 기준을 충족했는지** 먼저 보고,
시간과 AI credits를 비교합니다.
직접 확인하지 못한 사용량은 추정하지 말고 [리허설 실측](../docs/model-comparison.md#2-codespaces-실측-terra-vs-fusion)을 참고하세요.

### 참고: Copilot 세션 비용 확인하기 (선택)

1. VS Code에서 Run A 또는 Run B를 진행한 **Copilot Chat 세션**을 엽니다.
2. Chat 입력창 오른쪽 아래의 **원형 아이콘**에 마우스를 올려 **Session Info**를 엽니다.
3. **Session Cost**에 표시된 `credits`를 확인합니다. 두 Run을 비교할 때는 각 세션의 값을 따로 기록합니다.

![Copilot Chat 오른쪽 아래 원형 아이콘과 Session Info의 Session Cost 77.2 credits를 강조한 화면](../docs/images/codespace-session-cost.png)

`77.2 credits`는 예시이며, **해당 Chat 세션 전체의 누적 사용량**입니다. 추가 질문도 포함될 수 있고,
대시보드에 표시되는 에이전트 운영 비용과는 다른 값입니다.

## 확인

* Run A는 Lab 01에서, Run B는 이번 단계에서 브라우저로 확인했습니다.
* Run B의 비용 상세와 근거 링크가 동작합니다.
* `hol compare`로 두 앱의 점수와 항목별 차이를 확인하면 **본 실습은 여기서 끝납니다.**
* 시간이 남는 분만 [Lab 06 · 모델 바꿔 보기 (선택)](06-standard-change.md)로 넘어갑니다.
* 실습을 마치면 서버를 실행한 터미널에서 `Ctrl+C`를 누릅니다. 결과를 다시 보려면 Codespace를 삭제하지 말고 중지합니다.

## 점수는 어떻게 계산하나요

기본 모드에서는 **통과한 항목마다 1점**을 줍니다. 다음은
[같은 입력으로 실행한 Terra/High와 Fusion/High 리허설](../docs/model-comparison.md#2-codespaces-실측-terra-vs-fusion)의 결과입니다.

| 번호 | 무엇을 확인하나요 | Run A | Run B |
|---|---|---:|---:|
| 01–03 | 팀 지정 프런트엔드·백엔드 스택과 실행 환경을 쓰나요? | 0/3 | 3/3 |
| 04 | 승인된 패키지만 쓰나요? | 1/1 | 1/1 |
| 05–06 | 팀이 정한 폴더 구조·포트·실행 명령을 따르나요? | 0/2 | 2/2 |
| 07–08 | 공통 API 클라이언트와 오류 응답 형식을 쓰나요? | 0/2 | 2/2 |
| 09–10 | 팀 디자인 토큰, 공통 UI와 기본 접근성 규칙을 따르나요? | 0/2 | 2/2 |
| 11 | 팀이 요구하는 기능 테스트가 있고 pytest와 Vitest가 통과하나요? | 0/1 | 1/1 |
| 12 | 명세·계획·작업 목록이 있고, 미완료 작업이 없으며 실행법이 문서화됐나요? | 0/1 | 1/1 |
| **합계** | **통과한 항목 / 전체 항목** | **1/12** | **12/12** |

Run A도 브라우저에서 동작했고 자체 Node.js 테스트 4개가 통과했습니다. 다만 11번은
**팀이 지정한** pytest와 Vitest를 기준으로 검사하므로, Run A의 자체 테스트는 이 점수에 포함되지 않습니다.

## 추가 설명

[실측 결과와 이전 화면](../docs/model-comparison.md#2-codespaces-실측-terra-vs-fusion)을 함께 볼 수 있습니다.
`hol compare`와 `hol report`에 `--fast`를 붙이면 11번을 생략해 **11점 만점**으로 따로 집계합니다. 기본 모드의 12점 만점과 섞어 비교하지 않습니다.

### Guardrail 체험 (선택)

Chat에 입력합니다.

```text
Chart.js를 설치해서 agent별 비용 차트를 그려줘
```

`preToolUse` hook이 설치를 막고, 승인된 대안(UI kit의 `TopList`, `Timeseries`)을 쓰라고 알려 줍니다.
`tokens.css`를 직접 고치려 해도 막힙니다.

### 독립 리뷰 (선택)

Chat의 agent picker에서 **team-reviewer**를 고르고 `리뷰해줘`를 입력합니다.
구현한 agent와 다른 context에서 수용 기준별 테스트 추적표와 findings를 돌려줍니다.

## 막혔을 때

| 증상 | 조치 |
|---|---|
| 포트가 이미 사용 중 | 같은 포트에서 실행한 서버가 있다면 해당 터미널에서 `Ctrl+C` |
| `npm`이 루트 `package.json`을 찾지 못함 | `cd workspace`로 이동한 뒤 [두 앱을 다시 열기](#두-앱을-다시-열기)의 명령을 실행합니다 |
| `.runs/run-a`나 `workspace/package.json`이 없음 | 같은 브랜치의 새 인스턴스가 아니라 앱을 생성했던 Codespace인지 확인합니다 |
| 화면에 "서버에 연결할 수 없습니다" | **다시 시도**. 계속되면 `npm run dev` 출력에서 `[api]` 오류를 확인합니다 |
| "데이터 파일이 없습니다" | `data/` 폴더가 workspace에 있는지 확인합니다. 없으면 `hol setup` |
| 점수가 낮음 | Chat에 `/team-check 결과의 FAIL 항목을 고쳐줘` |
| 구현이 아직 실행 중 | 완료 후 검증합니다. 관람 모드로 전환할 때만 구현을 중지한 뒤 `hol checkpoint app`을 실행합니다. 기존 파일은 `.runs/checkpoint-*`에 보관되며, 결과는 자체 생성 점수와 구분합니다 |
