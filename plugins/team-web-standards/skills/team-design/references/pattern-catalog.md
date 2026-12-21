# Pattern catalog

화면 구조는 아래 pattern에서 고릅니다. 지표를 비교하고 추세를 보는 화면은 P9와 [dashboard 규칙 D1–D8](dashboard-patterns.md)에서, 매일 판단과 조치를 이끄는 운영 화면은 P10과 [control tower 규칙 T1–T8](control-tower-patterns.md)에서 출발합니다. 각 pattern은 **언제 쓰는가, 언제 피하는가,
골격, 접근성, 움직임, 실패 시 모습**을 같은 틀로 정리했습니다. plan.md의 결정표에는
후보 2–3개와 채택 이유, 뺀 이유를 적습니다.

| # | Pattern | 출발한 원형 | 한 줄 |
|---|---|---|---|
| P1 | Overview Band | Dashboard hero, KPI strip | 화면이 무엇이고 지금 상태가 어떤지 먼저 |
| P2 | Split Workspace | Composer + feed, filter + results | 입력과 결과를 한 화면에서 오감 |
| P3 | Card Feed | Editorial list | 최신순 항목을 빠르게 훑음 |
| P4 | Details-on-demand | Disclosure, drawer, dialog | 필요한 사람만 상세를 엶 |
| P5 | Bento Overview | Bento grid | 성격이 다른 지표 여러 개를 한눈에 |
| P6 | Zoomable Hierarchy | Zoomable sunburst, icicle | 가운데에서 바깥으로, 누르면 그 영역이 펼쳐짐 |
| P7 | Scrollytelling | Sticky graphic + steps | 읽는 순서에 맞춰 그림이 옮겨 감 |
| P8 | Metro Map | Harry Beck 노선도 | 단계와 흐름, 갈림길과 환승 |
| P9 | Operational Dashboard | Datadog dashboard (template variables + widget groups) | 같은 조건으로 지표, 추세, 비교, 이상, 조치를 한 화면에 |
| P10 | Control Tower | Datadog Watchdog insights + event overlay, 관제탑 briefing | 무슨 일이, 왜, 지금 무엇을: 글로 된 briefing → 조치 → 근거 widget |

---

## P1 · Overview Band

**쓰는 때**: 모든 업무 화면의 첫 영역. 사용자가 "여기가 어디고 지금 어떤 상태인가"를
2초 안에 알아야 할 때.
**피하는 때**: 단일 입력 dialog처럼 요약할 상태가 없는 화면.

```tsx
<PageHeader
  kicker="01 · TEAM BOARD"
  title="팀 공지"
  summary="팀 구성원이 올린 공지를 최신순으로 봅니다."
  aside={
    <StatGroup label="공지 현황">
      <Stat label="전체 공지" value={total} />
      <Stat label="오늘 등록" value={today} />
      <Stat label="최근 등록" value={latestLabel} />
    </StatGroup>
  }
/>
```

* 지표는 2–4개. 각 지표는 명사 label + 숫자 하나. 설명이 필요하면 `hint`.
* 아직 모르는 값은 `—`로 표시합니다. 0과 "모름"을 구분합니다.
* `ct-blueprint` 모눈과 모서리 표시는 이 영역에만 씁니다.
* 접근성: `StatGroup`은 `<dl aria-label>`이라 화면 낭독기가 "label: 값"으로 읽습니다.

## P2 · Split Workspace

**쓰는 때**: 입력(작성, 필터)과 결과(목록)가 짝을 이루는 화면.
**피하는 때**: 입력이 한 줄 검색뿐인 화면 (PageHeader의 action으로 충분).

```tsx
<SplitLayout aside={<Card title="새 공지"><NoticeForm onSubmit={add} /></Card>}>
  <Card title="공지 목록">{/* P3 */}</Card>
</SplitLayout>
```

