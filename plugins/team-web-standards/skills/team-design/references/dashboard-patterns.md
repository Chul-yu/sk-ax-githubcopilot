# Dashboard patterns (D1–D8)

운영 dashboard를 만들 때 쓰는 팀 규칙입니다. Datadog의 공개 dashboard 가이드와
metric graph 시리즈에서 검증된 원칙을 Contoso UI kit 부품에 맞춰 옮겼습니다.
규칙마다 **무엇을, 왜, UI kit에서 어떻게**를 적고, 끝에 출처를 남깁니다.

| # | 규칙 | UI kit |
|---|---|---|
| D1 | 12-column grid, 모든 widget은 group 안에, 위에서 아래로 overview → detail | `WidgetGroup`, `Widget span` |
| D2 | 조건(기간, 부서)은 page 위 template bar 하나에서 정하고 모든 widget이 따른다 | `TemplateBar`, `SegmentedControl`, `SelectField` |
| D3 | Widget chrome: 제목은 문장형, 단위는 부제, 설명은 info, 범례 | `Widget title/subtitle/info` |
| D4 | 질문에 맞는 widget 종류를 고른다 | `QueryValue`, `Timeseries`, `TopList`, `DataTable` |
| D5 | 색은 의미가 있을 때만. entity 색 고정, 상태 색은 모양·단어와 함께, 기준선 표시 | `--ct-color-cat-*`, `SeverityBadge`, `thresholds` |
| D6 | 숫자는 사람이 읽는 단위로: K/M/B, 통화, 비율, 날짜 | `formatCompact`, `formatUsd`, `formatPercent`, `formatDay` |
| D7 | Widget마다 loading / no data / error를 따로, "데이터 없음"은 0이 아니다 | `Widget state`, `null` 값 |
| D8 | Anti-pattern을 피한다: spaghetti, pie, 이중 축, 단위 없는 숫자, 떠 있는 widget | review checklist |

---

## D1 · Layout: grid, group, 읽는 순서

**무엇을**: 화면을 12-column grid로 나누고, 모든 widget을 제목이 있는 group에 넣습니다.
group은 위에서 아래로 **overview → 원인 → 상세** 순서입니다. 첫 group은 KPI(Query Value) 줄입니다.

**왜**: 사람은 위에서 아래, 왼쪽에서 오른쪽으로 읽습니다. 요약을 먼저 보고 이상한 곳으로
내려가야 "무엇이 문제인가 → 왜 → 누가"를 짧게 답합니다. group이 없으면 widget이 많아질수록
관계가 사라집니다.

**어떻게**:

```tsx
<WidgetGroup kicker="01 · OVERVIEW" title="한눈에 보기" summary="선택한 기간의 핵심 지표와 직전 기간 대비 변화">
  <QueryValue title="총 비용" span={3} ... />
</WidgetGroup>
<WidgetGroup kicker="02 · USAGE" title="사용량" summary="어떤 model이 얼마나 쓰이는가">
  <Widget title="일별 토큰 사용량" subtitle="tokens · model별 누적" span={8}>...</Widget>
</WidgetGroup>
```

* Span: KPI 2–3, 시계열 **최소 4**(보통 6–8), 표 12. 한 줄의 span 합은 12.
* Group은 3–6개. 한 group에 widget 2–6개.
* `AppShell width="wide"`(1600px)로 dashboard 폭을 씁니다.
* 1279px 이하에서 span이 넓어지고, 639px 이하에서 한 열이 됩니다(`components.css`).

## D2 · Template bar: 전역 조건

**무엇을**: 기간과 범위(부서, 환경, 서비스) 선택은 page 위 `TemplateBar` 한 곳에만 둡니다.
모든 widget이 같은 조건을 따르고, 비교 기간(직전 같은 길이)을 meta에 적습니다.

**왜**: widget마다 다른 조건이 걸리면 숫자끼리 비교할 수 없습니다. Datadog의 template
variable과 global time selector가 이 역할을 합니다.

**어떻게**:

```tsx
<TemplateBar meta={`${period.start} – ${period.end} · 비교 ${period.previousStart} – ${period.previousEnd}`}>
  <SegmentedControl label="기간" options={PERIOD_OPTIONS} value={days} onChange={setDays} />
  <SelectField label="부서" options={departmentOptions} value={department} onChange={...} />
</TemplateBar>
```

