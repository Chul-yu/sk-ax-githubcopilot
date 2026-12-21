# Design review checklist

완료 보고 전에 모든 항목을 확인합니다. 확인할 수 없는 항목은 이유와 함께 보고합니다.
Dashboard가 아닌 화면은 "Dashboard" 절을, control tower가 아닌 화면은 "Control tower" 절을 건너뜁니다.

## 구조

- [ ] 화면의 첫 영역이 overview다 (workspace: PageHeader와 지표, dashboard: TemplateBar 다음 KPI group, control tower: TemplateBar 다음 briefing)
- [ ] plan.md에 질문 한 문장, anatomy 또는 group 표, pattern 결정표(후보 2–3개), 상태 표가 있다
- [ ] 제목 단계가 h1(AppShell) → h2(PageHeader 또는 WidgetGroup) → h3(Card 또는 Widget) 순서이고 건너뛰지 않는다
- [ ] 상세 정보는 필요할 때 연다(details-on-demand). 첫 화면에 모든 것을 쏟지 않는다

## Dashboard (D1–D8)

- [ ] 모든 widget이 제목 있는 `WidgetGroup` 안에 있고, group 순서가 overview → 추세 → 비교 → 이상 → 조치다
- [ ] 한 줄의 span 합이 12이고, 시계열은 span 4 이상이다
- [ ] 기간과 범위 선택은 `TemplateBar` 한 곳에만 있고, 바꾸면 모든 widget이 바뀐다
- [ ] Template bar meta에 현재 기간과 비교 기간이 보인다
- [ ] Widget 제목에 단위가 없고, 단위·범위는 부제에 있다
- [ ] 모든 KPI에 비교 기준(직전 기간, 기준치)이 있고 좋은/나쁜 방향 색이 지표 의미와 맞다
- [ ] 같은 entity(model, 부서)는 모든 widget에서 같은 색이다
- [ ] 상태는 색 + 모양 + 단어(`SeverityBadge`)로 보이고, 기준선과 초과 점, 초과 날짜 문장이 있다
- [ ] 더할 수 없는 값(비율)은 쌓지 않았고, 이중 y축과 pie가 없다
- [ ] 큰 수는 K/M/B, 비용은 `$`, 비율은 `%`로 모든 widget에서 같은 자릿수다
- [ ] 값이 없는 날은 0이 아니라 끊긴 선과 `데이터 없음`이다
- [ ] 조치 표는 조치할 행이 맨 위이고 이유가 행 안에 보인다

## Control tower (T1–T8)

- [ ] TemplateBar 바로 아래 briefing이 있고, headline 한 문장이 기간 · 핵심 숫자와 변화 · 조치할 일 수 · 가장 먼저 볼 것을 말한다
- [ ] Insight는 3~5개이고 위험 → 주의 → 개선 순서이며, 개선 1개 자리가 있다
- [ ] 다섯 family(한도, 기준 초과 구간, 위험 목록, 개선, 변화)를 모두 후보로 계산한다. 위험 목록(권한 등)이 briefing 후보에 있고, 개선은 agent·model 단위로 찾는다
- [ ] 모든 insight에 숫자가 든 제목, 비교 기준, 원인(기여 1위 또는 날짜가 붙은 이벤트), 조치, 근거 링크가 있다
- [ ] 원인은 데이터로 확인한 것만 쓰고, 추측 표현("아마", "~로 보입니다")이 없다
- [ ] 모든 근거 링크가 실제 widget `id`로 이동하고 그 widget이 강조된다
- [ ] 조치 목록에 조치가 필요한 항목만 있고, 대상 · 이유(숫자) · 권장 조치가 보이며, 연속된 기준 초과일은 한 항목이다
- [ ] 변경 이벤트가 목록(최신순)과 관련 차트의 깃발로 보인다
- [ ] Briefing과 조치 목록은 server가 계산하고, 기간·범위를 바꾸면 함께 바뀌며, 문장까지 테스트가 있다

## 시각 언어

- [ ] 색, 간격, radius, font, shadow, 시간 값이 모두 `var(--ct-*)` token이다
- [ ] 모눈(`ct-blueprint`)은 overview band와 시각화에만 있다
- [ ] kicker는 `번호 · 영역` 형식이고, 번호·시각·지표는 tabular-nums다
- [ ] Card와 widget에 그림자를 겹쳐 주지 않는다
- [ ] 한 화면의 font 굵기는 두 가지다
- [ ] 강조 색(warn, alert)은 화면의 일부에만 있다

## 상태

- [ ] 첫 loading은 `Skeleton`으로 자리를 잡아 layout이 흔들리지 않는다
- [ ] 조건을 바꾸는 동안 이전 값이 보이고 `업데이트 중`이 표시된다
- [ ] Empty는 무엇이 없는지와 다음 행동 하나를 말한다
- [ ] Error는 무엇이 실패했는지와 복구 방법(`다시 시도`)을 말한다. 기술 용어, status code를 노출하지 않는다
- [ ] API를 끈 상태에서 열면 "서버에 연결할 수 없습니다"가 보인다

## 반응형과 theme

- [ ] 375px: 가로 scroll이 없고 widget이 한 열이다 (넓은 표는 표 안에서만 가로 scroll)
- [ ] 1024px: KPI가 두 줄 이하로 접히고 차트 축 label이 겹치지 않는다
- [ ] 1440px: dashboard가 wide 폭을 쓰고 template bar가 sticky다
- [ ] Light와 dark 모두에서 본문 4.5:1, UI 경계와 차트 선 3:1 대비를 지킨다
- [ ] 색만으로 의미를 전하지 않는다 (글자 또는 기호를 함께)

## Motion

- [ ] 움직임은 hover/focus, crosshair, 펼침, 새 항목 등장에만 있고 400ms를 넘지 않는다
- [ ] `prefers-reduced-motion: reduce`에서 즉시 전환된다
- [ ] Scroll을 가로채지 않는다

## 접근성

- [ ] Keyboard만으로 모든 기능을 쓸 수 있고 focus 표시가 보인다 (시계열은 ←/→로 날짜 이동)
- [ ] 모든 입력에 label이 있고 placeholder를 label 대신 쓰지 않았다
- [ ] 클릭 대상은 24px 이상, 버튼은 40px 높이다
- [ ] 모든 차트에 같은 내용의 text(범례 요약값, 데이터 표, 초과 날짜 문장)가 있고, 장식 SVG는 `aria-hidden`이다
- [ ] 화면 안에 "누르면 펼쳐집니다" 같은 사용법 문구가 없다
