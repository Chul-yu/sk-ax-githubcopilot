---
name: team-ui
description: 'Contoso UI kit(layout, form, dashboard widget: TemplateBar, WidgetGroup, QueryValue, Timeseries, TopList, DataTable, control tower: Briefing, InsightCard, ActionList, EventStream), design token, 숫자 형식, UI 상태, 접근성 규칙. USE FOR: frontend/src의 화면, form, 목록, dashboard, 차트, 스타일 작성이나 수정. DO NOT USE FOR: backend 코드, 기술 스택 선택(team-starter), page 골격과 pattern 결정(team-design).'
license: MIT
compatibility: 'Requires a project created from the team-starter golden path.'
metadata:
  author: Contoso Web Platform Team (sample)
  version: 1.0.0
---

# team-ui — Contoso UI kit과 design token

모든 화면이 같은 Design System 품질을 갖도록 하는 부품 규칙입니다. 컴포넌트와 helper는
`frontend/src/shared/ui`에서 import합니다. 화면 골격과 pattern 선택은 `team-design`
skill(control tower는 T1–T8, dashboard는 D1–D8)을 따릅니다. 차트 library를 설치하지 않습니다. 차트는 아래 widget이 SVG로 그립니다.

## Dashboard 화면 구성

```tsx
import {
  AppShell, DashboardCursorProvider, QueryValue, SegmentedControl, SelectField,
  TemplateBar, Timeseries, TopList, Widget, WidgetGroup, formatCompact, formatUsd,
} from '../shared/ui';

<AppShell appName="Agent Usage" environment="SAMPLE DATA" width="wide">
  <DashboardCursorProvider>
    <TemplateBar meta="2026-11-01 – 2026-11-30 · 비교 2026-10-02 – 2026-10-31">
      <SegmentedControl label="기간" options={PERIODS} value={days} onChange={setDays} />
      <SelectField label="부서" options={departments} value={department} onChange={(e) => setDepartment(e.target.value)} />
    </TemplateBar>

    <WidgetGroup kicker="01 · OVERVIEW" title="한눈에 보기" summary="선택한 기간의 핵심 지표와 직전 기간 대비 변화">
      <QueryValue title="총 비용" span={3} value={cost} previous={previousCost} goodDirection="down"
        format={(v) => formatUsd(v)} trend={dailyCost} info="model별 단가로 계산한 비용" />
    </WidgetGroup>

    <WidgetGroup kicker="02 · USAGE" title="사용량" summary="어떤 model이 얼마나 쓰이는가">
      <Widget title="일별 토큰 사용량" subtitle="tokens · model별 누적" span={8} state={state}>
        <Timeseries label="일별 토큰 사용량 (model별)" x={dates} series={byModel} kind="stacked-bars"
          format={(v) => formatCompact(v)} legendValue="sum" />
      </Widget>
    </WidgetGroup>
  </DashboardCursorProvider>
</AppShell>
```

## Control tower 화면 구성

Dashboard 위에 server가 계산한 briefing과 조치 목록을 얹습니다(team-design T1–T8). 문장은 화면에서 만들지 않습니다.

```tsx
import { ActionList, Briefing, EventStream, Timeseries, Widget, WidgetGroup } from '../shared/ui';

<TemplateBar meta={periodLabel}>{/* 기간, 범위 */}</TemplateBar>
<Briefing headline={data.briefing.headline} meta="11/01–11/30 · 전체 부서 · 직전 30일과 비교"
  insights={data.briefing.insights} state={state} />

<WidgetGroup kicker="01 · ACT NOW" title="지금 조치할 일" summary="위험한 것부터, 대상과 이유와 권장 조치를 함께">
  <Widget id="widget-actions" title="조치 목록" subtitle="위험 6 · 주의 6" span={8} state={state}>
    <ActionList label="지금 조치할 일 (위험한 것부터)" items={data.actions} maxHeight={520} />
  </Widget>
  <Widget id="widget-events" title="변경 이벤트" subtitle="10건 · 최신순" span={4} state={state}>
    <EventStream label="기간 안의 변경 이벤트" events={changeEvents} maxHeight={520} />
  </Widget>
</WidgetGroup>

{/* 근거 widget: insight.evidence와 같은 id, 시계열에는 그 차트를 설명하는 이벤트만 */}
<Widget id="widget-errors" title="일별 오류율" subtitle="% of requests · 기준 2%" span={6} state={state}>
  <Timeseries label="일별 오류율" x={dates} series={[errorRate]} thresholds={limits}
    events={[{ date: '2026-11-24', label: '장애 · Copilot Fusion gateway 장애', tone: 'alert' }]} format={pct} />
</Widget>
```

## Workspace 화면 구성

```tsx
<AppShell appName="Access Requests" description="권한 요청을 등록하고 처리 상태를 봅니다.">
  <PageHeader kicker="01 · REQUESTS" title="권한 요청" summary="..." aside={<StatGroup label="요청 현황">...</StatGroup>} />
  <SplitLayout aside={<Card title="새 요청">{/* form */}</Card>}>
    <Card title="요청 목록">{/* list */}</Card>
  </SplitLayout>
</AppShell>
```