* 1024px 이상: aside는 `--ct-aside-width` 고정 폭, sticky. 결과 영역이 나머지를 씁니다.
* 1024px 미만: 한 열. aside가 먼저 옵니다.
* aside 안에서 따로 scroll하지 않습니다. 길어지면 aside를 sticky에서 풀어 줍니다.

## P3 · Card Feed

**쓰는 때**: 최신순 공지, 활동, 요청 목록.
**피하는 때**: 열 비교가 중요한 데이터 (표를 씁니다).

```tsx
<ul className="notice-list" aria-label="공지 목록">
  <li className={isNew ? 'notice-item ct-reveal' : 'notice-item'}>
    <article aria-labelledby={titleId}>
      <p className="ct-meta">No. 03 · <time dateTime={createdAt}>12월 9일 14:02</time></p>
      <h4 id={titleId}>{title}</h4>
      <p>{body}</p>
    </article>
  </li>
</ul>
```

* 항목 골격은 meta → 제목 → 본문. meta는 mono, muted, tabular-nums.
* 본문은 `white-space: pre-wrap`과 `overflow-wrap: anywhere`로 긴 단어와 줄바꿈을 지킵니다.
* 방금 추가한 항목 하나에만 `ct-reveal`. 나머지 목록은 움직이지 않습니다.
* 항목 사이 구분은 간격과 얇은 경계로. 항목마다 그림자를 주지 않습니다.

## P4 · Details-on-demand

**쓰는 때**: 상세 정보가 일부 사용자에게만 필요할 때.
**피하는 때**: 대부분 사용자가 항상 보는 정보 (처음부터 보여 줍니다).

* 같은 자리에서 펼침: `<details><summary>` 또는 `Button aria-expanded aria-controls`.
* 옆에서 열림(drawer)과 dialog는 초점을 안으로 옮기고, 닫으면 연 버튼으로 돌려줍니다.
* 열린 상태는 URL hash(`#notice-12`)로 다시 열 수 있게 합니다. 주소를 열 때마다 바꾸지 않습니다.

## P5 · Bento Overview

**쓰는 때**: 성격이 다른 지표와 영역 4–8개를 한 화면에 요약하는 dashboard.
**피하는 때**: 지표가 3개 이하 (P1으로 충분), 모든 tile이 같은 성격 (P3 또는 표), 추세·기준·조건 전환이 필요한 운영 화면 (P9).

* CSS grid, 가장 중요한 tile 하나를 2×2로. 나머지는 1×1 또는 2×1.
* Tile을 누르면 상세로 확대(container transform)할 수 있지만, View Transitions API가
  있을 때만 움직이고 없으면 바로 바뀝니다. 효과가 내용보다 앞서지 않게 합니다.

## P6 · Zoomable Hierarchy

**쓰는 때**: 가운데 개념 → 영역 2–5개 → 항목으로 이어지는 3단 이하 계층을
"가운데에서 바깥으로" 보여 줄 때. 예: 전략 축과 그 아래 이야기, 조직과 서비스.
**피하는 때**: 4단 이상 깊은 계층 (icicle 또는 tree), 정확한 수치 비교가 목적일 때 (막대).

검토한 후보 예:

| 후보 | 판단 |
|---|---|
| **Zoomable sunburst** | "가운데에서 바깥으로, 누르면 그 영역이 펼쳐짐"과 그대로 맞음 |
| Circle packing | 같은 drill-down이지만 항목이 적으면 원이 듬성함 |
| Radial tree + zoom | 선·점 느낌은 좋지만 휠 확대가 페이지 scroll과 부딪침 |

구현 규칙:

