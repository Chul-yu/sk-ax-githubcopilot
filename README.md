# Agent Control Tower

> Contoso **team-web-standards 1.0.0** golden path로 만든 웹앱입니다.

## 실행

```bash
npm run setup     # frontend npm install + backend uv sync
npm run dev       # API :8000 + Web :5173
```

브라우저에서 <http://localhost:5173>을 엽니다.

## 검증

| 목적 | 명령 |
|---|---|
| Backend tests | `npm run test:api` |
| Frontend tests | `npm run test:web` |
| Type check | `npm run typecheck` |
| Build | `npm run build` |
| Team conformance | `/team-check` (12/12) |

## 구조

```text
backend/app/<domain>/     models, schemas, repository, service, routes
backend/tests/            pytest (수용 기준마다 1개 이상)
data/                     원천 데이터 파일(있으면). 수정하지 않고 시작할 때 SQLite에 적재
frontend/src/app/         화면 조립 (AppShell)
frontend/src/features/    기능별 components, model, api, 테스트
frontend/src/shared/      Contoso UI kit, API client, design tokens (팀 소유)
specs/                    Spec Kit 산출물
```

## 기능

<!-- /speckit-implement가 구현한 기능을 여기에 요약합니다. -->
