---
title: 현재 소스 구조 분석
description: 저장소 전체 구조, 실습 하네스, 완성본 앱과 실행 흐름 분석
---

# 현재 소스 구조 분석

> 기준 시각: 2026-12-23

이 저장소는 GitHub Copilot Lab용 교육·실행 환경입니다. 참가자가 같은 요청을
자유 구현(Run A)과 팀 하네스 적용(Run B)으로 각각 만들어 비교하는 구조를
제공합니다.

## 한눈에 보는 구성

```text
GitHub Copilot Lab Repository
├── labs/                     참가자 단계별 실습 가이드
├── site/                     labs/docs를 정적 GitHub Pages로 빌드
├── scripts/                  hol 실습 도우미와 표준 배포 도구
├── plugins/team-web-standards/  Copilot Team Plugin
├── reference/agent-control-tower/ 완성본 React + FastAPI 앱
├── workspace/                실습에서 Copilot이 작업하는 폴더
├── lab/                       Run A/B 공통 입력 데이터
├── facilitator/              진행자 준비, 리허설, 장애 대응 자료
├── docs/                     개념과 실측 비교 자료
└── .github/                  CI, Pages, marketplace 및 스키마
```

현재 추적 파일은 254개이며 주요 구성은 다음과 같습니다.

| 경로 | 추적 파일 수 | 역할 |
|---|---:|---|
| `plugins/` | 91 | Team Plugin, starter, skills, hooks, preset |
| `reference/` | 79 | 완성본 Agent Control Tower |
| `docs/` | 42 | 개념 문서와 이미지 자산 |
| `labs/` | 8 | Lab 00~06 가이드 |
| `.github/` | 8 | CI, Pages, marketplace |
| `scripts/` | 5 | 실습 진입점과 검사 도구 |
| `facilitator/` | 5 | 진행자 문서 |
| `site/` | 4 | 정적 가이드 빌드 |

## 핵심 계층

### 1. 실습 흐름 계층

실습 순서와 참가자 경험은 `labs/`와 `site/`가 담당합니다.

- `labs/00-setup.md`부터 `labs/06-standard-change.md`까지 순서대로 진행합니다.
- `lab/data/agents.csv`는 모든 실습의 원본 입력입니다.
- `workspace/`는 참가자의 작업 폴더이며 원본 데이터 외 생성물은 실습 단계를
  진행하면서 변합니다.
- `.runs/`는 실습 스크립트가 Run A/B 결과를 보관하는 실행 시 생성 폴더입니다.
- `site/build.mjs`는 Markdown을 읽어 `_site/`에 정적 HTML을 생성합니다.

실습 빌드와 검증의 중심 진입점은 `scripts/hol.mjs`입니다.

| 명령 계열 | 역할 |
|---|---|
| `doctor` | Node, npm, Git, uv, Spec Kit, Copilot, workspace 상태 점검 |
| `setup` | workspace 초기화와 원본 데이터 복사 |
| `park` | Run A 산출물을 보관하고 workspace를 원본 상태로 복원 |
| `init` | Spec Kit과 Team Plugin preset, golden path starter 배치 |
| `checkpoint` | 생성된 앱을 Run B 실행 결과로 보관 |
| `compare` | Run A와 Run B의 점수와 규칙 준수 비교 |
| `report`, `tally` | 실행 결과 보고와 집계 |

### 2. 팀 표준 계층

Team Plugin의 중심은 `plugins/team-web-standards/`입니다.

```text
plugins/team-web-standards/
├── plugin.json                 Plugin manifest
├── speckit-preset/             팀 constitution과 Spec Kit 템플릿
├── skills/
│   ├── team-starter/           Team Profile과 React/FastAPI golden path
│   ├── team-ui/                Contoso UI 부품과 디자인 규칙
│   ├── team-design/            Control tower와 dashboard 설계 패턴
│   └── team-check/             12개 항목 점수 검사
├── com.github.copilot/
│   ├── agents/team-reviewer.agent.md
│   └── hooks/                  pre/post Tool Use hook
└── tests/plugin.test.mjs
```

`team-starter`는 다음 역할을 수행합니다.

