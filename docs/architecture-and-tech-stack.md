---
title: 아키텍처 및 기술 스택
description: 저장소의 주요 계층과 Agent Control Tower 참조 앱의 아키텍처 및 기술 스택
---

# 아키텍처 및 기술 스택

## 전체 구조

이 저장소는 Agent Control Tower 웹앱뿐 아니라, GitHub Copilot으로 앱을 만들고 팀 표준을 적용해 비교하는 교육용 실습 환경을 포함합니다.

```text
실습 가이드(labs/, site/)
        ↓
실습 자동화(scripts/hol.mjs)
        ↓
Team Plugin + Spec Kit(plugins/team-web-standards/)
        ↓
참가자 작업 공간(workspace/) / 완성본 예제(reference/agent-control-tower/)
```

| 계층 | 경로 | 역할 |
|---|---|---|
| 실습 및 문서 | `labs/`, `docs/`, `facilitator/` | 참가자 단계별 가이드, 설계 개념, 비교 자료, 진행자 자료 |
| 가이드 사이트 | `site/` | Markdown 실습 가이드를 정적 HTML로 빌드 |
| 실습 도구 | `scripts/` | 환경 점검, 작업 공간 초기화, Run A/B 보관 및 비교 |
| 팀 표준 | `plugins/team-web-standards/` | Spec Kit 프리셋, 시작 템플릿, UI·디자인 지침, 검사와 가드레일 |
| 작업 및 참조 앱 | `workspace/`, `reference/agent-control-tower/` | 참가자 작업 공간과 표준을 적용한 풀스택 앱 |

Team Plugin은 Golden Path starter, skills, reviewer agent, pre/post tool-use hooks 및 12개 항목의 Team Check를 제공합니다. Spec Kit 프리셋은 명세·계획·작업·구현 흐름에 팀 원칙을 적용합니다.

## 참조 앱 아키텍처

완성본은 분리된 React 프런트엔드와 FastAPI 백엔드로 구성된 풀스택 웹앱입니다.

```text
data/agents.csv
  → CSV 검증 및 Pydantic 모델 변환
  → 서비스 계층
  → Repository / SQLite
  → FastAPI 응답(JSON)
  → React API client와 화면 상태 관리
  → Agent Control Tower UI
```

백엔드는 `routes → service → repository`로 HTTP, 도메인 규칙, 데이터 접근을 분리합니다. CSV 적재와 검증, SQLAlchemy 모델, Pydantic 스키마, 공통 오류 응답도 별도 모듈로 관리합니다. 주요 API는 `GET /api/health`, `GET /api/agents/overview`입니다.

프런트엔드는 앱 진입점, `features/agents/`의 Agent 기능·API 상태 관리, `shared/`의 API client와 UI 부품으로 나뉩니다. 화면은 운영 브리핑과 KPI, 비용 Blueprint, Agent별 상태·근거를 보여 줍니다. 차트 라이브러리 대신 공용 UI widget을 사용합니다.

브리핑 문장과 인사이트·조치 목록은 서버의 규칙으로 계산하며 LLM을 호출하지 않습니다. 따라서 동일한 데이터에는 결정적인 결과가 나오고, 관련 테스트가 문장과 계산 결과를 검증합니다.

## 기술 스택

| 영역 | 기술 |
|---|---|
| Frontend | React 19, TypeScript 6 strict, Vite 8 |
| UI 테스트 | Vitest, Testing Library, jsdom |
| Backend | Python 3.12+, FastAPI, Pydantic 2, SQLAlchemy 2, Uvicorn |
| Backend 테스트 | pytest, httpx |
| 데이터 저장 | SQLite |
| 런타임 및 실행 | Node.js 22.12+ (24 권장), `uv`; 웹 포트 `5173`, API 포트 `8000` |
| 가이드 사이트 | Node.js, `marked`, 정적 HTML 빌드 |
| CI | GitHub Actions; 플러그인·실습은 Ubuntu, Windows, macOS에서 검사 |

## 실행과 검증

`reference/agent-control-tower/`에서 다음 명령으로 앱을 준비하고 실행합니다.

```bash
npm run setup
npm run dev
```

웹은 `http://localhost:5173`, API는 `http://localhost:8000`에서 제공합니다. 검증 명령은 `npm run test:api`, `npm run test:web`, `npm run typecheck`, `npm run build`이며, 플러그인 검사 도구로 참조 앱의 팀 표준 준수도 확인합니다.

## 주요 위치

| 목적 | 경로 |
|---|---|
| 참조 앱 Backend | `reference/agent-control-tower/backend/app/` |
| 참조 앱 Frontend | `reference/agent-control-tower/frontend/src/` |
| 팀 표준 및 starter | `plugins/team-web-standards/` |
| 실습 명령 | `scripts/hol.mjs` |
| 기존 상세 구조 분석 | `docs/source-structure-analysis.md` |
