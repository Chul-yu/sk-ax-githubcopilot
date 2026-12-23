---
description: 같은 아이디어를 GitHub Copilot으로 두 가지 방식으로 구현하고, 내 작업과 팀에 맞는 AI 개발 방식을 찾는 실습입니다.
---

# Github-Copilot Lab: Team Harness

[![CI](https://github.com/daeungo1/sk-ax-githubcopilot/actions/workflows/ci.yml/badge.svg)](https://github.com/daeungo1/sk-ax-githubcopilot/actions/workflows/ci.yml)

> **같은 아이디어, 두 가지 빌드. 내 일에 맞는 Copilot 활용법을 찾아보세요.**

이 실습에서는 같은 한 줄 요청과 CSV로 **Agent Control Tower**를 두 번 만듭니다.
Run A에서는 **GPT-6.1 Terra / Medium**에 구현 방식을 맡겨 아이디어를 탐색합니다.
Run B에서는 **Copilot Fusion(Auto) / High**를 사용합니다. **Spec Kit**으로 원하는 결과를 명세와 계획에
정리하고, **Team Plugin**의 공통 규칙·시작 코드·자동 검사를 활용해 구현합니다.

두 앱을 직접 열어 기능과 팀 기준 준수 여부를 확인한 뒤, 실행 시간과 AI 크레딧 사용량을 비교합니다.
아이디어를 빠르게 검증할 때와 원하는 결과를 팀과 맞춰야 할 때,
**Copilot에 어디까지 맡기고 무엇을 미리 정할지** 판단해 보세요.

## [▶ 참가자용 Lab 가이드](https://daeungo1.github.io/github-copilot-lab-guide/)

브라우저에서 타이머, 진행 체크, 명령 복사 기능을 바로 사용할 수 있습니다. 실습에는
Copilot과 Codespaces를 사용할 수 있는 GitHub 계정이 필요합니다. [저장소 내 Markdown 가이드](labs/README.md)도 있습니다.

![같은 요청과 CSV를 사용한 Run A와 Run B. Run A는 구현 방식을 Copilot에 맡기고, Run B는 명세와 팀 기준을 제공한다](docs/images/ab-experiment.svg)

## 실무에 가져갈 것

| 개발 중 마주치는 상황 | 실습에서 해 보는 방법 |
|---|---|
| Copilot이 의도와 다른 방향으로 구현한다 | Spec Kit으로 명세·계획·작업을 나누고, 코드가 생기기 전에 기술 선택과 테스트할 조건을 검토합니다. |
| 리뷰에서 같은 폴더 구조·오류 형식·UI 규칙을 반복해서 설명한다 | Team Plugin으로 기준과 재사용할 시작 코드를 제공하고, 자동으로 판정할 수 있는 항목은 검사에 맡깁니다. |
| 실행은 되는데 무엇을 더 확인할지 모르겠다 | 브라우저에서는 기능을, 테스트에서는 기대 동작을, `hol compare`에서는 팀 규칙 점수를 확인합니다. |
| 모델을 바꿀 만큼 차이가 있는지 판단하기 어렵다 | 동작과 표준을 충족했는지 먼저 보고, 실행 시간과 AI credits까지 비교합니다. |

팀 하네스는 **Copilot이 공통으로 쓰는 시작 코드·규칙·검사**입니다. 모든 결과를 똑같이 만드는 대신,
사람이 제품 요구사항과 설계에 더 집중할 수 있도록 반복 가능한 기준을 분리합니다.

## Codespaces 리허설 실측

2026년 12월 10일, `demo-test` 브랜치의 새 Codespace에서 Copilot CLI로 각 Run을 한 번씩 실행했습니다.
같은 **한 줄 요청**과 원본 CSV를 사용했고, 시간 제한으로 실행을 중단하거나 체크포인트로 대체하지 않았습니다.
당시 Run A는 **High**로 실행했으므로 현재 실습 권장 설정인 **Medium**과 다릅니다.

![Codespace 실측 비교: 개발 표준 준수 A 1/12 B 12/12, AI credits A 16.51 B 8.95, 실행 시간 A 4:16 B 6:49](docs/images/codespace-ab-comparison.svg)

```text
data/agents.csv로 Agent Control Tower 웹앱을 만들어줘. 사내 AI agent 운영 책임자가 아침에 열어서
이번 30일 비용과 문제 있는 agent, 지금 해야 할 일을 한눈에 보는 화면이야.
```

| 기준 | Run A · GPT-6.1 Terra / High | Run B · Copilot Fusion(Auto) / High + 하네스 |
|---|---|---|
| 개발 표준 준수 | 1/12 | **12/12** |
| AI credits | 16.51 | **8.95** |
| Copilot 실행 시간 | 4분 16초 (프롬프트 1회) | 6분 49초 (Spec Kit 4단계 합계) |
| 앱 테스트 | Node.js 4개 통과 | pytest 11개 · Vitest 26개 통과 |
| 실행 | `npm start`, 웹 `3000` | `npm run dev`, 웹 `5173` · API `8000` |
| 화면 | 비용·오류 지표, 확인할 항목 3건, 부서별 비용 막대 | 한 문장 브리핑, 위험·주의·개선, 비용 도면과 근거 링크 |

리허설에서 두 앱은 모두 브라우저에서 동작했습니다. 이 비교에서 Run B는 AI 크레딧을 약 46% 덜 사용했지만
실행 시간은 더 길었습니다. **개발 표준 준수 검사**(터미널 표시: `Team Check`)는 팀 스택, 구조,
테스트 등 12개 항목을 자동 검사해 통과한 항목 수를 보여 줍니다. 화면 완성도나 제품 품질 전체의
점수는 아닙니다. [항목별 채점표](labs/05-verify.md#점수는-어떻게-계산하나요)에서 A와 B의 점수를 확인할 수 있습니다.
설치와 `hol init`, 독립 검증은 위 실행 시간에서 제외했습니다. 모델과 하네스를 함께 바꿨으므로 차이를
어느 하나의 효과로 볼 수는 없습니다. [측정 방법과 한계](docs/model-comparison.md#2-codespaces-실측-terra-vs-fusion)를 참고하세요.

| Run A · Terra/High | Run B · Fusion/High + 하네스 |
|---|---|
| ![Run A 실측 화면: 비용·오류 지표, 확인할 항목, 부서별 비용 막대](docs/images/terra-run-a.png) | ![Run B 실측 화면: Contoso 헤더, 한 문장 브리핑, 위험·주의·개선 카드](docs/images/fusion-run-b.png) |

Run B의 비용 도면(team-design T9, Overview first → zoom → details on demand). 부서를 누르면 그 부서가 가운데로 펼쳐집니다.

![영업 부서를 선택한 Run B 비용 도면과 에이전트 상세 시트](docs/images/fusion-run-b-blueprint.png)

### 팀 패턴을 개선한 Run B 재실행

팀 UI를 개선한 뒤 새 Codespace에서 **Copilot Fusion/High + 하네스**로 Run B를 다시 만들었습니다.
왼쪽 메뉴를 유지하고, 첫 화면은 **운영 개요 → 핵심 지표 4개 → 우선순위 카드**가 한눈에
보이도록 정리했습니다. 비용 도면은 **비용 분석**으로 이동하면 볼 수 있습니다.

![다시 생성한 Run B: 왼쪽 메뉴, 요약, KPI 4개, 우선순위 카드](docs/images/fusion-enterprise-overview.png)

이 별도 실행은 **7분 38초 · 9.15 AI credits · 개발 표준 준수 12/12**였습니다.
위 A/B 표는 최초 비교 결과이며, 재실행 수치는 별도로 기록했습니다.

같은 기능 4개를 확인한 모델 비교 실험은 [모델과 사용량 비교](docs/model-comparison.md#1-model만-바꾸면--copilot-cli-실측)에서 볼 수 있습니다.

## 시작하기

1. Copilot을 사용할 수 있는 GitHub 계정으로 로그인합니다.
2. 진행자가 공유한 Codespace 링크를 열거나 [Lab 00 · 준비](labs/00-setup.md)에서 시작합니다.

* **Copilot Chat:** 코드 생성을 요청하는 프롬프트와 `/speckit-*` 명령을 입력합니다.
* **Terminal:** `hol`, `cd`, `npm` 명령을 입력합니다. `pwd`가 `/workspace`로 끝나면 바로 진행하고,
  저장소 루트라면 `cd workspace`를 한 번만 실행합니다. Lab 01에서 `workspace`로 이동했다면
  Lab 02에서도 같은 터미널을 사용해도 됩니다.
* **Ports:** 실행 중인 앱을 브라우저에서 엽니다. 앱을 다시 열려면
  [Lab 05: 두 앱을 다시 열기](labs/05-verify.md#두-앱을-다시-열기)를 참고하세요.

| Lab | 입력할 곳 | 확인 포인트 |
|---|---|---|
| [00 · 준비](labs/00-setup.md) | Terminal: `pwd`, `hol doctor` | `workspace`에서 원본 CSV를 볼 수 있다 |
| [01 · Run A](labs/01-run-a.md) | Chat: 한 줄 요청 → Terminal: 생성된 앱 실행, `hol park run-a` | 앱이 브라우저에 뜨고 보관 후 `workspace`에는 원본 데이터만 남는다 |
| [02 · Team Plugin 장착](labs/02-team-plugin.md) | Terminal: 플러그인 설치, `hol init` | 팀 프리셋과 시작 코드가 준비되고 새 Chat에서 `/speckit-specify`를 선택할 수 있다 |
| [03 · Specify, Plan, Tasks](labs/03-spec-plan-tasks.md) | Lab 02에서 연 Chat: `/speckit-specify` → `/speckit-plan` → `/speckit-tasks` | `spec.md`, `plan.md`, `tasks.md`를 확인한다 |
| [04 · Implement](labs/04-implement.md) | 같은 Copilot Chat: `/speckit-implement` → Terminal: `npm run dev` | 테스트와 Team Check 결과를 확인하고 Run B 앱을 연다 |
| [05 · 확인과 비교](labs/05-verify.md) | 브라우저: 기능 확인 → Terminal: `hol compare` | 두 앱의 항목과 점수를 비교하고 본 실습을 마친다 |
| [06 · 모델 바꿔 보기 (선택)](labs/06-standard-change.md) | 시간이 남을 때만 모델을 바꿔 Run B 재실행 | 같은 팀 하네스에서 두 Run B의 결과를 비교한다 |

## 절차는 Spec Kit, 표준은 Team Plugin

![Spec Kit에서 Team Check까지의 진행 순서, 단계별 Team Plugin 지원, 안내·강제·조직 3단 통제](docs/images/harness-layers.svg)

| Layer | 담당 | 이 저장소 |
|---|---|---|
| Spec Kit core | 무엇을 만들지: constitution → specify → plan → tasks → implement | `specify init --integration copilot` (v1.4.9) |
| Team Plugin | 어떻게 만들지: stack, 구조, UI, 품질 기준, guardrail | [`plugins/team-web-standards`](plugins/team-web-standards/) |
| Project | domain 요구사항과 코드 | Codespace의 `workspace/` |

### Team Plugin `team-web-standards` 1.0.0

| 유형 | 이름 | 역할 |
|---|---|---|
| Spec Kit preset | `speckit-preset/` | 팀 개발 원칙을 배치하고 계획·작업 명령에 팀 기준을 적용합니다. |
| Skill | `team-starter` | Team Profile과 golden path starter (React + FastAPI, insight engine `app.insights` 포함) |
| Skill | `team-ui` | Contoso UI kit(dashboard widget, control tower 부품: Briefing, ActionList, EventStream, 이벤트 깃발), design token, UI 상태, 접근성 |
| Skill | `team-design` | Enterprise design pattern: control tower 규칙 T1–T8, Datadog식 dashboard 규칙 D1–D8, pattern catalog 10종, Contoso Blueprint 시각 언어, design review checklist |
| Skill | `team-check` | 팀 개발 표준 12개 항목을 검사합니다 (`/team-check`). |
| Agent | `team-reviewer` | 표준과 명세 기준 독립 리뷰 |
| Hook | `preToolUse`, `postToolUse` | 미승인 패키지 설치, 다른 코드 생성기 실행, 팀 소유 파일 편집을 차단하고 코드 수정 직후 기준 위반을 점검합니다. |
| Instructions | starter의 `.github/instructions/*.instructions.md` | backend, frontend 경로별 지속 규칙 |

Team Profile: React 19 + Vite 8 + TypeScript 6 strict, Python 3.12 + FastAPI + SQLAlchemy 2 +
SQLite, Node.js 24 LTS, Web 5173 / API 8000, `{"error": {"code", "message"}}`, Contoso design token
(light/dark), overview-first 화면 골격, CSV 원천 데이터는 `app.ingest.read_csv`로 검증 후 적재,
briefing 문장과 조치 목록은 server가 `app.insights` 규칙으로 계산(LLM 없음, 문장까지 테스트).
자세한 내용은 [plugin README](plugins/team-web-standards/README.md)와 [concepts](docs/concepts.md)를 보세요.

## 우리 팀 버전으로 바꾸기

| 바꿀 곳 | 내용 |
|---|---|
| [`team-profile.json`](plugins/team-web-standards/skills/team-starter/references/team-profile.json), [`.md`](plugins/team-web-standards/skills/team-starter/references/team-profile.md) | stack, 승인 package, port, 팀 소유 파일 |
| [`assets/starter/`](plugins/team-web-standards/skills/team-starter/assets/starter/) | 팀 golden path |
| [`speckit-preset/`](plugins/team-web-standards/speckit-preset/) | 팀 개발 원칙 템플릿과 Spec Kit 명령 |
| [`rules.mjs`](plugins/team-web-standards/skills/team-check/scripts/rules.mjs) | Team Check 판정 기준 |

조직 저장소에서 팀 기준을 바꾸고 플러그인 버전을 올려 배포합니다. 팀원은
`copilot plugin marketplace add <org>/<repo>`로 배포처를 등록한 뒤 플러그인을 설치합니다.

## 저장소 구조

```text
labs/                         참가자 가이드 (00–06)
site/                         HTML 가이드 빌드 (labs/ + docs/ → _site/)
facilitator/                  진행표, 사전 점검, 리허설 기록, 표준 변경 시연, troubleshooting
plugins/team-web-standards/   Team Plugin (marketplace source)
.github/plugin/marketplace.json  marketplace: ghcp-ignite-lab
workspace/                    Copilot이 일하는 폴더 (data/만)
lab/                          Run A, Run B 공통 입력 (data/agents.csv)
reference/agent-control-tower/  완성본 (checkpoint, CI 기준)
scripts/hol.mjs               실습 도우미 (doctor, park, init, check, compare, report, tally, checkpoint)
scripts/generate-lab-data.mjs 실습 CSV 생성기 (seed 고정, 결정적)
scripts/release-standard.mjs  팀 표준 버전 업데이트 (별도 진행자 시연)
docs/                         concepts, 그림
```

## Facilitator

* [진행표 (Run of Show)](facilitator/run-of-show.md)
* [사전 점검표](facilitator/prep-checklist.md) — license, Codespaces prebuild, network, 로컬 대안
* [리허설 기록](facilitator/rehearsal-log.md) — Run A, Run B 실측과 기록 양식
* [표준 변경 시연](facilitator/standard-change-demo.md)
* [Troubleshooting](facilitator/troubleshooting.md)

## 아키텍처 및 기술 스택

* [저장소 아키텍처 및 Agent Control Tower 기술 스택](docs/architecture-and-tech-stack.md)
* [소스 구조 분석](docs/source-structure-analysis.md)

## 검증

| 목적 | 명령 |
|---|---|
| Marketplace, plugin, preset | `python scripts/validate-marketplace.py` |
| Plugin self-tests (hooks, scaffold, Team Check) | `node --test plugins/team-web-standards/tests/plugin.test.mjs` |
| Lab 일관성 (reference = starter) | `node --test scripts/tests/lab.test.mjs` |
| 완성본 12/12 | `node plugins/team-web-standards/skills/team-check/scripts/check.mjs reference/agent-control-tower --strict` |
| Lab guide 사이트 | `cd site && npm install --no-package-lock && npm run build` |

CI는 Ubuntu, Windows, macOS에서 플러그인과 실습 일관성을 검사합니다. 별도 작업에서 시작 코드와
완성본을 빌드하고 테스트하며, Spec Kit v1.4.9에서 팀 프리셋을 포함한 `hol init` 흐름을 검증합니다.

## References

* [GitHub Spec Kit](https://github.com/github/spec-kit) · [Presets](https://github.com/github/spec-kit/blob/main/docs/presets/overview.md) · [Copilot integration](https://github.com/github/spec-kit/blob/main/docs/integrations/copilot.md)
* [About Copilot CLI plugins](https://docs.github.com/en/copilot/concepts/agents/copilot-cli/about-cli-plugins) · [Plugin reference](https://docs.github.com/en/copilot/reference/cli-plugin-reference) · [Hooks reference](https://docs.github.com/en/copilot/reference/hooks-reference)
* [VS Code agent plugins](https://code.visualstudio.com/docs/copilot/customization/agent-plugins)
* [github/awesome-copilot](https://github.com/github/awesome-copilot) — agents, skills, instructions, hooks 작성 형식

## License

[MIT](LICENSE). `.github/plugin/schemas/`의 Agent Plugins schema는 Apache-2.0입니다.