- `references/team-profile.json`을 정책 데이터로 읽습니다.
- `assets/starter/`를 대상 폴더로 복사해 새 프로젝트를 생성합니다.
- `.gitignore`, `.nvmrc`, `.python-version` 등 dotfile 이름을 복원합니다.
- `--sync`에서는 팀 소유 파일만 플러그인 업데이트 후 동기화합니다.
- 팀 소유 파일은 `.team/standard.json`, UI token/CSS, 표준 정보가 포함됩니다.

`team-check`는 정적 검사와 선택적 테스트 실행으로 12개 표준 항목을 판정합니다.
`--fast`는 pytest와 Vitest를 실행하지 않고 정적 검사만 수행하며, `--strict`는
하나라도 실패하면 비정상 종료합니다.

### 3. 완성본 애플리케이션 계층

참조 앱은 `reference/agent-control-tower/`에 있습니다. 서버와 웹 클라이언트가
분리된 풀스택 구조입니다.

```text
reference/agent-control-tower/
├── backend/
│   ├── app/main.py             FastAPI application factory
│   ├── app/db.py               SQLAlchemy engine/session
│   ├── app/ingest.py           CSV 검증과 로딩
│   ├── app/errors.py           공통 오류 envelope
│   └── app/agents/
│       ├── models.py           AgentUsage ORM
│       ├── schemas.py          CSV/API Pydantic 모델
│       ├── repository.py       SQLite 읽기/쓰기
│       ├── service.py          상태, KPI, briefing 규칙
│       └── routes.py           HTTP 라우터
├── frontend/
│   └── src/
│       ├── app/App.tsx         앱 골격과 화면 네비게이션
│       ├── features/agents/    ControlTower 기능과 API 상태
│       └── shared/             UI kit과 API client
├── data/                       원본 CSV와 설명
├── specs/                      Spec Kit 산출물
└── scripts/dev.mjs             API와 웹을 함께 실행
```

## 요청과 데이터 흐름

앱의 기본 흐름은 다음과 같습니다.

```text
data/agents.csv
  → app.ingest.read_csv
  → Pydantic AgentCsvRow 검증
  → service.load_source_data
  → repository.replace_all
  → SQLite agent_usage

GET /api/agents/overview
  → loaded_session
  → repository.list_agents / totals
  → service.get_overview
  → agent 상태와 insight 계산
  → Pydantic OverviewRead 직렬화
  → JSON camelCase 응답

fetchOverview
  → useOverview 상태 관리
  → ControlTower 화면 렌더링
  → Briefing / KPI / Blueprint / DataTable
```

핵심 규칙은 다음 위치에 분리되어 있습니다.

- 상태와 KPI 임계값: `backend/app/agents/service.py`
- 문장과 insight 생성: `backend/app/insights.py`
- CSV 검증과 중복 검사: `backend/app/ingest.py`,
  `backend/app/agents/service.py`
- DB 읽기/쓰기: `backend/app/agents/repository.py`
- HTTP 번역과 의존성: `backend/app/agents/routes.py`
- 오류 응답: `backend/app/errors.py`
- 프런트엔드 로딩/오류 상태: `frontend/src/features/agents/useOverview.ts`
- 화면 구성: `frontend/src/features/agents/ControlTower.tsx`

## Backend 구조

Backend는 FastAPI application factory 패턴을 사용합니다.
`create_app()`은 SQLite 엔진을 만들고, 테이블을 생성하고, CSV를 최초 로딩하며,
도메인 라우터와 오류 핸들러를 등록합니다.

- 기본 포트: `8000`
- 기본 DB: `backend/data/app.db`
- 환경 변수:
  - `TEAM_APP_DATA`: 원본 CSV 폴더
  - `TEAM_APP_DB`: SQLite 파일 경로
- 주요 API:
  - `GET /api/health`
  - `GET /api/agents/overview`
- 공통 오류 형식:
  `{"error":{"code":"...","message":"..."}}`

CSV 행은 Pydantic의 `AgentCsvRow`로 검증됩니다. 잘못된 파일이나 중복
`agent_id`는 애플리케이션 시작 시 `DataFileError`로 처리되며 일반 예외와 별도로
API 오류 envelope에 전달됩니다.