* 기간 선택은 3–5개 고정값(7/14/30일)을 `SegmentedControl`로. 범위 선택은 `SelectField`, 첫 항목은 "전체".
* 조건이 바뀌면 이전 값을 유지한 채 다시 불러오고 meta에 `업데이트 중`을 붙입니다(D7).
* 상대 기간의 끝은 "데이터의 마지막 날"입니다. 실제 오늘 날짜로 자르면 빈 기간이 생깁니다.

## D3 · Widget chrome

**무엇을**: 모든 widget은 같은 머리를 가집니다.

| 자리 | 규칙 | 예 |
|---|---|---|
| 제목 | 문장형, 단위와 group 이름을 넣지 않음 | `일별 토큰 사용량` (O) / `TOKENS (M) - USAGE` (X) |
| 부제 | mono, 단위 · 범위 · 집계 | `tokens · model별 누적` |
| Info | 무엇을 뜻하고, 어떻게 읽고, 무엇을 하면 되는지 한두 문장 | `세로선이 기간 예산입니다. 90% 초과는 주의.` |
| 범례 | 시리즈 이름 + 요약값(합계, 평균, 최대) | `MAI Code 2 합계 1.8B` |

**왜**: 제목에 단위를 넣으면 길어지고, 단위를 빼면 숫자를 오해합니다. 단위는 부제로 분리합니다.
범례에 요약값이 있으면 그래프를 읽지 않고도 크기를 비교할 수 있습니다.

## D4 · Widget 선택

| 질문 | Widget | 규칙 |
|---|---|---|
| 지금 값은? 평소보다 나쁜가? | `QueryValue` | 숫자 하나 + 직전 기간 대비 ▲/▼ + 배경 sparkline. 좋은 방향(`goodDirection`)을 정해 색을 맞춤 |
| 시간에 따라 어떻게 변했나 (연속값, 비율) | `Timeseries kind="line"` | 시리즈 5개 이하. 기준선(`thresholds`)과 초과 점 |
| 시간에 따른 양 (합칠 수 있는 값) | `Timeseries kind="stacked-bars"` 또는 `"area"` | **더해서 의미가 있는 값만** 쌓음(토큰, 비용, 요청). 비율은 쌓지 않음 |
| 누가 가장 큰가 | `TopList` | 큰 순서, 10개 이하. 목표나 예산은 `target` marker |
| 무엇을 조치해야 하나 (여러 속성) | `DataTable` | 조치할 행을 맨 위로 정렬, 행 severity, 정렬 가능한 열, 숫자는 오른쪽 정렬 |
| 전체 중 구성 | `TopList`의 비중 문장 또는 stacked bar | pie, donut 대신 |

* 한 widget에는 한 질문. 질문이 둘이면 widget을 나눕니다.
* 시계열의 x축은 모든 widget에서 같은 기간이고, crosshair가 함께 움직입니다(`DashboardCursorProvider`).
* 같은 차트에 단위가 다른 값을 넣지 않습니다(이중 축 금지). 두 widget으로 나란히 둡니다.

## D5 · Color, 상태, 기준선

**Entity 색**: model, 부서처럼 여러 widget에 나오는 entity는 catalog 순서로 `--ct-color-cat-1`–`8`
중 하나를 고정합니다. 같은 model은 모든 차트에서 같은 색입니다(`modelColors()` 같은 helper로 한 곳에서 정함).

**상태 색**: `ok` / `warn` / `alert` / `nodata` token만 씁니다. 상태는 **색 + 모양 + 단어**로 전합니다.

| 상태 | Token | 모양 | 단어 |
|---|---|---|---|
| 정상 | `--ct-color-ok` | ● | 정상 |
| 주의 | `--ct-color-warn` | ◆ | 주의 |
| 위험 | `--ct-color-alert` | ▲ | 위험 |
| 데이터 없음 | `--ct-color-nodata` | ○ | 데이터 없음 |

**기준선**: 정해진 기준(오류율 2%, 예산 100%)은 점선과 label로 그리고, 넘은 점을 표시하고,
widget 아래에 날짜를 문장으로 적습니다(`기준 초과: 11/24, 11/25`). 그래프를 못 보는 사람도 읽습니다.

* 기준은 "넘으면"입니다. 정확히 같은 값은 넘지 않은 것으로 봅니다(`severityOf`).
* 좋은 변화는 `ok`, 나쁜 변화는 `alert` 색. 방향이 중립인 지표(토큰 수)는 색을 쓰지 않습니다.
* 강조 색은 화면의 10% 이하. 모든 widget이 빨가면 아무것도 강조되지 않습니다.

