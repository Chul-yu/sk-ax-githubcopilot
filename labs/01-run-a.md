---
description: 팀 하네스 없이 Copilot의 기본 기능으로 Agent Control Tower를 만들고 Run A 결과를 보관합니다.
---

# 01 · Run A: 팀 하네스 없이 만들기

## 진행할 것

### 1. Copilot에게 맡기기

Run A에서는 요청과 `data/agents.csv`만 줍니다. 나중에 두 결과를 비교할 수 있도록,
Copilot이 스스로 고른 스택과 실행 방법을 확인해 두세요.

**입력할 곳: `workspace`를 연 VS Code의 Copilot Chat.** 프롬프트를 보내기 전에 Chat 입력창 아래에서 다음을 선택합니다.

| 설정 | 실습 권장값 |
|---|---|
| 모델 / 추론 강도 | **GPT-6.1 Terra / Medium** |
| Agent Mode | **Autopilot** |
| Permissions | **Allow all** — 이 실습 전용 Codespace에서만 권장 |

**Allow all**은 도구 실행 전 승인 요청을 생략합니다. 공유 작업 환경이나 민감한 파일이 있는 환경에서는
기본 승인 설정을 유지하고, 요청이 뜨면 내용을 확인한 뒤 필요한 작업만 승인하세요.

![Codespaces에서 Run A 프롬프트를 전송하기 전 화면. 오른쪽 Chat 입력창 아래에 모델, Autopilot, Allow all 설정이 보입니다.](../docs/images/codespace-run-a-chat-setup.png)

두 캡처는 `High`로 진행한 이전 실행 예시입니다. 이번 실습에서는 **Medium**을 선택하세요.

아래 문장을 붙여 넣고 Enter를 누릅니다. 같은 문장을 Run B에도 써서 입력 차이를 없앱니다.
실행은 목표 시간이 지나도 끊지 않습니다.

```text
data/agents.csv로 Agent Control Tower 웹앱을 만들어줘. 사내 AI agent 운영 책임자가 아침에 열어서 이번 30일 비용과 문제 있는 agent, 지금 해야 할 일을 한눈에 보는 화면이야.
```

프롬프트를 보내면 Chat에 명령 실행, 파일 읽기, 코드 변경 진행 상황이 표시됩니다. 완료 메시지가 나오면 다음 단계로 갑니다.

![Run A 실행 중인 Copilot Chat. 실행한 명령과 읽은 파일 수, 변경 중인 앱 파일, Working 상태가 표시됩니다.](../docs/images/codespace-run-a-chat-progress.png)

### 2. 앱 열기

**입력할 곳: VS Code → Terminal.** 아래는 Copilot이 `npm start`로 실행하라고 안내한 예시입니다.

1. 터미널이 저장소 루트에서 열렸다면 `cd workspace`를 입력합니다. 이미 `workspace/`에 있으면 건너뜁니다.
2. `npm start`를 입력하고 터미널에 앱 주소가 나올 때까지 기다립니다.
3. 터미널에 나온 `http://localhost:3000`을 클릭합니다. 링크로 열리지 않으면 Codespaces의
   **Open in Browser** 알림을 누르거나 **Ports** 탭에서 해당 포트를 엽니다. 포트가 목록에 없으면
   **Forward a Port**로 터미널에 출력된 포트를 추가하고 공개 범위는 **Private**으로 유지합니다.

![Codespaces 터미널에서 cd workspace와 npm start를 차례로 입력하고 http://localhost:3000 주소가 출력된 화면](../docs/images/codespace-run-a-start-app.png)

브라우저가 열리면 아래 예시처럼 최근 30일 비용, 에이전트 현황, 지금 확인할 항목이 보이는지 확인합니다.

![Run A 실행 예시: 30일 비용, 에이전트 20개, 지금 확인할 항목 3건이 표시된 앱](../docs/images/terra-run-a.png)

같은 요청을 새 세션에서 실행해도 Copilot이 정하는 앱 사양과 화면 구성은 달라질 수 있습니다.
실행 명령이나 포트가 예시와 다르면 Copilot 답변이나 생성된 `README.md`의 안내를 따르세요.

이 실습의 목표는 예시 화면을 그대로 재현하는 것이 아니라, 같은 요청과 CSV로 만든 **Run A(팀 하네스 없이)**와
**Run B(Spec Kit + Team Plugin 적용)**의 결과를 비교하는 것입니다. 내 Run A 화면을 캡처하고
실행 명령과 포트를 기록해 두세요. [Lab 05](05-verify.md#두-앱을-다시-열기)에서 두 앱을 다시 열어 비교합니다.

### 3. Run A 보관

1. **앱 서버를 실행한 Terminal**을 클릭하고 `Ctrl+C`를 누릅니다. 셸 프롬프트가 다시
   보이면 서버가 멈춘 것입니다. Copilot Chat에는 입력하지 않습니다.
2. **입력할 곳: 같은 Terminal · `workspace`.** 아래 명령을 붙여 넣고 Enter를 누릅니다.

```bash
hol park run-a
```

> [!NOTE]
> **의미:** Run A를 바깥에 보관하고 작업 폴더를 원본 CSV로 되돌립니다. Run B가 앞서 만든 코드를 보지 않게 합니다.
> `workspace를 원본 data/로 초기화했습니다`가 나올 때까지 Lab 02의 `hol init`을 실행하지 않습니다.

## 확인

* 브라우저에서 비용과 조치할 항목이 보입니다.
* `workspace를 원본 data/로 초기화했습니다`가 보이면 [Lab 02](02-team-plugin.md)로 갑니다.

## 추가 설명

PR을 리뷰한다고 생각해 보세요. 화면이 잘 보여도, 위험 임계값은 우리가 맡긴 결정인지
아니면 팀 기준을 미리 알려 줬어야 하는지 구분해 보세요.

## 대기 중 설명 (facilitator)

* **안내와 강제의 차이**: instructions와 skill은 model이 따르기를 기대하는 확률적 안내,
  hook과 check는 script가 판정하는 결정적 통제입니다.
* Run A가 엉망일 필요는 없습니다. 요즘 model은 harness 없이도 돌아가는 앱을 만듭니다.
  문제는 **우리 팀 표준을 model이 알 수 없다**는 점입니다.

## 막혔을 때

| 증상 | 조치 |
|---|---|
| 목표 시간보다 오래 걸림 | 실행을 끊지 말고 완료 메시지를 기다립니다. 일시적 오류로 멈춘 경우 같은 세션에서 계속합니다 |
| `npm`이 루트 `package.json`을 찾지 못함 | `pwd`가 저장소 루트라면 `cd workspace` 후 생성된 앱의 실행 명령을 사용합니다 |
| `hol park`가 옮기지 못함 | 실행 중인 dev server를 멈추고 다시 실행합니다. 복구 경로가 출력되면 먼저 그 폴더를 확인합니다 |
| `run-a` 보관본이 이미 있음 | 기존 결과가 이번 Run A라면 Lab 02로 갑니다. 다른 실습 결과라면 새 Codespace에서 시작하는 것이 안전합니다 |

> [!NOTE]
> **CLI로 진행할 때**: 같은 prompt를 `copilot` 입력창에 넣습니다.
> 한 번에 실행하려면 `copilot -p "data/agents.csv로 Agent Control Tower 웹앱을 만들어줘. ..."`를 씁니다.
