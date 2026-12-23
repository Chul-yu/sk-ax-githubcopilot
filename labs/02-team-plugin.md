---
description: Run B에서 Copilot Fusion High와 Team Plugin을 준비합니다.
---

# 02 · Team Plugin 장착

## 진행할 것

### 1. 플러그인과 시작 코드 준비

먼저 [Lab 01에서 Run A를 보관](01-run-a.md#3-run-a-보관)했는지 확인합니다. Run A의 `package.json`이
남아 있으면 팀 starter와 충돌하므로 `hol init`을 실행하기 전에 보관합니다.

**입력할 곳: Terminal · `workspace`.** Lab 01에서 `hol park run-a`를 실행한 터미널이
`workspace`에 있다면 그대로 사용합니다. 새 터미널을 열려면 아래 화면처럼 **Terminal** 탭 오른쪽 위의 **`+`**를 누릅니다.
`pwd`가 저장소 루트를 가리키면 `cd workspace`를 한 번만 입력합니다.
`pwd`가 `/workspace`로 끝나면 이동하지 않고 바로 진행합니다.

![Codespaces Terminal에서 빨간 상자의 더하기 버튼으로 새 터미널을 열고, 저장소 루트에서 cd workspace를 입력하는 예시](../docs/images/codespace-team-plugin-new-terminal.png)

아래 명령을 한 줄씩 실행합니다. 앞 명령이 성공한 뒤 다음 줄로 넘어갑니다.
아래 주소는 실습 저장소와 별도로 운영하는 기존 공개 플러그인 배포처입니다.
진행자가 별도 배포처를 안내한 경우에만 첫 줄의 주소를 바꿉니다.

```bash
copilot plugin marketplace add daeungo1/msft-ghcp-ignite-lab
copilot plugin install team-web-standards@ghcp-ignite-lab
hol init
```

| 하네스 준비 단계 | 명령 | 하는 일 |
|---|---|---|
| ① 플러그인 배포처 등록 | `copilot plugin marketplace add daeungo1/msft-ghcp-ignite-lab` | Copilot CLI에 플러그인을 받을 배포처를 등록합니다. 실습용 Codespace를 여는 명령은 아닙니다. |
| ② 하네스 플러그인 설치 | `copilot plugin install team-web-standards@ghcp-ignite-lab` | 등록한 배포처에서 팀 하네스 패키지를 설치합니다. 이 단계에서는 `workspace`에 앱 코드를 만들지 않습니다. |
| ③ 프로젝트에 하네스 적용 | `hol init` | 팀 Spec Kit Preset을 적용하고, 팀 표준 Starter와 실행에 필요한 의존성을 `workspace`에 준비합니다. |

**설치한 하네스에 들어 있는 것**

| 구성 요소 | 설치 내용 |
|---|---|
| Skills | 개발 절차, 공통 UI, 디자인 기준, 팀 표준 검사 방법 |
| Hooks | 위험 명령을 실행 전에 차단하고 코드 수정 후 기준 위반을 점검하는 스크립트 |
| Agents | 팀 개발 표준에 맞는지 검토하는 리뷰 에이전트 |
| Spec Kit Preset | 팀 개발 원칙과 명세·계획·작업 목록 템플릿 |
| Starter | 팀 표준을 따르는 앱의 기본 코드와 공통 UI |

> [!NOTE]
> **의미:** 팀 기준과 시작 코드를 준비해 두면 매번 프롬프트에 같은 규칙을 적지 않아도 됩니다.

### 2. Run B용 Chat 열기

1. `team starter와 의존성이 준비됐습니다`가 나오면 Chat 패널 오른쪽 위의 **`+`**(빨간 상자)를 눌러 새 Copilot Chat을 엽니다.

   ![VS Code Chat 패널 오른쪽 위에서 새 Chat을 여는 더하기 버튼](../docs/images/codespace-run-b-new-chat.png)

2. 새 Chat 입력창과 그 아래에서 다음 항목을 설정합니다.

   | 설정 | 실습 권장값 |
   |---|---|
   | Chat 모드 | **Agent** |
   | 모델 | **Copilot Fusion(Auto)** |
   | Effort | **High** |
   | Agent Mode | **Autopilot** |
   | Permissions | **Allow all** — 이 실습 전용 Codespace에서만 권장 |

   ![Run B의 Chat 입력창에 Agent, Copilot Fusion, High가 보이고 아래 상태 표시줄에 Autopilot과 Allow all이 표시된 화면](../docs/images/codespace-run-b-chat-settings.png)

Fusion이나 High를 선택할 수 없으면 **MAI Code 2**로 진행하고 실제 모델과 effort를 기록합니다.
이 Chat을 Lab 03–04에서 계속 사용합니다.

## 확인

* Terminal에 `team starter와 의존성이 준비됐습니다`가 보입니다.
* 방금 연 Chat에서 `/speckit-specify`가 보이면 [Lab 03](03-spec-plan-tasks.md)으로 갑니다.

## 참고: 내 팀 하네스를 플러그인으로 묶기

> [!TIP]
> 지금 설치한 **`team-web-standards`가 동작하는 예제**입니다. 아래는 실습 중 추가로 실행할 명령이 아니라, 내 팀에 적용할 때 열어볼 파일입니다.

![반복되는 리뷰 지적을 팀 규칙으로 정해 Instruction, Skill, Hook, Agent로 나누고 테스트와 CI로 확인하는 흐름](../docs/images/team-harness-plugin.svg)

| 구성 | 언제 쓰나요? | 실제 파일 |
|---|---|---|
| **Instruction** | 특정 파일을 다룰 때 적용할 팀 규칙. `applyTo`로 범위를 지정합니다. | [백엔드 `.instructions.md`](../plugins/team-web-standards/skills/team-starter/assets/starter/github/instructions/backend.instructions.md). 시작 코드를 배치하면 프로젝트의 `.github/instructions/`에 놓입니다. |
| **Skill** | 반복하는 작업의 절차와 자료. 예를 들어 새 앱을 만들 때 팀 스택과 시작 코드를 재사용합니다. | [`team-starter/SKILL.md`](../plugins/team-web-standards/skills/team-starter/SKILL.md)와 [`assets/starter/`](../plugins/team-web-standards/skills/team-starter/assets/starter/) |
| **Hook** | 도구 실행 전후에 스크립트를 실행합니다. 예를 들어 미승인 패키지 설치를 막거나 편집 후 규칙 위반을 알려 줍니다. | [`hooks.json`](../plugins/team-web-standards/com.github.copilot/hooks/hooks.json)과 [실행 스크립트](../plugins/team-web-standards/com.github.copilot/hooks/) |
| **Agent** | 구현과 별도로 리뷰를 맡깁니다. 이 예제는 코드를 수정하지 않고 지적 사항과 파일 위치를 보고합니다. | [`team-reviewer.agent.md`](../plugins/team-web-standards/com.github.copilot/agents/team-reviewer.agent.md) |

**한 가지 규칙부터 시작하세요.** API 오류가 PR마다 다르다면 Instruction에 공통 오류 형식을
적고, 시작 코드에 오류 처리기를 두고, 잘못된 요청의 상태 코드와 JSON 형식을 CI 테스트로 확인합니다.
실습 저장소의 [오류 응답 테스트](../reference/agent-control-tower/backend/tests/test_agents.py)가 그 예입니다.
처음부터 네 가지를 모두 만들 필요는 없습니다. 규칙·공통 코드·테스트로 시작하고, 반복 작업이나
독립 리뷰가 필요해지면 Skill·Hook·Agent를 추가합니다.

여러 저장소에서 재사용할 때는 [`plugin.json`](../plugins/team-web-standards/plugin.json)에 이름과 버전을
정의하고, [Marketplace 목록](../.github/plugin/marketplace.json)에 플러그인 경로를 등록해 배포합니다.
내 팀 기준으로 바꿀 파일과 검증 명령은 [플러그인 README](../plugins/team-web-standards/README.md#make-it-yours)를 참고하세요.

작성할 때는 Awesome Copilot의 [Instruction 예제](https://github.com/github/awesome-copilot/blob/main/instructions/a11y.instructions.md) ·
[Skill 작성 가이드](https://github.com/github/awesome-copilot/blob/main/instructions/agent-skills.instructions.md) ·
[Hook 예제](https://github.com/github/awesome-copilot/tree/main/hooks/dependency-license-checker) ·
[Agent 작성 가이드](https://github.com/github/awesome-copilot/blob/main/instructions/agents.instructions.md)를 참고하세요.
실행 형식은 [Copilot 플러그인 공식 레퍼런스](https://docs.github.com/en/copilot/reference/cli-plugin-reference)와
[Hooks 공식 레퍼런스](https://docs.github.com/en/copilot/reference/hooks-reference)를 기준으로 확인하세요.

## 추가 설명

VS Code UI로 설치하려면 **Chat: Open Customizations → Plugins → Browse**에서 Marketplace를 추가합니다.
CLI에서는 `/model`로 선택합니다. Auto에 High를 지정할 수 없는 버전에서는
`copilot --model mai-code-2 --reasoning-effort high`로 Run B 세션을 시작합니다.

### 내 팀 규칙을 넣는 짧은 작성 예시

아래는 실제 플러그인 파일에 어떤 내용을 적는지 보여 주는 발췌 예시입니다. 터미널에 붙여 넣지 않습니다.

| 파일 | 넣을 내용 |
|---|---|
| `backend.instructions.md` | `description`, `applyTo: 'backend/**/*.py'`와 함께 “새 API는 공통 오류 처리기를 사용하고 오류 응답 형식을 테스트한다.”라고 지정합니다. |
| `skills/team-starter/SKILL.md` | `name`, `description`으로 언제 쓸지 명시하고, 본문에서 “팀 프로필을 읽고 `assets/starter/`에서 시작한다.”처럼 작업 순서를 정합니다. |
| `com.github.copilot/hooks/hooks.json` | `version: 1`과 `hooks` 아래 이벤트를 정의합니다. 이 예제는 `preToolUse`에서 `guard.mjs`, `postToolUse`에서 `post-edit.mjs`를 실행합니다. Hook은 Markdown이 아니라 JSON 설정과 스크립트로 구성합니다. |
| `com.github.copilot/agents/team-reviewer.agent.md` | `description`과 필요한 `tools`를 지정하고, “명세와 테스트를 대조해 `파일:줄` 근거를 보고한다. 직접 수정하지 않는다.”처럼 역할을 제한합니다. |

## 막혔을 때

| 증상 | 조치 |
|---|---|
| Marketplace 추가가 막힘 | 조직 정책일 수 있습니다. Terminal 명령으로 설치합니다 |
| Plugin 목록에 안 보임 | `chat.plugins.enabled`가 켜져 있는지 확인하고 **Developer: Reload Window** |
| `/team-check`가 안 보임 | 새 Chat을 엽니다 (`+`) |
| `hol init`이 plugin을 못 찾음 | lab 저장소의 같은 version을 자동으로 씁니다. 그대로 진행합니다 |
| `preset is already installed` 경고 | 재시도 중 나올 수 있습니다. 팀 constitution과 팀 버전 명령 확인이 모두 OK면 계속합니다 |
| preset 경고와 함께 팀 constitution 또는 팀 버전 명령 확인 실패 | `hol doctor`로 Spec Kit 버전을 확인합니다. 오래된 버전이면 안내에 따라 1.4.9를 설치합니다 |
| 기존 `workspace/package.json`이 있다는 안내 | 앱 서버를 `Ctrl+C`로 멈추고 터미널에 표시된 `hol park` 명령을 실행한 뒤 `hol init`을 다시 실행합니다 |
| `Missing script: "setup"` 또는 팀 starter의 `setup` 스크립트가 없다는 안내 | Run A 파일과 Run B 초기화 파일이 섞였을 수 있습니다. 앱 서버를 멈추고 `hol park run-a-recovery`로 따로 보관한 뒤 `hol init`을 다시 실행합니다. 복구본은 순수한 Run A 결과로 비교하지 않습니다 |
| 그 외 `npm run setup` 실패 | 위에 나온 npm 또는 uv 오류를 먼저 해결한 뒤 `hol init`을 다시 실행합니다 |