* header, footer, 표준 badge, title block은 `AppShell`이 그립니다. 별도 header/footer를 만들지 않습니다.
* Dashboard는 `width="wide"`, 가상·예시 데이터는 `environment="SAMPLE DATA"`.

## Layout과 control

| Component | 사용 규칙 |
|---|---|
| `AppShell` | `appName`(h1), `description`, `environment`(header badge), `width`(`"default"` 1120px / `"wide"` 1600px), `actions`, `navigation`(선택: `{label, href}` 섹션 링크) |
| `PageHeader` | workspace 첫 영역. `kicker`(`01 · AREA`), `title`, `summary`, `actions`, `aside`(지표) |
| `StatGroup`, `Stat` | workspace 지표 2–4개. 모르는 값은 `—` |
| `SplitLayout` | `aside`(입력·필터) + `children`(결과). 1024px 이상 2열, aside sticky |
| `Card` | 영역 구분. 항목마다 쓰지 않음 |
| `TextField`, `TextAreaField`, `SelectField` | 모든 입력. `label` 필수, 오류는 `error`, 안내는 `hint`. `SelectField`는 `options` |
| `SegmentedControl` | 3–5개 중 하나(기간 등). `label`, `options`, `value`, `onChange`. radio group, 화살표 키 |
| `Button` | 모든 클릭 동작. `variant` `primary`/`secondary`/`ghost`. `div onClick` 금지 |

## Dashboard widget

| Component | Props | 규칙 |
|---|---|---|
| `TemplateBar` | `meta`, `children`, `label` | page 위 sticky. 모든 widget이 따르는 조건만 둠 |
| `WidgetGroup` | `kicker`, `title`(h2), `summary`, `children` | 12-column grid. 모든 widget은 group 안에 |
| `Widget` | `title`(h3, 단위 없이), `subtitle`(단위·범위), `info`, `span` 2/3/4/6/8/12, `state` `ready`/`loading`/`empty`/`error`, `message` | 제목으로 이름 붙은 region. 상태마다 Skeleton / `데이터 없음` / 오류 문구 |
| `QueryValue` | `title`, `value`, `format`, `previous`, `goodDirection` `up`/`down`/`neutral`, `thresholds`, `trend`, `span`, `state` | 숫자 + `▲ 12.3% 증가 vs 이전 기간` + sparkline. 기준을 넘으면 `SeverityBadge` |
| `Timeseries` | `label`, `x`(ISO 날짜), `series`(`{id, label, values: (number\|null)[], color?}`), `kind` `line`/`area`/`bars`/`stacked-bars`, `format`, `thresholds`(`{value, label, severity}`), `legendValue` `sum`/`avg`/`last`/`max`, `height` | `null`은 끊김(데이터 없음). 기준 초과 점, crosshair tooltip, ←/→ 키, `데이터 표 보기` |
| `TopList` | `label`, `items`(`{id, label, value, target?, detail?, severity?, color?}`), `format`, `limit` | 큰 순서. `target`은 예산 marker, `severity`는 막대 색 + badge |
| `DataTable` | `caption`, `columns`(`{key, header, render, sortValue?, align?}`), `rows`, `rowKey`, `rowSeverity`, `empty`, `maxHeight` | 기본 순서 유지, 열 머리로 정렬(`aria-sort`), sticky header |
| `SeverityBadge` | `severity` `ok`/`warn`/`alert`/`nodata`, `children` | 모양(●◆▲○) + 단어. 색만으로 상태를 전하지 않음 |
| `DashboardCursorProvider` | `children` | 안의 모든 `Timeseries` crosshair가 같은 날짜로 움직임 |

`Widget`은 `id`도 받습니다. Briefing과 조치 목록의 `근거 보기`가 `#id`로 이동하고, 이동한 widget은 잠깐 강조됩니다.
`Timeseries`의 `events`(`{date, label, tone?: 'alert'|'warn'|'info'}`)는 그날에 깃발을 세우고 tooltip, 범례(`변경 이벤트 N건`),
`데이터 표 보기`에도 적습니다.

## Control tower 부품

