---
description: 'Contoso React frontend 규칙: AppShell, UI kit, design token, API client, Vitest'
applyTo: 'frontend/src/**/*.ts, frontend/src/**/*.tsx, frontend/src/**/*.css'
---

# Frontend 규칙

## 화면

* 화면은 `src/app/App.tsx`에서 `AppShell`로 감싸고 `src/shared/ui`의 UI kit만 사용합니다.
* 입력은 `TextField`, `TextAreaField`, `SelectField`, 동작은 `Button`을 사용합니다.
* 데이터를 불러오는 화면은 `StatusMessage`로 loading, empty, error 상태를 표시합니다.
* 지표 화면(dashboard)은 `AppShell width="wide"` → `TemplateBar` → `WidgetGroup` × N → `Widget`/`QueryValue`로
  구성합니다. 차트는 `Timeseries`, `TopList`, `DataTable`만 씁니다(차트 library 금지).
* 운영 화면(control tower)은 `TemplateBar` 바로 아래 `Briefing`, 그다음 `ActionList` + `EventStream` group을 둡니다.
  insight와 조치는 server 응답을 순서 그대로 넘기고, 근거 widget에는 같은 `id`를, 추세 차트에는 `Timeseries events`를 줍니다.
* 숫자는 `formatCompact`, `formatUsd`, `formatPercent`, `formatDay`로 표시하고, 값이 없으면 0이 아니라 `null`을 넘깁니다.
* 색, 간격, radius, font는 `var(--ct-*)` token만 씁니다. hex, `rgb()` 값을 직접 쓰지 않습니다.

## 데이터

* 기능은 `src/features/<domain>/`에 `api.ts`, `model.ts`, 화면 컴포넌트, 테스트를 둡니다.
* backend 호출은 `src/shared/api/client.ts`의 `apiGet`, `apiPost`만 사용합니다. `fetch`를 직접 호출하지 않습니다.
* 서버 오류는 `ApiError.message`를 그대로 보여 줍니다.

## TypeScript

* `any`를 쓰지 않습니다. 외부 데이터는 `unknown`으로 받아 좁힙니다.
* `dangerouslySetInnerHTML`, `innerHTML`, `eval`을 쓰지 않습니다.

## 테스트

* 수용 기준마다 `src/features/<domain>/<domain>.test.tsx`에 사용자 관점 테스트를 씁니다.
* API는 `vi.stubGlobal('fetch', ...)`로 대체하고 화면의 text, role, label로 검증합니다.