## Frontend 구조

Frontend는 React 19, Vite 8, TypeScript strict 구성을 사용합니다.

- 진입 화면: `src/app/App.tsx`
- 기능 단위: `src/features/agents/`
- 공통 부품: `src/shared/ui/`
- API 모듈: `src/shared/api/client.ts`
- 기본 포트: `5173`

기능 컴포넌트는 화면 뷰를 담당하고 API 타입과 요청 모듈을 분리합니다.
`useOverview`는 `loading`, `ready`, `error` 상태를 관리하며 에러 시 재시도 액션을
제공합니다.

UI 구성은 다음 순서입니다.

1. 운영 briefing과 핵심 KPI
2. 부서·Agent별 비용 Blueprint
3. 상태와 이유가 표시된 Agent DataTable

차트 라이브러리는 사용하지 않고 팀 공용 UI widget으로 시각화합니다.

## 실행과 검증 체계

완성본 앱의 주요 명령은 루트 `package.json`에 모아져 있습니다.

| 명령 | 내용 |
|---|---|
| `npm run setup` | frontend 설치와 backend `uv sync` |
| `npm run dev` | API와 웹 서버 동시 실행 |
| `npm run test:api` | pytest |
| `npm run test:web` | Vitest |
| `npm run typecheck` | TypeScript typecheck |
| `npm run build` | Vite production build |
| `npm run test` | API와 웹 테스트 순차 실행 |

CI는 `.github/workflows/ci.yml`에서 다음 병렬 검사를 실행합니다.

- Ubuntu, Windows, macOS에서 marketplace/plugin/lab 테스트
- Lab guide 정적 사이트 빌드와 깨진 링크 검사
- starter 프로젝트 생성 후 API 테스트, 웹 테스트, 빌드
- 완성본 프로젝트 테스트와 12/12 Team Check
- Devcontainer 준비 상태와 Lab 00 환경 점검
- Spec Kit v1.4.9와 전체 Lab flow 실행

GitHub Pages 배포는 별도의 `.github/workflows/pages.yml`에서 관리하며
`PUBLISH_LAB_GUIDE == 'true'`일 때만 GitHub Pages에 배포합니다.

## 중요한 설계 특성

- **관심사 분리:** Spec Kit 절차, 팀 표준, 프로젝트 요구사항이 별도 계층입니다.
- **재현 가능한 starter:** 플러그인의 starter 자산을 복사해 동일한 골든 패스를
  제공합니다.
- **결정적 운영 화면:** briefing과 insight는 LLM 호출 없이 server 규칙으로 생성합니다.
- **규칙의 단일 위치:** 팀 검사와 hook은 같은 Team Profile과 rules를 기반으로 합니다.
- **원본 데이터 고정:** CSV는 검증 후 SQLite에 적재하며 원본 파일은 재작성하지 않습니다.
- **다중 플랫폼:** 실습 스크립트와 hook은 Linux, macOS, Windows를 고려합니다.
- **확장 가능한 도메인 구조:** Backend의 도메인은 `app/<domain>/` 단위로 확장할 수 있고
  공통 engine/error는 루트 모듈로 공유합니다.

## 파일 변경 시 고려할 위치

| 변경 목적 | 주로 수정할 파일 |
|---|---|
| 팀 기술 스택 변경 | `team-profile.json`, `team-profile.md` |
| starter 기본 구조 변경 | `skills/team-starter/assets/starter/` |
| Spec 명세 템플릿 변경 | `speckit-preset/templates/` |
| Team Check 기준 변경 | `skills/team-check/scripts/rules.mjs` |
| 위험 명령이나 편집 규칙 변경 | `com.github.copilot/hooks/guard.mjs` |
| 편집 후 빠른 검사 변경 | `com.github.copilot/hooks/post-edit.mjs` |
| Lab 진행 순서 변경 | `labs/*.md`와 `scripts/hol.mjs` |
| Guide 페이지 구성 변경 | `site/build.mjs` |
| 완성본 도메인 규칙 변경 | `backend/app/agents/`와 `backend/app/insights.py` |
| 완성본 화면 변경 | `frontend/src/features/agents/`와 `frontend/src/shared/ui/` |
