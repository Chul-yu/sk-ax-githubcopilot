---
description: Spec Kit과 Team Plugin이 실습에서 어떤 기준을 설정하고 검사하는지 설명합니다.
---

# Concepts — Spec Kit × Team Plugin

## 한 문장

**Spec Kit은 무엇을 만들지를, Team Plugin은 어떻게 만들지를 고정합니다.**
둘을 합치면 팀 스택, 구조, 디자인 시스템, 테스트 기준을 Copilot이 작업할 때 참고하고
검사할 수 있습니다. 목표는 결과를 똑같이 만드는 것이 아니라 팀이 합의한 기준을 반복해서 적용하는 것입니다.

![Spec Kit에서 Team Check까지의 진행 순서, 단계별 Team Plugin 지원, 안내·강제·조직 3단 통제](images/harness-layers.svg)

## 왜 Harness가 필요한가

요즘 model은 요구사항만 받아도 돌아가는 앱을 만듭니다. 문제는 결과가 **사람마다, 실행마다**
다르다는 점입니다. Next.js, Express, Flask, 단일 HTML이 섞이고 port, 폴더 구조, 오류 형식,
디자인이 제각각입니다. 각각은 합리적인 선택이지만 **우리 팀 표준**은 아닙니다. Model은 우리
팀 표준을 알 수 없습니다.

Copilot은 두 Run 모두 기본 도구와 실행 환경을 제공합니다. 이 실습에서 더하는 **팀 하네스**는
그 위에 얹는 팀의 시작 코드·규칙·검사입니다. 작업 전에 방향을 주는 장치(guide)와,
작업 중·후에 차이를 알려 주는 장치(sensor)가 함께 필요합니다. 같은 문제를 반복해서 고친다면
개별 결과만 수정하지 말고 누락된 규칙이나 검사를 팀 하네스에 추가합니다.

## 세 layer

| Layer | Owner | 담당 | 이 lab에서 |
|---|---|---|---|
| Spec Kit core | `github/spec-kit` | 개발 절차: constitution → specify → plan → tasks → implement | `specify init --integration copilot` |
| Team Plugin | 팀 Platform/Architecture 그룹 | 팀 표준: stack, 구조, UI, 품질 기준, guardrail | `team-web-standards` |
| Project | 각 저장소 | domain 요구사항, 수용 기준, 코드 | `workspace/` |

세 layer를 분리하면 Spec Kit update, 팀 표준 release, 프로젝트 변경을 서로 독립적으로
관리할 수 있습니다. Team Plugin은 Spec Kit을 fork하지 않고 공식 확장 지점인 **preset**으로
template만 바꿉니다.

## 3단 통제

### 1단 안내

Model이 읽고 따르기를 기대하는 장치입니다. 대부분의 수렴이 여기서 일어나지만 가끔 샙니다.

| 장치 | 위치 | 역할 |
|---|---|---|
| Spec Kit preset | `speckit-preset/` | constitution 배치, plan/tasks template에 팀 기본값 |
| Skills | `skills/team-starter`, `skills/team-ui`, `skills/team-design` | Team Profile, golden path, UI 규칙, 화면 골격과 design pattern |
| Instructions | starter의 `.github/copilot-instructions.md`, `.github/instructions/*.instructions.md` | 파일 경로별 지속 규칙 (`applyTo`) |
| Agent | `team-reviewer` | 독립 context의 리뷰 |

### 2단 강제

Script가 같은 입력에 같은 판정을 냅니다. 안내가 샌 것을 잡습니다.

| 장치 | 시점 | 동작 |
|---|---|---|
| `preToolUse` hook | tool 실행 전 | 위험 명령, 미승인 package, 다른 generator, 팀 소유 파일 편집 차단 |
| `postToolUse` hook | 파일 편집 후 | `any`, raw color, 직접 `fetch`, `HTTPException`을 agent에게 즉시 알림 |
| 개발 표준 준수 검사 (`Team Check`) | 완료 시, CI | 12개 항목의 통과 수. `--strict`로 CI 통과 여부 판정 |

### 3단 조직 통제

누가 어떤 표준을 쓰는지 조직 차원에서 정합니다. 60분 lab에서는 설명만 합니다.

