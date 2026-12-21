---
name: 'team-web-standards guardrails'
description: '팀 프로젝트에서 미승인 package 설치, 다른 generator 사용, 팀 소유 파일 편집을 차단하고 편집 직후 빠른 표준 검사 결과를 agent에게 돌려줍니다.'
tags: ['governance', 'guardrails', 'team-standard', 'preToolUse', 'postToolUse']
---

# team-web-standards guardrails

Instructions와 skill은 agent가 **따르기를 기대하는 안내**입니다. 이 hook은 agent가
안내를 놓쳐도 **script가 결정적으로** 막거나 알려 주는 통제입니다.

## 동작

| Event | Script | 적용 범위 | 동작 |
|---|---|---|---|
| `preToolUse` | `guard.mjs` | 모든 프로젝트 | `rm -rf /`, force push, `git reset --hard`, `curl \| sh` 차단 |
| `preToolUse` | `guard.mjs` | 팀 프로젝트 | 미승인 npm/Python package 설치, `npm create vite` 같은 generator, 팀 소유 파일 편집 차단 |
| `postToolUse` | `post-edit.mjs` | 팀 프로젝트 | 편집한 파일의 `any`, raw color, 직접 `fetch`, `HTTPException`, 미승인 의존성을 `additionalContext`로 알림 |

팀 프로젝트는 `.team/standard.json`이 있거나 `.specify/memory/constitution.md`에
`team-web-standards`가 들어 있는 저장소입니다. 다른 저장소에서는 팀 규칙을 강제하지 않습니다.

## 설계 원칙

* **Fail open**: stdin이 없거나, JSON이 잘못됐거나, script 오류가 나면 `{}`를 반환해 일반
  승인 흐름으로 넘깁니다. Hook 장애가 개발을 멈추지 않습니다.
* **빠른 실행**: Node.js 내장 module만 사용합니다. 2초 안에 입력이 없으면 종료합니다.
* **Cross-platform**: `bash`와 `powershell` 명령을 모두 제공합니다. 두 shell 모두 node가
  hook 입력(stdin)을 그대로 상속합니다. PowerShell에서 `$input | node ...`로 넘기면
  Windows PowerShell 5.1에서는 입력이 전달되지 않으므로 쓰지 않습니다. 테스트가 bash,
  Windows PowerShell 5.1, PowerShell 7에서 실제 hook 명령을 실행해 확인합니다.
* **같은 규칙, 같은 코드**: 판정 함수는 `team-check` skill의 `rules.mjs`를 공유합니다.
  CI에서 실행하는 Team Check와 결과가 어긋나지 않습니다.

## 차단 메시지 예

```text
[team-web-standards] tailwindcss은(는) team-web-standards 1.0.0 승인 패키지가 아닙니다.
승인 목록(npm): ... 스타일은 var(--ct-*) token과 UI kit, HTTP는 shared/api/client.ts를 사용하세요.
```

## 검증

```bash
node --test plugins/team-web-standards/tests/
```

Hook이 client에서 실제로 실행되는지는 설치 후 팀 프로젝트에서 `npm install tailwindcss`를
요청해 차단 메시지가 나오는지로 확인합니다. 출력이 없다고 통과로 간주하지 않습니다.
