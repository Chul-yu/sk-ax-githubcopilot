---
name: team-check
description: 'team-web-standards 12항목 적합도 검사 script 실행. USE FOR: /team-check, 팀 표준 scorecard, /speckit-implement 완료 확인, Run A와 Run B 비교. DO NOT USE FOR: 코드 수정이나 자동 수정.'
license: MIT
compatibility: 'Requires Node.js 22.12+. Runs pytest and Vitest unless --fast is given.'
metadata:
  author: Contoso Web Platform Team (sample)
  version: 1.0.0
---

# team-check — 팀 표준 적합도 12항목

구현이 team-web-standards를 지키는지 **script가 판정**합니다. 모델의 의견이 아니라
같은 입력에 항상 같은 결과를 내는 검사입니다. CI에서도 같은 script를 실행합니다.

## 실행

프로젝트 루트에서 실행하고, 출력 전체를 그대로 사용자에게 보여 줍니다.
경로는 이 SKILL.md가 있는 폴더 기준입니다.

```bash
node <이 skill 폴더>/scripts/check.mjs .
```

| 옵션 | 의미 |
|---|---|
| `--fast` | pytest, Vitest 실행 없이 정적 검사만 |
| `--json` | JSON 출력 |
| `--strict` | 12/12가 아니면 exit code 1 (CI) |

## 12개 항목

| # | 항목 | 판정 |
|---|---|---|
| 01 | Frontend stack | `frontend/package.json`의 React, Vite, TypeScript, tsconfig `strict`, `any`·`innerHTML`·`eval`·secret 없음 |
| 02 | Backend stack | `backend/pyproject.toml`의 FastAPI, SQLAlchemy, SQLite 사용 |
| 03 | Runtime 하한 | `engines.node` 22+, `requires-python` 3.12+, `.nvmrc` |
| 04 | 승인 패키지 | npm, Python 의존성이 모두 승인 목록 안 |
| 05 | Domain 구조 | `backend/app/<domain>/{routes,service,repository,schemas}.py`, `frontend/src/features/<domain>/` |
| 06 | Port와 기동 | Vite 5173, API 8000, 루트 `npm run dev` |
| 07 | Error 형식 | `backend/app/errors.py` envelope, handler 등록, `HTTPException` 직접 사용 없음 |
| 08 | API client | `frontend/src/shared/api/` 밖에서 `fetch(` 없음 |
| 09 | Design token | `tokens.css`가 팀 배포본과 동일, 기능 코드에 raw color 없음 |
| 10 | UI 표준 | `AppShell`, `StatusMessage`, `lang`, `img alt`, `div onClick` 없음 |
| 11 | 테스트 | backend, frontend 기능 테스트가 있고 pytest, Vitest 통과 |
| 12 | Spec 추적성 | `specs/<feature>/`의 spec, plan, tasks, 미완료 task 0, README 실행 방법 |

## 실패했을 때

1. `FAIL` 항목의 detail에 나온 파일을 고칩니다.
2. 테스트 기대값이나 check script를 바꿔서 통과시키지 않습니다.
3. 09가 "팀 배포본과 다름"이면 plugin이 update된 것입니다. 팀 소유 파일은 직접 고치지 않고
   `node <team-starter skill 폴더>/scripts/scaffold.mjs . --sync`로 갱신합니다.
4. 다시 실행해 점수와 실행한 명령을 그대로 보고합니다.
