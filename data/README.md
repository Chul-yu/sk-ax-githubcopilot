# Lab data — Contoso agent usage (가상 데이터)

Agent Control Tower 실습용 CSV입니다. **모든 이름과 수치는 가상**이며, 비용은 예시 단가로 계산한 값입니다.

`agents.csv`: agent 하나가 한 행입니다 (20행).

| 열 | 뜻 |
|---|---|
| `agent_id`, `agent_name`, `department` | agent와 소속 부서 |
| `model`, `model_tier` | 지금 쓰는 model과 등급 (`premium`, `standard`, `economy`) |
| `requests`, `errors` | 이번 30일 요청 수와 실패한 요청 수. 오류율 = `errors / requests` |
| `cost_usd`, `prev_cost_usd` | 이번 30일 비용, 직전 30일 비용 (USD) |
| `budget_usd` | 30일 예산 (USD) |
| `change_date`, `change_note` | 두 기간 안에 있었던 변경(배포, model 전환, 장애). 없으면 빈 값 |

* 이번 기간: 2026-11-01 ~ 2026-11-30 (30일). 직전 기간: 2026-10-02 ~ 2026-10-31.
* 다시 만들기: `node scripts/generate-lab-data.mjs` (항상 같은 결과)
