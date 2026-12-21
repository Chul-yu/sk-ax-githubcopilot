---
description: 실습 전에 참가자 계정, Codespaces 환경, 네트워크를 점검합니다.
---

# 사전 점검표

행사 1주 전에 고객 담당자와 함께 확인합니다. 하나라도 막히면 대안을 정해 둡니다.

## 계정과 라이선스

| 항목 | 확인 방법 | 막히면 |
|---|---|---|
| GitHub 계정 | 참가자 명단과 계정 매핑 | 행사용 계정 발급 |
| GitHub Copilot license | 참가자가 github.com/settings/copilot 확인 | Copilot Business/Enterprise seat 배정 |
| Copilot policy: Agent mode, Copilot CLI, model 선택 | 조직 Copilot policy | 관리자에게 허용 요청 |
| Fusion model 사용 가능 | Model picker에 Copilot Fusion 표시 | Auto로 통일하고 Run A/B 동일 유지 |
| Agent plugin, 외부 marketplace 허용 | VS Code `chat.plugins.enabled`, enterprise managed settings | Terminal 설치(`copilot plugin install`) 또는 Git URL source 설치 |

## Codespaces

| 항목 | 확인 방법 | 막히면 |
|---|---|---|
| Codespaces 사용 가능 | 저장소 접근 권한이 있는 참가자 계정으로 [Lab 00의 생성 링크](../labs/00-setup.md#1-codespace-열기) 확인 | 로컬 실행 대안 |
| 비용 주체 | 개인 무료 시간 또는 조직 billing | 조직 billing 설정 |
| Prebuild | 저장소 Settings → Codespaces → prebuild 구성 (main, 4-core) | 생성 5–8분 예상, 로그인 구간 연장 |
| 관리 계정에서 prebuild 적용 | 쓰기 권한 없는 계정으로 생성 시간 측정 | 미적용이면 행사 30분 전 미리 생성 안내 |

> [!IMPORTANT]
> 참가자는 행사용 저장소에서 바로 Codespace를 만듭니다. Fork나 template 복제를 거치면
> prebuild가 적용되지 않습니다.

진행자가 터미널에서 검증할 때는 GitHub CLI에 `codespace` 권한을 승인한 뒤
`gh codespace ssh -c <codespace-name>`으로 접속합니다. SSH 기능 추가 전에 만든
Codespace에는 새 설정이 자동으로 적용되지 않으므로, 검증할 브랜치에서 새 Codespace를 만듭니다.
GitHub CLI를 통한 접속에는 SSH 포트를 별도로 공개할 필요가 없습니다.

## 네트워크 allowlist

| Domain | 용도 |
|---|---|
| `github.com`, `api.github.com`, `*.githubusercontent.com` | 저장소, marketplace, Spec Kit |
| `*.githubcopilot.com`, `copilot-proxy.githubusercontent.com` | Copilot |
| `registry.npmjs.org` | npm |
| `pypi.org`, `files.pythonhosted.org` | Python packages |
| `*.github.dev`, `*.app.github.dev` | Codespaces, port forwarding |

## 로컬 실행 대안

Codespaces를 쓸 수 없을 때만 사용합니다. 로그인 구간이 길어지므로 Lab 06을 생략합니다.

필요한 도구: VS Code + Copilot Chat, Node.js 24 (최소 22.12), Python 3.12, uv, Git

```bash
git clone https://github.com/daeungo1/sk-ax-githubcopilot.git
cd sk-ax-githubcopilot
uv tool install specify-cli --from git+https://github.com/github/spec-kit.git@v1.4.9
node scripts/hol.mjs setup
node scripts/hol.mjs doctor
code workspace
```

`hol` 대신 `node <lab>/scripts/hol.mjs`로 실행합니다. VS Code는 반드시 `workspace` 폴더를
열어야 Run A가 가이드와 plugin source를 보지 못합니다.

## 행사 당일 30분 전

- [ ] Facilitator codespace에서 Lab 00–05를 한 번 실행
- [ ] Run A 캡처 모음과 Run B 캡처 모음 준비
- [ ] Lab 02에서 안내할 marketplace에서 `copilot plugin install` 확인
- [ ] 화면 공유용 `hol compare` 결과 준비
- [ ] 참가자에게 저장소 접근 권한을 부여하고 [공개 Lab 가이드](https://daeungo1.github.io/github-copilot-lab-guide/)와
  실습 저장소 또는 Codespace 링크를 채팅에 고정
- [ ] `hol doctor`의 Spec Kit version이 1.4.0 이상인지 확인 (오래된 specify는 팀 preset을 조용히 건너뜀)