| 장치 | 내용 |
|---|---|
| Marketplace | 조직 저장소 하나가 승인된 plugin 목록 |
| Plugin version | 표준 변경은 version up → `copilot plugin update` |
| 저장소 기본값 | 프로젝트의 `.github/copilot/settings.json`에 `extraKnownMarketplaces`, `enabledPlugins` |
| Enterprise policy | Copilot policy, managed settings로 plugin과 marketplace 허용 범위 관리 |

프로젝트 저장소에 팀 plugin을 기본으로 켜는 예입니다.

```json
{
  "extraKnownMarketplaces": {
    "ghcp-ignite-lab": { "source": { "source": "github", "repo": "daeungo1/msft-ghcp-ignite-lab" } }
  },
  "enabledPlugins": {
    "team-web-standards@ghcp-ignite-lab": true
  }
}
```

> 필드 형식은 client version에 따라 바뀔 수 있습니다. 적용 전
> [VS Code agent plugins](https://code.visualstudio.com/docs/copilot/customization/agent-plugins)
> 문서를 확인하세요.

## Team Check 12항목

| # | 항목 | 판정 |
|---|---|---|
| 01 | Frontend stack | React, Vite, TypeScript strict, `any`·`innerHTML`·`eval`·secret 없음 |
| 02 | Backend stack | FastAPI, SQLAlchemy, SQLite |
| 03 | Runtime 하한 | Node.js 22+, Python 3.12+, `.nvmrc` |
| 04 | 승인 패키지 | npm, Python 의존성이 승인 목록 안 |
| 05 | Domain 구조 | `backend/app/<domain>/`, `frontend/src/features/<domain>/` |
| 06 | Port와 기동 | 5173, 8000, 루트 `npm run dev` |
| 07 | Error 형식 | `{"error": {"code", "message"}}`, `HTTPException` 직접 사용 없음 |
| 08 | API client | `shared/api/client.ts` 밖에서 `fetch` 없음 |
| 09 | Design token | `tokens.css` = 팀 배포본, raw color 없음 |
| 10 | UI 표준 | AppShell, StatusMessage, 접근성 기본 |
| 11 | 테스트 | 기능 테스트 존재, pytest·Vitest 통과 |
| 12 | Spec 추적성 | spec, plan, tasks, 미완료 task 0, README |

기본 모드는 항목별 통과 1점으로 **통과한 항목 수 / 12**를 보여 줍니다. 앱의 자체 테스트가
통과해도 팀에서 지정한 테스트 도구를 쓰지 않으면 11번의 조건은 충족하지 못합니다.
[실제 A/B 채점표](../labs/05-verify.md#점수는-어떻게-계산하나요)를 확인할 수 있습니다.

## 모델 선택과 하네스의 역할

Run A는 **GPT-6.1 Terra / High**에 요구사항만 주고, Run B는 **Copilot Fusion(Auto) / High**에
Spec Kit과 Team Plugin을 붙입니다. Fusion을 쓸 수 없을 때는 **MAI Code 2**를 대안으로 씁니다.

Model만 바꾼 실측에서는 경제적 model(MAI Code 2)이 같은 기능 4/4를 약 1/10 비용으로 만들었습니다
(정가 기준 1/5). 여기에 harness를 더하면 기능뿐 아니라 **팀 표준까지** 바닥으로 깔립니다.
2026-12-10 Codespaces 실측 1회에서 Team Check는 A 1/12, B 12/12였고, 사용량은 각각
16.51과 8.95 AI credits였습니다. 양쪽 모두 앱이 동작했습니다. 모델과 하네스를 함께 바꿨으며
측정값과 한계는 [model comparison](model-comparison.md#2-codespaces-실측-terra-vs-fusion)에 있습니다.

30명이 같은 Lab을 하면 점수는 한 값이 아니라 **분포**로 나옵니다. Model은 확률적이라 Run B도
모두 12/12는 아닙니다. Harness가 하는 일은 분포를 위로 모으고, 남은 FAIL에 이름과 이유를 붙여
한 번에 고칠 수 있게 하는 것입니다.

Agent와 skill 파일에는 model 이름을 고정하지 않습니다. Model availability는 plan과 조직 policy에
따라 달라지기 때문입니다. Harness가 결정을 미리 해 두면 model이 할 일은 "결정"에서 "정해진 틀
안의 구현"으로 줄어듭니다.
