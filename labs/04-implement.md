---
description: Run B를 구현하고, 팀 개발 표준 검사 결과와 대시보드 화면을 확인합니다.
---

# 04 · Implement

## 진행할 것

### 1. 작업 목록 구현하기

**입력할 곳: Lab 03에서 이어 온 Copilot Chat · `workspace`.** 아래 명령을 붙여 넣으면
Copilot이 방금 만든 작업 목록을 읽고 테스트와 코드를 작성합니다. Terminal에 입력하지 않습니다.

```text
/speckit-implement
```

Copilot이 끝날 때까지 기다립니다. 진행 중에는 `tasks.md`의 체크박스가 바뀌는지 볼 수 있습니다.

![Codespaces에서 /speckit-implement 실행 중인 Chat과 tasks.md의 완료 및 미완료 체크박스가 함께 보이는 화면](../docs/images/codespace-run-b-implement.png)

> [!NOTE]
> **의미:** Copilot이 계획과 팀 UI 부품을 따라 기능을 구현합니다. 완료 메시지뿐 아니라 완료한 작업과 테스트 결과를 함께 보면, PR에 올릴 수 있는 상태인지 판단하기 쉽습니다.

### 2. Team Check 결과 확인하기

구현이 끝나면 Copilot Chat의 완료 메시지에서 **Team Check** 결과를 확인합니다.
Team Check는 스택, 승인 패키지, UI 표준, 테스트 등 팀 개발 표준 **12개 항목**을 검사합니다.
아래 예시처럼 항목별 `[PASS]` 또는 `[FAIL]`과 마지막 줄의 점수를 확인하세요. `12/12`는 예시 점수입니다.

![Codespaces에서 팀 개발 표준 12개 항목과 /speckit-implement 완료 후 Copilot Chat에 표시된 Team Check 12/12 결과](../docs/images/codespace-run-b-team-check.png)

### 3. Run B 대시보드 열기

**입력할 곳: VS Code → Terminal · `workspace`.** 서버가 아직 실행 중이 아니라면 아래 명령을 실행합니다.
터미널이 저장소 루트에서 열렸다면 먼저 `cd workspace`를 입력합니다.

```bash
npm run dev
```

웹 주소 `http://localhost:5173/`이 표시되면 **Ports → 5173 → Open in Browser**로 대시보드를 엽니다.
포트가 목록에 없으면 **Forward a Port**로 `5173`을 추가하고 공개 범위는 **Private**으로 유지합니다.
비용, 조치할 일, 에이전트 목록이 보이는지 확인하세요.
API가 늦게 시작되어 연결 오류가 보이면 **다시 시도**를 누릅니다.

![Run B 개요 예시: 왼쪽 메뉴, 30일 비용 브리핑, 핵심 지표, 조치 카드](../docs/images/fusion-enterprise-overview.png)

## 확인

* `tasks.md`에 미완료 작업이 없습니다.
* 완료 메시지에서 테스트와 Team Check 결과를 확인했습니다.
* Run B 대시보드를 브라우저에서 확인했습니다. 서버를 다시 시작하지 않고 [Lab 05](05-verify.md)에서 두 결과를 비교합니다.

## 지금 일어나는 일

| 순간 | Team Plugin 구성 | 성격 |
|---|---|---|
| 앱 골격, UI kit, 의존성이 이미 있음 (`hol init`이 만들어 둠) | `team-starter` skill의 golden path | 부품 |
| CSV를 검증해 SQLite에 적재 | starter의 `app.ingest.read_csv` | 부품 |
| Insight 문장을 server에서 계산(`limit_insight`, `rate_insight`, `saving_insight`, `headline`, `rank`) | starter의 `app.insights` | 부품 |
| Briefing → 핵심 지표 → 비용 도면 → agent 표 순서, 근거 링크, 상태는 색 + 모양 + 단어 | `team-design`, `team-ui` skill | 안내 |
| 비용 도면: 가운데 전체 → 부서 → agent, 누르면 펼침, 옆 시트에 글 (모눈, 좌표, 치수선, 표제란까지) | UI kit `Blueprint` (team-design T9). Model은 `groupBlueprint`에 데이터만 넘깁니다 | 부품 |
| `npm create vite`, `npm install chart.js`, `pip install pandas` 시도 | `preToolUse` hook이 차단 | 강제 |
| 편집 직후 `any`, raw color, 직접 `fetch` 발견 | `postToolUse` hook이 알림 | 강제 |
| 테스트 → 코드 → 빌드 → 개발 표준 준수 검사 | 팀 preset의 tasks, implement command | 절차 |

## 대기 중 설명 — Plugin 해부 (facilitator)

Facilitator가 [plugin 폴더](../plugins/team-web-standards/)를 순서대로 엽니다.

1. `plugin.json` — Agent Plugins 1.0 manifest 한 장
2. `speckit-preset/` — constitution과 command 네 개. 방금 plan.md에 stack이 들어가고 tasks가 짧았던 이유
3. `skills/team-starter/` — Team Profile과 golden path starter
4. `skills/team-starter/assets/starter/backend/app/insights.py` — 경제적 model이 처음부터 만들 필요 없는 판단 부품.
   model은 숫자만 넘기고, 문장은 builder가 팀 방식으로 만듭니다
5. `skills/team-design/references/control-tower-standard.md` — 한 줄 요청이 AC1~AC6으로 펼쳐진 이유. 팀 임계값(예산 90%·100%, 오류율 2%, 절감 30%)은 여기 있습니다
6. `skills/team-design/references/blueprint-pattern.md`와 UI kit `Blueprint.tsx` — "Overview first, zoom, details on demand". 후보 비교, 구조, 움직임, 접근성까지 팀이 한 번 정해 둔 도면 패턴입니다. prompt 한 줄로는 나오기 어려운 화면을 30명이 똑같이 얻습니다
7. `com.github.copilot/hooks/` — 새는 것을 잡는 script
8. `skills/team-check/` — 판정은 model이 아니라 script

## 막혔을 때

| 증상 | 조치 |
|---|---|
| Copilot이 중간에 멈춤 | `계속 진행해줘`라고 입력합니다 |
| 개발 표준 준수 검사에서 `FAIL`이 나옴 | `/team-check 결과의 FAIL 항목을 고쳐줘`라고 입력합니다 |
| 목표 시간보다 오래 걸림 | 시간만으로 실행을 중단하지 않습니다. 관람 모드로 전환할 때만 구현을 중지한 뒤 `hol checkpoint app`을 실행합니다. 교체 대상의 기존 파일은 `.runs/checkpoint-*`에 보관됩니다. 자체 생성 결과와 구분합니다 |

> [!NOTE]
> **CLI로 진행할 때**: `/speckit-implement`를 입력합니다. Hook은 CLI에서도 같은 script로 실행됩니다.
