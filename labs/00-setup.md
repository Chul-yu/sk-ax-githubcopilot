---
description: Codespace에서 작업 폴더, Copilot 모델과 실습 도구를 준비합니다.
---

# 00 · 준비

## 진행할 것

### 1. Codespace 열기

1. **실습 시작 10분 전**, Copilot을 사용할 수 있는 GitHub 계정으로 로그인하고 진행자 안내에 따라
   [행사용 저장소에서 새 Codespace](https://codespaces.new/CL-Labs-04/Ignite-Lab-github-copilot?quickstart=1)를 만듭니다.
   이전 실습에서 쓰던 Codespace는 사용하지 않습니다. 처음에 폴더 신뢰 확인 창이 뜨면
   진행자가 안내한 행사용 저장소가 맞는지 확인한 뒤 **Trust Folder & Continue**를 누릅니다.

   ![Codespace를 처음 열 때 표시되는 폴더 신뢰 확인 창과 Trust Folder & Continue 버튼](../docs/images/codespace-trust-folder.png)

2. **실습 시작 시**에는 미리 만든 Codespace를 엽니다. 새로 만들 필요는 없습니다.
   이 가이드는 별도 탭에 둡니다.
3. VS Code에 **Get Started with Python Development** 화면이 뜨면 **Open Project Folder**를 누릅니다.
   폴더 선택 창에서 `/workspaces/<저장소명>/`를 확인하고 **OK**를 누릅니다. 같은 행사용 저장소에
   대한 신뢰 확인 창이 다시 뜨면 **Trust Folder & Continue**를 누릅니다. 안내 화면이 없고
   저장소 루트나 `workspace/`가 이미 열려 있으면 이 단계는 건너뜁니다. 폴더를 직접 열려면
   **File → Open Folder**를 사용합니다.

   ![VS Code의 Python 시작 화면에 있는 Open Project Folder 버튼](../docs/images/codespace-open-project-folder.png)

   ![폴더 선택 창에서 행사용 저장소 루트 경로를 확인한 뒤 누르는 OK 버튼](../docs/images/codespace-confirm-project-folder.png)

### 2. Copilot Chat 준비

1. Chat view를 엽니다 (`Ctrl+Alt+I`, macOS는 `⌃⌘I`).
2. VS Code 오른쪽 아래에 **Sign In**이 보이면 버튼을 눌러 Copilot을 사용할 수 있는 GitHub 계정으로 로그인합니다.
   로그인한 뒤 Chat 입력창 아래에서 모델 이름을 눌러 사용 가능한 모델 목록을 보고,
   **Agent** 메뉴에서 사용할 수 있는 모드를 확인합니다.

   ![Codespaces 오른쪽 아래의 Sign In 버튼과 Chat 입력창 아래의 Agent 메뉴 및 모델 선택 위치](../docs/images/codespace-copilot-chat-sign-in.png)

3. 모델·모드·권한은 [Lab 01](01-run-a.md)에서 프롬프트를 보내기 전에 설정합니다.
   권장 모델이 목록에 없으면 사용 가능한 대안을 선택하고, 실제 모델과 effort를 기록합니다.

### 3. 환경 점검

**입력할 곳: VS Code → Terminal → New Terminal.** 저장소 루트에서 터미널을 열었다면
`cd workspace`를 실행합니다. 위치가 헷갈리면 `pwd`로 확인하고, 이미 `workspace/`에 있으면
바로 `hol doctor`를 실행합니다.

```bash
cd workspace
```

Lab 원본 CSV는 저장소 루트의 `lab/data/agents.csv`입니다. 실습에서는
`workspace/data/agents.csv`를 사용합니다. 같은 터미널에서 아래 명령을 한 번 실행합니다.

```bash
hol doctor
```

![Codespaces Explorer에 workspace/data/agents.csv가 보이고 터미널에서 pwd, cd workspace, hol doctor를 차례로 실행한 화면. 모든 필수 항목이 준비됐다는 메시지가 표시됩니다.](../docs/images/codespace-environment-check.png)

`agents.csv`가 보이고 `hol doctor`의 필수 항목이 OK면 다음 단계로 갑니다. 이 단계는
Run A가 팀 파일이 아닌 공통 원본 데이터에서 출발하는지 확인하는 과정입니다.

## 확인

* `hol doctor`가 필수 항목을 통과했습니다. Team Plugin 미설치 경고는 정상입니다.
* Copilot 작업 폴더는 `workspace/`입니다. Explorer에 저장소 루트 전체가 보이면
  **File → Open Folder**에서 `/workspaces/<저장소명>/workspace`를 여세요. 터미널에서
  `cd workspace`를 해도 Explorer의 작업 폴더는 바뀌지 않습니다. VS Code에서도 `workspace/`만
  열어 두어야 Run A에서 팀 가이드나 플러그인 원본을 작업 범위에 넣지 않습니다.
* Explorer에 `data/agents.csv`가 보이고 이전 실습 코드가 없으면 [Lab 01](01-run-a.md)로 갑니다.

## 막혔을 때

| 증상 | 조치 |
|---|---|
| Codespace 생성이 막힘 | 조직 정책을 facilitator에게 알립니다. 로컬 실행은 [prerequisites](../facilitator/prep-checklist.md#로컬-실행-대안)를 따릅니다 |
| `hol: command not found` | 새 Terminal을 열고, `workspace`에서 `node ../scripts/hol.mjs doctor`로 실행합니다 |
| Chat에 Agent mode가 없음 | Copilot Chat extension을 최신으로 update하고 창을 reload합니다 |

> [!NOTE]
> **CLI로 진행할 때만**: Terminal에서 `copilot`을 실행하고 로그인 요청이 나오면 `/login`을 따릅니다. VS Code Chat으로 진행하면 이 CLI 로그인은 필요 없습니다.
> `/model`에서 **GPT-6.1 Terra → Medium**을 선택합니다. 이후 각 Lab의 프롬프트를 같은 CLI 입력창에 붙여 넣습니다.
> 명령 옵션으로 선택하려면 `copilot --model gpt-6.1-terra --reasoning-effort medium`을 사용합니다.