## D6 · 숫자 형식

| 값 | Helper | 예 |
|---|---|---|
| 큰 수 | `formatCompact` | 3.4B, 995.5M, 12.3K |
| 정수 | `formatInteger` | 318 |
| 비용 | `formatUsd` (100 미만은 센트) | $8,833, $0.34 |
| 비율 | `formatPercent(ratio, digits)` | 1.52% |
| 날짜 축 | `formatDay` | 11/24 |
| 변화 | `changeBetween` | 16.2% 증가 |

* 숫자 글꼴은 tabular-nums(`ct-figure`), 표의 숫자 열은 오른쪽 정렬.
* 같은 지표는 모든 widget에서 같은 형식과 자릿수입니다.

## D7 · 상태

| 상태 | 형태 |
|---|---|
| 첫 loading | 각 widget 자리에 `Skeleton`(`<제목> 불러오는 중`). layout이 흔들리지 않음 |
| 조건 변경 중 | 이전 값을 그대로 두고 template bar meta에 `업데이트 중` |
| Widget에 데이터 없음 | `데이터 없음`. **0으로 그리지 않음** (요청 0건인 날의 오류율은 0%가 아니라 모름) |
| 전체에 데이터 없음 | `StatusMessage kind="empty"` + 조건을 바꾸라는 안내 |
| 서버 연결 불가, 데이터 오류 | `StatusMessage kind="error"` + 서버 `error.message` + `다시 시도` |

* 시계열에서 값이 없는 날은 `null`로 넘겨 선을 끊습니다.
* 개발 proxy가 돌려주는 502/503/504는 "서버에 연결할 수 없습니다"로 안내합니다(`shared/api/client.ts`).

## D8 · Anti-patterns

| 하지 않는 것 | 대신 |
|---|---|
| 시리즈 10개 이상의 선 그래프(spaghetti) | 상위 5개 + 나머지, 또는 `TopList` |
| Pie, donut, 3D | 막대, 비중 문장 |
| 비율을 쌓은 그래프 | 선 그래프 |
| 이중 y축 | widget 두 개 |
| 제목에 단위, 부제 없는 숫자 | 부제에 단위 |
| Group 없이 떠 있는 widget | `WidgetGroup` 안에 |
| 숫자만 있고 비교 기준이 없는 KPI | 직전 기간 대비, 기준치 |
| 색만으로 상태 표시 | 색 + 모양 + 단어 (`SeverityBadge`) |
| 0과 "데이터 없음"을 같은 모양으로 | `null`, `데이터 없음` |
| 차트 library 추가 | UI kit widget(SVG). 꼭 필요하면 plan의 Open Questions |

## 출처

* Datadog, *Dashboards guidelines* (Integrations): <https://datadoghq.dev/integrations-core/guidelines/dashboards/>
* Datadog, *Effective dashboards*: <https://github.com/DataDog/effective-dashboards/blob/main/guidelines.md>
* Datadog Docs, widgets: [Timeseries](https://docs.datadoghq.com/dashboards/widgets/timeseries/), [Query Value](https://docs.datadoghq.com/dashboards/widgets/query_value/), [Top List](https://docs.datadoghq.com/dashboards/widgets/top_list/), [Table](https://docs.datadoghq.com/dashboards/widgets/table/), [Change](https://docs.datadoghq.com/dashboards/widgets/change/)
* Datadog Docs, [Template variables](https://docs.datadoghq.com/dashboards/template_variables/), [Widget colors](https://docs.datadoghq.com/dashboards/guide/widget_colors/), [Metric units](https://docs.datadoghq.com/metrics/units/)
* Datadog Blog, metric graphs 101: [Timeseries](https://www.datadoghq.com/blog/timeseries-metric-graphs-101/), [Summary graphs](https://www.datadoghq.com/blog/summary-graphs-metric-graphs-101/), [Anti-patterns](https://www.datadoghq.com/blog/anti-patterns-metric-graphs-101/)
* Datadog Blog, [Executive dashboards](https://www.datadoghq.com/blog/datadog-executive-dashboards/), [Monitoring 101: collecting data](https://www.datadoghq.com/blog/monitoring-101-collecting-data/)

Synced crosshair와 "이전 값 유지 후 업데이트"는 Datadog 문서에서 규칙으로 확인하지 못했고, 팀이 정한 선택입니다.
