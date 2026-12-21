# Control tower 규칙 T1–T8

Dashboard(D1–D8)는 숫자를 잘 보여 줍니다. 하지만 숫자를 읽고 "그래서 무엇을 해야 하나"를 판단하는 일은
여전히 사람 몫입니다. Control tower는 그 판단을 화면 맨 위에 **글로** 먼저 내놓고, 근거 숫자로 내려가게 합니다.

```text
판단 (briefing)  →  행동 (지금 조치할 일 + 변경 이벤트)  →  근거 (overview, 추세, 비교, 이상, 권한)
```

출처와 원형: Datadog Watchdog insights(이상과 원인 후보를 문장으로), Datadog event overlay(변경 이벤트를
시계열 위에), SRE incident briefing(상황 · 원인 · 조치), 관제탑의 "지금 처리할 것부터" 원칙.
UI kit 부품은 [team-ui](../../team-ui/SKILL.md)의 `Briefing`, `InsightCard`, `ActionList`, `EventStream`,
`Timeseries events`, `Widget id`이고, server 계산은 starter의 `backend/app/insights.py`입니다.

| 규칙 | 한 줄 |
|---|---|
| [T1](#t1--briefing-first) | Briefing이 맨 위: headline 한 문장 + insight 3~5개 |
| [T2](#t2--insight-anatomy) | Insight = 무엇이 얼마나 + 비교 기준 + 원인 + 조치 + 근거 |
| [T3](#t3--수준과-순위) | 위험 ▲ → 주의 ◆ → 개선 ✓ → 참고 ●, 최대 5개, 개선 1자리 |
| [T4](#t4--근거-링크) | 모든 insight와 조치는 실제 widget `id`로 이동한다 |
| [T5](#t5--지금-조치할-일) | 조치 목록: 대상 · 이유(숫자) · 권장 조치, 위험한 것부터 |
| [T6](#t6--변경-이벤트) | 변경 이벤트는 목록과 시계열 깃발로, 원인 문장에 날짜와 함께 |
| [T7](#t7--server가-계산한다) | Insight는 server가 규칙으로 계산하고 테스트한다 (LLM 없음) |
| [T8](#t8--문장과-숫자) | 문장 형식: 숫자 + 단위 + 비교, 형용사 대신 숫자 |

---

## T1 · Briefing first

```text
AppShell width="wide"
└─ TemplateBar          기간 · 범위 · meta                         (D2)
└─ Briefing             00 · BRIEFING  headline · 수준별 개수 · InsightCard 3~5개
└─ WidgetGroup 01       ACT NOW  ActionList (span 8) + EventStream (span 4)
└─ WidgetGroup 02…      OVERVIEW → 추세 → 비교 → 이상 → 권한 (P9, D1–D8)
```

* **Headline** 한 문장이 기간 전체를 말합니다: 범위 · 기간 · 핵심 숫자와 변화 · 조치할 일 수 · 가장 먼저 볼 것.
  예: `11/01–11/30 비용 $9,064, 직전 30일 대비 19.5% 증가. 조치할 일은 위험 6건, 주의 6건입니다. 가장 먼저 볼 것: 영업 비용이 기간 예산의 116.3%.`
* Headline과 첫 줄 insight는 화면을 열자마자 스크롤 없이 보여야 합니다(1440px 폭 첫 화면).
* 카드 배치: 4개나 5개면 앞의 2개가 반 줄씩(2 + 2, 2 + 3). `Briefing`이 개수에 맞춰 배치합니다.
* Briefing도 조건(기간, 범위)을 따릅니다. 부서를 고르면 headline이 `영업 · …`으로 시작합니다.

## T2 · Insight anatomy

| 칸 | 내용 | 좋은 예 | 나쁜 예 |
|---|---|---|---|
| 제목 | 무엇이 + 숫자 | `영업 비용이 기간 예산의 116.3%` | `영업 비용 주의` |
| 설명 | 비교 기준(직전 기간, 기준치, 예산)과 차이 | `30일 예산 $2,050를 $333 넘었습니다(사용 $2,383). 직전 30일 대비 61.8% 증가했습니다.` | `비용이 많이 늘었습니다.` |
| 원인 | 기여 1위(부서 · agent · model)와 비중, 그 무렵 변경 이벤트 | `견적서 초안 작성기 비용 159.1% 증가(증가분의 77%) · 11/09 견적 자동화 batch 배포` | `사용량 증가로 보입니다.` |
| 조치 | 대상 + 동사, 실행할 수 있는 한 가지 | `견적서 초안 작성기 작업을 economy model(MAI Code 2)로 옮기거나 agent별 월 한도를 정합니다.` | `비용 관리를 강화하세요.` |
| 근거 | 숫자를 보여 주는 widget `id` | `widget-budget` | (없음) |

* 원인은 데이터로 확인한 것만 씁니다. 그 항목의 변경 기록으로 확인하지 못하면 원인 칸을 비웁니다(None).
  "아마", "~로 보입니다"를 쓰지 않습니다.
* KPI를 문장으로 다시 읽어 주는 insight(`총 비용은 $9,064입니다`)는 insight가 아닙니다. 기준을 넘었거나,
  크게 바뀌었거나, 잘 된 것만 씁니다.

## T3 · 수준과 순위

| 수준 | 모양 · 단어 | 조건 예 |
|---|---|---|
| `alert` | ▲ 위험 | 예산 100% 초과, 기준치 초과일, 회수 뒤 사용, 승인 안 된 admin |
| `warn` | ◆ 주의 | 예산 90% 초과, 90일 넘게 미검토 |
| `good` | ✓ 개선 | 기준 초과가 멈춤, model 전환으로 비용 30% 이상 감소 |
| `info` | ● 참고 | 판단은 필요 없지만 알아 둘 변화 |

* 순서: 수준 → 같은 수준에서는 `impact`(기준선 대비 배수, 예: 예산의 1.42배)가 큰 순서. `app.insights.rank(items, limit=5)`.
* 최대 5개. 개선이 있으면 하나는 넣습니다. 위험만 나열한 화면은 "무엇이 잘 되고 있나"를 놓칩니다.

### Insight 후보와 builder

Briefing은 아래 후보를 행(agent, 부서, model)마다 **모두** 계산한 뒤 `rank`가 고르게 둡니다. 한 종류라도 빼면
그 종류의 위험이나 좋은 소식은 briefing에 오르지 못합니다. 종류마다 `app.insights`에 builder가 있고, 해당이
없으면 None을 돌려줍니다. Domain 코드는 숫자와 변경 내용만 넘기고, 문장은 직접 만들지 않습니다.

| 종류 | 조건 | 수준 | 원인 칸 | Builder (`app.insights`) | 제목 문장 |
|---|---|---|---|---|---|
| 한도 | 예산·quota 대비 90% 초과, 100% 초과 | ◆ / ▲ | 그 항목의 배포·model 전환 | `limit_insight` | `견적서 초안 작성기 비용이 예산의 142.0%` |
| 기준 초과 비율 | 오류율·throttling이 기준을 넘음 | ▲ | 그 무렵 장애·quota 변경 | `rate_insight` | `고객 응대 봇 오류율 3.4%` |
| 개선 | 항목 **단위**로 비용이 30% 이상 줄어듦 | ✓ | 그 변경 이벤트 | `saving_insight` | `코드 마이그레이션 agent 비용 42.8% 감소` |

Headline은 `headline(days, total, previous, insights)`가 만듭니다:
`최근 30일 비용 $6,941, 직전 30일보다 12.8% 증가. 지금 조치할 일 3건, 가장 급한 일: 고객 응대 봇 오류율 3.4%.`
원인은 `event_text(날짜, 변경 내용)`(`11/09 견적 자동화 batch 배포`)으로 씁니다.
표의 상태는 같은 기준으로 `level(값, warn=, alert=)`과 `worst(...)`가 정해, briefing과 표가 다른 말을 하지 않습니다.

* 개선은 합계가 아니라 **항목 단위**로 찾습니다. 전체 비용이 늘어난 기간에도 model을 바꾼 agent 하나는 크게 줄었을 수 있습니다.
* 화면이 온통 빨갛지 않게: insight 카드는 왼쪽 4px 선과 badge에만 수준 색을 씁니다.

## T4 · 근거 링크

* 근거 widget에 `id`를 줍니다: `<Widget id="widget-budget" …>`. id는 server(insight `evidence`)와 화면이 같은 상수를 씁니다.
* `InsightCard`와 `ActionList`의 `근거 보기 →`는 `#<id>`로 이동하고, `:target`인 widget은 잠깐 강조됩니다
  (`components.css`: brand 테두리 + 두 번 깜박임, reduced motion에서는 테두리만).
* 테스트: 모든 근거 링크의 `href`가 화면에 있는 요소를 가리키는지 확인합니다.

## T5 · 지금 조치할 일

* 조치가 필요한 것만 넣습니다: 예산 주의 이상 부서, 기준 초과 **구간**(연속된 날은 한 항목), 위험·주의 권한.
* 각 항목: 수준 badge · 제목(숫자) · 대상(부서 · 담당자) · 이유(숫자와 기준) · `권장 조치` · 근거 링크.
* 순서는 T3와 같고 개수 제한은 없습니다. 길면 `maxHeight`로 widget 안에서 scroll합니다.
* 이 화면은 조치를 **실행하지 않습니다**(권한 회수, quota 변경). 담당자에게 넘길 목록입니다. info에 그렇게 적습니다.
* 할 일이 없으면 `ActionList`가 `정상` badge와 `지금 조치할 일이 없습니다.`를 보여 줍니다.

## T6 · 변경 이벤트

* 원천: 배포, model 전환, quota 변경, 장애, 권한 회수·요청, 정책 같은 이벤트 표(예: `events.csv`).
* `EventStream`: 기간 안의 이벤트를 최신순으로, 날짜 · 종류 · 제목 · 대상. 범위를 고르면 그 범위와 전사 이벤트만.
* 시계열 깃발: 차트마다 **설명하는 이벤트만** 그립니다. 토큰 추세에는 배포·model 전환·정책, 오류율에는 장애,
  throttling에는 quota. `Timeseries events`는 tooltip과 `데이터 표 보기`에도 이벤트를 적습니다.
* 원인 문장의 이벤트는 날짜를 붙입니다(`11/09 견적 자동화 batch 배포`). 원인은 기간보다 앞설 수 있으므로
  직전 기간 시작부터 찾습니다.

## T7 · Server가 계산한다

* Briefing, 조치 목록, 이벤트는 dashboard 응답에 함께 옵니다. 화면은 문장을 만들지 않습니다.
* 규칙(조건 → 문장)으로 계산합니다. LLM을 부르지 않으므로 같은 데이터면 같은 문장이고, 테스트로 고정할 수 있습니다.
* 숫자는 widget과 같은 query에서 나옵니다. briefing과 차트가 서로 다른 숫자를 말하면 안 됩니다.
* `app.insights`(starter, 팀 소유)를 씁니다:

| 함수 | 하는 일 |
|---|---|
| `change(current, previous)` | 변화량과 비율 (직전 0이면 비율 없음) |
| `ratio_of(part, whole)` | 비율, 분모가 0이면 None (데이터 없음 ≠ 0) |
| `level(value, warn=, alert=)`, `worst(*levels)` | 표와 badge의 상태 (`alert`, `warn`, `ok`) |
| `limit_insight`, `rate_insight`, `saving_insight` | 종류별 insight를 팀 문장으로 (T3) |
| `rank(items, limit=5)` | 수준 → impact 순서 |
| `headline(days, total, previous, insights)` | T1 headline 한 문장 |
| `pct`, `change_words`, `usd`, `day`, `event_text`, `josa` | 문장 형식 (T8) |

* Plan에는 insight 표를 먼저 씁니다: `AC | 조건 | builder | 근거 widget`.
* 테스트: 손으로 계산할 수 있는 fixture로 headline과 insight 문장을 **정확히** 비교하고, 개선 insight가 들어가는 경우도 하나 둡니다.

## T8 · 문장과 숫자

* 평서문 `~합니다`. 조치는 대상과 동사로 끝냅니다(`…로 옮기거나 … 정합니다.`).
* 형용사 대신 숫자: `급증`, `심각`, `대폭` 대신 `61.8% 증가`, `기준 2%의 1.7배`.
* 변화는 `change_words`: `19.5% 증가`, `42.7% 감소`, `변화 없음`, `비교 기준 없음`.
* 돈은 `usd`(`$2,383`, 100 미만은 `$70.00`), 큰 수는 UI kit의 `formatCompact`(`233.2K`), 날짜는 `11/24`.
* 조사는 `josa`로 받침에 맞춥니다: `미팅 요약 봇(영업)은`, `예산 시뮬레이터(재무)는`, `오류율이`.
* model, agent, 부서는 화면에 보이는 이름 그대로 씁니다(id 노출 금지).

## Anti-patterns

* 숫자 tile만 늘어놓고 해석을 사람에게 맡기는 화면 (P9만 있는 control tower).
* 원인 없는 insight, 데이터로 확인하지 않은 원인 추측, 조치 없는 경고.
* 5개를 넘는 insight, 모두 빨간 카드, KPI를 그대로 읽어 주는 문장.
* 근거 링크가 없는 insight, 어디로도 이동하지 않는 링크.
* Client에서 만든 문장, 요청마다 달라지는 문장(LLM), widget과 다른 숫자.
* 조치 목록에 조치가 필요 없는 항목(정상 agent, 기준 안의 날)을 섞는 것.