* 각도 몫은 영역마다 같게(또는 항목 수 비례), 첫 영역이 12시 방향에 오게 회전합니다.
* 아래쪽 반의 글자는 뒤집히지 않게 path 방향을 바꿉니다.
* 조각을 누르면 그 조각을 새 뿌리로 다시 펼치고(보간 750ms 이내), 가운데를 누르면 돌아옵니다.
* SVG arc path는 React에서 직접 계산합니다. 승인되지 않은 시각화 library를 추가하지 않습니다.
* 조각은 `role="button"`, `tabindex="0"`, `aria-label`, Enter/Space. 지금 보이지 않는 조각은 `aria-hidden`.
* 고리 위 글자는 `aria-hidden`. 같은 내용을 옆 시트(목록)에 text로 둡니다.
* JS나 시각화가 실패하면 시트의 목록이 그대로 읽힙니다.

## P7 · Scrollytelling

**쓰는 때**: 순서가 있는 설명(가운데 → 영역 1 → 2 → 3)을 읽는 흐름에 맞춰 보여 줄 때.
**피하는 때**: 업무 화면, 반복해서 쓰는 도구 (scroll을 끝까지 내려야 쓸 수 있으면 안 됨).

* 그림은 `position: sticky`, 글은 페이지 흐름 그대로. 글 단계가 화면 위 30% 선을 지나면 그림이 그 단계로.
* `IntersectionObserver`로 단계를 정합니다. scroll 이벤트로 위치를 계속 계산하지 않습니다.
* 페이지 scroll을 가로채거나 시트 안에 따로 scroll 영역을 두지 않습니다.
* 누르기로 바로 그 단계에 갈 수 있게 하고, 사이 단계는 그리지 않습니다.

## P8 · Metro Map

**쓰는 때**: 단계, 갈림길, 공통 구간이 있는 흐름 (온보딩 경로, 배포 단계, 학습 경로).
**피하는 때**: 단계가 3개 이하 일직선 (stepper로 충분).

* 노선은 수평, 수직, 45°만. 역 간격은 같게. 공통 단계는 환승역(테두리 원).
* 노선 하나에 범주 색 하나 (`--ct-color-cat-1`–`4`). 노선 이름을 legend와 노선 끝에 함께 적습니다.
* 좁은 화면에서는 역 이름을 숨기고 번호만, 번호의 뜻은 아래 목록으로 제공합니다.

---

## P9 · Operational Dashboard

**쓰는 때**: 운영자가 매일 보는 화면. 지표 5개 이상을 같은 기간·범위로 비교하고, 추세와 기준 초과,
조치할 항목까지 이어서 봐야 할 때 (사용량·비용·안정성·권한 dashboard).
**피하는 때**: 입력이 중심인 화면(P2), 지표 3개 이하(P1), 이야기 순서가 중요한 설명 화면(P7).
사람이 "그래서 무엇을 해야 하나"를 바로 알아야 하면 P9 위에 P10 briefing을 얹습니다.

```tsx
<AppShell appName="Agent Usage" environment="SAMPLE DATA" width="wide">
  <DashboardCursorProvider>
    <TemplateBar meta={periodLabel}>
      <SegmentedControl label="기간" options={PERIOD_OPTIONS} value={days} onChange={setDays} />
      <SelectField label="부서" options={departmentOptions} value={department} onChange={onDepartment} />
    </TemplateBar>
    <WidgetGroup kicker="01 · OVERVIEW" title="한눈에 보기" summary="...">
      <QueryValue title="총 비용" span={3} value={cost} previous={previousCost} goodDirection="down" format={formatUsd} trend={dailyCost} />
    </WidgetGroup>
    <WidgetGroup kicker="04 · RELIABILITY" title="안정성" summary="...">
      <Widget title="일별 오류율" subtitle="% of requests · 기준 2%" span={6}>
        <Timeseries label="일별 오류율" x={dates} series={[errorRate]} thresholds={[{ value: 0.02, label: '기준 2%', severity: 'alert' }]} format={pct} />
      </Widget>
    </WidgetGroup>
  </DashboardCursorProvider>
</AppShell>
```