| Component | Props | 규칙 |
|---|---|---|
| `Briefing` | `headline`, `overview`(선택: 지표 그룹), `meta`, `insights`, `state`, `message`, `emptyText`, `kicker`, `title` | 요약 → `overview` KPI → 우선순위 카드. KPI를 전달하면 중립 배경과 간결한 카드 레이아웃을 적용합니다. |
| `InsightCard` | `insight`(`{id, severity, title, detail, cause?, action?, evidence?}`), `evidenceLabel` | 제목(숫자) · 설명 · `원인` · `조치` · `근거 보기 →`. `article` |
| `InsightBadge`, `INSIGHT_LABELS` | `severity` `alert`/`warn`/`good`/`info` | ▲ 위험 · ◆ 주의 · ✓ 개선 · ● 참고 |
| `ActionList` | `label`, `items`(`{id, severity: 'alert'\|'warn', title, target, reason, action, evidence?}`), `emptyText`, `maxHeight` | 받은 순서(위험한 것부터) 그대로. 없으면 `정상` + `지금 조치할 일이 없습니다.` |
| `Blueprint`, `groupBlueprint` | `root`(`{id, label, value?, severity?, note?, children?}`), `titleBlock`(`{project, sheet?, period?}`), `levels`(`['부서', 'agent']`), `formatValue`, `label`. `groupBlueprint({id, label}, leaves with group)` | team-design T9. Widget(`id="widget-blueprint"`, span 12) 안에. 가운데 = 전체, 안쪽 고리 = 그룹, 바깥 고리 = 항목 상태(색 + 모양 + 빗금). 누르면 펼침, 시트가 같은 내용을 글로. reduced motion이면 바로 바뀜 |
| `EventStream` | `label`, `events`(`{id, date, typeLabel, title, target?, tone?}`), `emptyText`, `maxHeight` | 최신순. 날짜는 `<time>`, 종류는 tone 색 + 단어 |

* `insights`는 server 응답(`app.insights.InsightRead`)을 그대로 넘깁니다. 순서를 바꾸지 않습니다.
* 근거 id는 feature의 `model.ts`에 상수로 두고 server와 같은 값을 씁니다(`widget-budget` 등).

## 숫자와 기준 helper

| Helper | 결과 |
|---|---|
| `formatCompact(value, digits=1)` | `3.4B`, `995.5M`, `12.3K`, 없으면 `—` |
| `formatInteger(value)` | `1,234` |
| `formatUsd(value, { compact })` | `$8,833`, `$0.34` (100 미만은 센트) |
| `formatPercent(ratio, digits=1)` | `1.5%` (`0.015` 입력) |
| `formatDay(iso)` | `11/24` |
| `changeBetween(current, previous)` | `{ ratio, direction: 'up'\|'down'\|'flat'\|'none', text }` |
| `severityOf(value, { warn, alert, higherIsWorse })` | `ok`/`warn`/`alert`/`nodata`. 기준을 **넘어야** 단계가 오름 |

* Entity(model, 부서)의 색은 한 helper에서 `1`–`8` 번호로 정해 모든 widget에 같은 번호를 넘깁니다.
* 비율은 0–1 값으로 다루고 화면에서만 `%`로 바꿉니다.

## 상태

데이터를 불러오는 화면은 항상 loading, empty, error를 표시합니다.

```tsx
// Page 전체: 실패하면 이유와 다시 시도
if (state.status === 'error') return (
  <>
    <StatusMessage kind="error">{state.message}</StatusMessage>
    <Button variant="secondary" onClick={retry}>다시 시도</Button>
  </>
);
// Widget 하나: 자리는 유지하고 상태만 바꿈
<Widget title="일별 오류율" state={data ? 'ready' : 'loading'}>...</Widget>
```

* API 오류는 `ApiError.message`(서버의 `error.message`)를 그대로 보여 줍니다. 개발 proxy의 502/503/504는
  client가 "서버에 연결할 수 없습니다"로 바꿉니다.
* 조건을 바꿀 때는 이전 값을 유지하고 template bar에 `업데이트 중`을 붙입니다. 화면 전체를 Skeleton으로 되돌리지 않습니다.
* 입력 오류는 해당 field의 `error` prop으로 보여 주고 제출하지 않습니다.

## Design token

* 색, 간격, radius, font는 `var(--ct-*)`만 사용합니다. hex, `rgb()`, `hsl()` 값을 직접 쓰지 않습니다.
* 기능 전용 스타일은 `frontend/src/features/<domain>/<domain>.css`에 token으로 작성합니다.
* `tokens.css`, `components.css`, `standard.ts`는 팀 소유 파일입니다. 수정하지 않습니다.
  새 token이 필요하면 plan의 Open questions에 남기고 plugin 저장소에 요청합니다.

| 용도 | Token |
|---|---|
| 기본 | `--ct-color-brand`, `--ct-color-text`, `--ct-color-text-muted`, `--ct-color-border`, `--ct-color-surface-raised` |
| 상태 | `--ct-color-ok`, `--ct-color-warn`, `--ct-color-alert`, `--ct-color-nodata` (+ `-soft`) |
| 범주 | `--ct-color-cat-1` – `--ct-color-cat-8` |
| 차트 | `--ct-color-chart-grid`, `--ct-color-chart-axis`, `--ct-color-chart-crosshair` |
| 간격·크기 | `--ct-space-1`–`7`, `--ct-widget-gap`, `--ct-radius-xs`/`md`, `--ct-font-size-2xs`–`2xl`, `--ct-font-size-figure` |

## 접근성과 안전

* 날짜는 `<time dateTime="...">`으로 표시합니다.
* 제목 계층: `h1`(AppShell) → `h2`(PageHeader, WidgetGroup) → `h3`(Card, Widget) → `h4`(항목).
* 차트는 같은 내용의 text(범례 요약값, `데이터 표 보기`, 기준 초과 문장)와 함께 둡니다.
* 사용자 입력은 text로만 렌더링합니다. `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `any` 금지.
