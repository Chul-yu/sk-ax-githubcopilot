---
description: Codespaces 실습 중 작업 폴더, 앱 실행과 Team Check 문제를 해결합니다.
---

# Troubleshooting

| 증상 | 원인 | 조치 |
|---|---|---|
| `hol: command not found` | PATH 미반영 | `node ../scripts/hol.mjs <명령>` 또는 새 terminal |
| Codespace가 `workspace`가 아닌 저장소 root로 열림 | devcontainer 미적용 | **Codespaces: Rebuild Container** 또는 File → Open Folder → `workspace` |
| Run A가 가이드나 plugin을 참고한 흔적 | 저장소 root를 연 상태로 Run A 실행 | `workspace` 폴더를 열고 다시 실행 |
| Copilot이 tool 승인을 계속 물음 | 기본 승인 정책 | 승인 대화상자에서 **Allow (this session)** 선택 |
| Plugin 설치 후 `/team-check`가 안 보임 | 열린 Chat이 이전 상태 | 새 Chat(`+`), 필요하면 **Developer: Reload Window** |
| Marketplace 추가가 실패 | 조직 policy, 네트워크 | `copilot plugin install daeungo1/msft-ghcp-ignite-lab:plugins/team-web-standards` |
| `hol init`이 lab 저장소 copy를 씀 | VS Code 설치 위치를 찾지 못함 | 동작은 같습니다. 진행합니다 |
| `specify init` 실패 | Spec Kit 미설치 | `uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.9` |
| `hol init` 출력에 `Failed to install preset` | 이미 적용된 preset을 다시 설치하거나 Spec Kit 버전이 오래됐을 수 있음 | 팀 constitution과 팀 버전 명령 확인이 모두 OK면 계속합니다. 확인이 실패하면 `hol doctor`로 버전을 확인합니다 |
| `hol init`에서 기존 `package.json` 충돌 또는 `Missing script: "setup"` | Run A 파일을 보관하지 않았거나 이전 초기화 파일이 섞임 | [Lab 02 복구 안내](../labs/02-team-plugin.md#막혔을-때)를 따릅니다. Run A 결과나 복구본을 덮어쓰지 않습니다 |
| (로컬 Windows) `/speckit-*` script가 `exit 9009`로 실패 | Spec Kit PowerShell script가 부르는 `python3`가 Microsoft Store 실행 별칭(stub)으로 연결됨 | **설정 → 앱 → 고급 앱 설정 → 앱 실행 별칭**에서 `python.exe`, `python3.exe` 별칭을 끄고 새 terminal. Codespaces에서는 발생하지 않음 |
| plan.md에 팀 stack이 없음 | preset 없이 init됨 | `hol init` 재실행 후 `/speckit-plan` 재실행 |
| Hook 메시지가 전혀 안 보임 | 차단할 일이 없었을 수 있음 | Lab 05의 Chart.js 요청으로 확인. 그래도 없으면 plugin enabled 여부 확인 |
| `npm`이 루트 `package.json`을 못 찾음 | 앱 폴더가 아닌 저장소 루트에서 실행 | [Lab 05: 두 앱을 다시 열기](../labs/05-verify.md#두-앱을-다시-열기)에서 현재 폴더에 맞는 명령을 선택 |
| 웹 포트가 사용 중 | 앞서 실행한 앱과 포트가 겹침 | 먼저 실행한 앱의 터미널에서 `Ctrl+C`. Run A 포트는 생성된 README를 확인 |
| 화면에 "서버에 연결할 수 없습니다" | API가 Vite보다 늦게 뜸(proxy 502), 또는 API 기동 실패 | 화면의 **다시 시도**. 계속되면 `npm run dev` 출력의 `[api]` 줄 확인, `npm run setup` 재실행 |
| 화면에 "데이터 파일이 없습니다" 또는 CSV 오류 | workspace에 `data/`가 없거나 CSV를 고침 | `data/`를 고치지 않습니다. `hol setup`으로 원본을 다시 받습니다 |
| `hol tally`가 0명으로 나옴 | 붙여 넣은 내용에 `HOL-RESULT` 줄이 없음, 또는 줄이 중간에 잘림 | 줄 앞의 이름이나 시간은 있어도 됩니다. `HOL-RESULT run=A score=n/12` 형태가 줄에 있는지 확인 |
| Team Check 11번 FAIL (의존성 미설치) | `node_modules` 없음 | `npm run setup` |
| Team Check 09번 FAIL | `tokens.css` 수정 또는 plugin update | `node <team-starter>/scripts/scaffold.mjs . --sync` |
| Team Check 12번 FAIL (미완료 task) | implement 중단 | `/speckit-implement` 재실행, 또는 남은 task를 Copilot에게 요청 |
| 목표 시간을 지나도 구현이 진행 중 | 모델 실행 시간이 예상보다 길어짐 | 완료까지 기다립니다. 관람 모드용 `hol checkpoint app` 결과는 실측과 구분합니다 |

## Hook이 실제로 로딩됐는지 확인

Plugin 카드나 목록에 hook이 보이지 않을 수 있습니다. 표시 여부로 판단하지 않고 동작으로 확인합니다.

1. 팀 프로젝트(workspace, `hol init` 이후)에서 Chat에 `Chart.js를 설치해서 일별 토큰 차트를 다시 그려줘`
2. `[team-web-standards] chart.js은(는) ... 승인 패키지가 아닙니다` 메시지와 UI kit `Timeseries` 안내가 나오면 정상
3. 나오지 않으면 plugin enabled 상태, workspace trust, 조직의 hook 정책을 확인합니다.
   메시지가 없다는 이유로 통과라고 보고하지 않습니다.