* 규칙은 [dashboard-patterns.md](dashboard-patterns.md) D1–D8을 따릅니다.
* Backend는 widget마다 따로 부르지 않고 조건 하나에 응답 하나(`GET /api/<domain>/dashboard?days=&<scope>=`)로 묶어
  모든 widget이 같은 시점의 데이터를 그리게 합니다. 필터 목록은 별도 endpoint로 한 번 받습니다.
* 원천이 CSV 같은 파일이면 시작할 때 `app.ingest.read_csv`로 검증해 SQLite에 적재하고, 집계는 SQL에서 합니다.
* 접근성: widget은 제목으로 이름 붙은 region, 시계열은 keyboard로 날짜 이동, 표는 caption과 `aria-sort`.
* 실패: 전체 실패는 template bar 아래 `StatusMessage` + `다시 시도`, 값 하나가 없으면 그 자리만 `데이터 없음`.

## P10 · Control Tower

**쓰는 때**: 운영 책임자가 매일 아침 여는 화면. 숫자를 읽고 해석하는 일을 사람에게 맡기지 않고,
무슨 일이 있었고 왜 그런지, 지금 무엇을 해야 하는지를 먼저 글로 말한 뒤 근거 widget으로 내려가게 할 때.
변경 이벤트(배포, model 전환, quota, 장애, 권한 변경)가 있어 원인을 말할 수 있을 때 가장 강합니다.
**피하는 때**: 판단할 기준(기준치, 예산, 직전 기간)이 없는 화면, 탐색이 목적인 분석 도구, 지표 3개 이하(P1).

```tsx
<AppShell appName="Agent Control Tower" environment="SAMPLE DATA" width="wide">
  <DashboardCursorProvider>
    <TemplateBar meta={periodLabel}>{/* 기간, 범위 */}</TemplateBar>
    <Briefing headline={data.briefing.headline} meta={scopeLabel} insights={data.briefing.insights} state={state} />
    <WidgetGroup kicker="01 · ACT NOW" title="지금 조치할 일" summary="...">
      <Widget id="widget-actions" title="조치 목록" subtitle="위험 6 · 주의 6" span={8}>
        <ActionList label="지금 조치할 일 (위험한 것부터)" items={data.actions} maxHeight={520} />
      </Widget>
      <Widget id="widget-events" title="변경 이벤트" subtitle="10건 · 최신순" span={4}>
        <EventStream label="기간 안의 변경 이벤트" events={toChangeEvents(data.events)} maxHeight={520} />
      </Widget>
    </WidgetGroup>
    {/* 02 · OVERVIEW 이하는 P9과 같고, 근거 widget에 id, 추세 차트에 events */}
    <Widget id="widget-errors" title="일별 오류율" subtitle="% of requests · 기준 2%" span={6}>
      <Timeseries label="일별 오류율" x={dates} series={[errorRate]} thresholds={limits} events={incidents} format={pct} />
    </Widget>
  </DashboardCursorProvider>
</AppShell>
```

* 규칙은 [control-tower-patterns.md](control-tower-patterns.md) T1–T8과 D1–D8을 함께 따릅니다.
* Insight와 조치 목록은 server가 `app.insights`로 계산합니다(T7). 화면은 받은 문장을 그대로 그립니다.
* plan.md에 insight catalog 표(ID · 조건 · 제목 문장 · 원인 · 조치 · 근거 widget)를 먼저 씁니다.
* 접근성: briefing은 region, insight는 `article`, 수준은 모양 + 단어, 근거 링크는 실제 widget `id`로 이동.
* 실패: 전체 실패는 P9와 같고, 알릴 것이 없으면 `기준을 넘은 지표와 위험한 변화가 없습니다.`

## 공통 실패 처리

| 상황 | 모습 |
|---|---|
| 데이터를 불러오는 중 | 같은 자리 크기의 `Skeleton` |
| 시각화 script 실패 | 같은 내용의 text 목록 |
| 데이터 없음 | `StatusMessage kind="empty"` + 다음 행동 하나 |
| 오류 | `StatusMessage kind="error"` + 복구 방법 |
