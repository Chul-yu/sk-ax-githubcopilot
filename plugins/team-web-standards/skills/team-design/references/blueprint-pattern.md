# T9 · Blueprint 도면 (Overview → Zoom → Details)

## 목표

숫자 표를 위에서 아래로 읽게 하는 대신, 한 장의 **도면** 위에 전체를 놓고 가운데에서 바깥으로 펼쳐 봅니다.
그룹을 누르면 그 그룹이 가운데가 되고, 도면 옆 **시트**가 같은 내용을 글로 보여 줍니다.

## 출발점 — 알려진 패턴

원칙: Shneiderman의 "Overview first, zoom and filter, then details-on-demand".
전체 도면(overview) → 한 그룹으로 확대(zoom) → 그 그룹의 항목과 이유(details).

패턴: zoomable sunburst. 가운데 → 안쪽 고리 → 바깥 고리로 나누고, 조각을 누르면 그 조각을 새 뿌리로 삼아
자식들을 한 바퀴 전체로 다시 펼칩니다(가운데를 누르면 돌아옵니다).

| 후보 | 판단 |
|---|---|
| Zoomable sunburst (직접 그린 SVG arc) | **채택.** "가운데에서 바깥으로, 누르면 펼침"과 그대로 맞고, chart library 없이 UI kit 하나로 끝납니다 |
| Zoomable circle packing | 같은 drill-down이지만 그룹 5~6개 × 항목 3~4개로는 원이 듬성합니다 |
| Treemap | 면적 비교는 좋지만 "가운데 = 전체"의 위계가 보이지 않고 글자가 잘립니다 |
| Pie / donut 여러 개 | D8 anti-pattern. 비교 기준이 흩어집니다 |
| D3 / chart library | 승인 패키지가 아닙니다(hook이 막음). 쓰는 기능은 arc와 보간뿐이라 직접 씁니다 |

## 구조

```text
Widget id="widget-blueprint" (span 12)
└─ .ct-blueprint
   ├─ figure.ct-blueprint__paper   도면 (svg, navy paper)
   │  ├─ 모눈(12px / 60px), 이중 테두리, 가장자리 좌표 A–F · 1–4
   │  ├─ 가운데      00 · 전체: 이름과 합계 (확대 중이면 "↑ 상위로" 버튼)
   │  ├─ 안쪽 고리   그룹 (entity 색 --ct-bp-cat-*), 면적 = 값
   │  ├─ 바깥 고리   항목 (상태 색 --ct-bp-ok/warn/alert + 모양 ▲◆● + 위험은 빗금)
   │  ├─ 눈금        바깥 둘레 5° 눈금, 0 · 25 · 50 · 75%
   │  ├─ 치수선      안쪽 고리 조각마다 비율(%)
   │  ├─ 범례        왼쪽 아래
   │  └─ 표제란      오른쪽 아래: project · sheet · period · 표준 version · 합계 · 현재 view
   └─ aside.ct-blueprint__sheet     시트: 현재 뿌리의 이름 · 합계 · 비율, 자식 목록(상태 · 값 · 비율 막대 · 이유)
```

## 움직임

* 처음 보일 때 고리가 12시 방향에서 돌며 펼쳐집니다(750ms, cubic in-out).
* 그룹을 누르면 각도와 반지름을 750ms 보간해 그 그룹이 가운데로 옵니다.
* 시트의 줄과 도면의 조각은 서로 마우스를 올리면 함께 강조됩니다.
* `prefers-reduced-motion: reduce`면 펼침 · 보간 없이 바로 바뀝니다.

## 접근성 · 실패

* 조각과 가운데는 `role="button"` + `tabIndex` + `aria-label`(이름, 값, 비율, 상태). Enter · Space로 누릅니다.
* 지금 보이지 않는 조각은 `aria-hidden`. 고리 위 글자는 `aria-hidden`: 같은 내용이 시트에 글로 있습니다.
* 상태는 색만으로 표시하지 않습니다: 모양 ▲◆●, 위험은 빗금, 시트는 `SeverityBadge`.
* 좁은 화면(< 560px)에서는 도면을 원 둘레의 정사각형으로 잘라 고리를 크게 보이고, 범례 · 표제란은 숨깁니다. 시트는 아래로 내려갑니다.
* 데이터를 받기 전에는 widget의 loading 상태(`Skeleton`, 보이는 문구)를 씁니다.

## 쓰는 법

```tsx
const drawing = groupBlueprint(
  { id: 'all', label: '전체 비용' },
  agents.map((a) => ({ id: a.id, label: a.name, value: a.costUsd, severity: a.status, note: a.reasons.join(' · '), group: a.department })),
);

<Widget id="widget-blueprint" title="부서 → agent 비용 도면" subtitle="USD · 면적 = 이번 30일 비용 · 바깥 고리 = 상태" span={12} state={state}>
  {data ? (
    <Blueprint root={drawing} levels={['부서', 'agent']} formatValue={(v) => formatUsd(v)}
      titleBlock={{ project: 'Agent Control Tower', sheet: 'CT-01', period: '2026-11-01 – 11/30' }} />
  ) : null}
</Widget>
```
