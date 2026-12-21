#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Writes the fictional Contoso agent-usage CSV used by the lab (lab/data/agents.csv)
// for the Agent Control Tower scenario: one row per agent, 30 days and the 30 days before.
//
//   node scripts/generate-lab-data.mjs            # writes lab/data, workspace/data, and the reference app
//   node scripts/generate-lab-data.mjs <dir>      # writes only <dir>
//
// Every number is made up. The table holds four deliberate "stories" that a good control tower
// surfaces as sentences (what, why, what to do). assertStories() fails if a story is missing or
// if another row would compete with it.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const DATA_FILES = ['agents.csv'];
export const PERIOD = { start: '2026-11-01', end: '2026-11-30', previousStart: '2026-10-02', previousEnd: '2026-10-31' };
export const THRESHOLDS = { errorRate: 0.02, budgetWarn: 0.9, budgetAlert: 1.0, saving: 0.3 };

const COLUMNS = [
  'agent_id',
  'agent_name',
  'department',
  'model',
  'model_tier',
  'requests',
  'errors',
  'cost_usd',
  'prev_cost_usd',
  'budget_usd',
  'change_date',
  'change_note',
];

// prettier-ignore
const AGENTS = [
  ['agt-01', '코드 리뷰 도우미', '제품 개발', 'Claude Opus 5.5', 'premium', 18400, 92, 712.4, 655.1, 900],
  ['agt-02', '스펙 작성 도우미', '제품 개발', 'GPT-6.1 Sol', 'premium', 9800, 49, 672.3, 610.8, 800],
  ['agt-03', '코드 마이그레이션 agent', '제품 개발', 'MAI Code 2', 'economy', 21500, 172, 344.2, 601.3, 700, '2026-11-12', 'GPT-6.1 Sol에서 MAI Code 2로 전환'],
  ['agt-04', '테스트 생성기', '제품 개발', 'MAI Code 2', 'economy', 26300, 263, 288.6, 270.4, 400],
  ['agt-05', '견적서 초안 작성기', '영업', 'Claude Opus 5.5', 'premium', 14900, 75, 1136.2, 438.5, 800, '2026-11-09', '견적 자동화 batch 배포'],
  ['agt-06', '미팅 요약 봇', '영업', 'Copilot Fusion', 'standard', 7200, 58, 196.4, 181.2, 300],
  ['agt-07', 'CRM 정리 봇', '영업', 'MAI Code 2', 'economy', 5100, 31, 74.8, 70.1, 150],
  ['agt-08', '고객 응대 봇', '고객 지원', 'Copilot Fusion', 'standard', 38600, 1312, 845.7, 802.3, 1100, '2026-11-24', 'Copilot Fusion gateway 장애'],
  ['agt-09', '환불 처리 agent', '고객 지원', 'MAI Code 2', 'economy', 12400, 112, 152.3, 149.8, 250],
  ['agt-10', 'FAQ 갱신 봇', '고객 지원', 'MAI Code 2', 'economy', 3900, 27, 41.2, 44.6, 100],
  ['agt-11', '인프라 변경 agent', '플랫폼 엔지니어링', 'GPT-6.1 Sol', 'premium', 11200, 101, 465.3, 402.7, 500],
  ['agt-12', '장애 분석 agent', '플랫폼 엔지니어링', 'Claude Opus 5.5', 'premium', 6800, 34, 538.9, 512.4, 750],
  ['agt-13', '로그 요약 봇', '플랫폼 엔지니어링', 'MAI Code 2', 'economy', 19700, 177, 205.1, 198.9, 300],
  ['agt-14', '릴리스 노트 작성기', '플랫폼 엔지니어링', 'Copilot Fusion', 'standard', 2600, 18, 58.4, 61.2, 120],
  ['agt-15', '캠페인 문구 생성기', '마케팅', 'GPT-6.1 Sol', 'premium', 8300, 66, 512.7, 478.3, 700],
  ['agt-16', '뉴스레터 편집 agent', '마케팅', 'Copilot Fusion', 'standard', 4100, 29, 118.6, 112.5, 200],
  ['agt-17', '이미지 설명 생성기', '마케팅', 'MAI Code 2', 'economy', 9600, 86, 98.3, 95.1, 150],
  ['agt-18', '예산 시뮬레이터', '재무', 'Claude Opus 5.5', 'premium', 3200, 13, 301.5, 288.8, 450],
  ['agt-19', '정산 검증 agent', '재무', 'MAI Code 2', 'economy', 6700, 47, 82.4, 79.9, 150],
  ['agt-20', '보고서 초안 작성기', '재무', 'Copilot Fusion', 'standard', 2900, 23, 96.1, 101.7, 180, '2026-11-18', '보고서 template 개편'],
];

const rows = () =>
  AGENTS.map(([id, name, department, model, tier, requests, errors, cost, previous, budget, changeDate = '', changeNote = '']) => ({
    id, name, department, model, tier, requests, errors, cost, previous, budget, changeDate, changeNote,
  }));

/** The stories the briefing must find, and nothing else that competes with them. */
export function assertStories(list = rows()) {
  const expect = (condition, message) => {
    if (!condition) throw new Error(`lab data story missing: ${message}`);
  };
  const ids = (filter) => list.filter(filter).map((row) => row.id).join(',');
  expect(ids((row) => row.cost / row.budget > THRESHOLDS.budgetAlert) === 'agt-05', 'only agt-05 is over its budget');
  expect(ids((row) => row.cost / row.budget > THRESHOLDS.budgetWarn && row.cost / row.budget <= THRESHOLDS.budgetAlert) === 'agt-11', 'only agt-11 is between 90% and 100% of its budget');
  expect(ids((row) => row.errors / row.requests > THRESHOLDS.errorRate) === 'agt-08', 'only agt-08 is over the 2% error rate');
  expect(ids((row) => (row.previous - row.cost) / row.previous >= THRESHOLDS.saving) === 'agt-03', 'only agt-03 cut its cost by 30% or more');
  expect(list.filter((row) => row.changeDate).every((row) => row.changeDate >= PERIOD.previousStart && row.changeDate <= PERIOD.end), 'change dates fall in the two periods');
}

export function generateLabData() {
  const list = rows();
  assertStories(list);
  const quote = (value) => (/[",\n]/.test(String(value)) ? `"${String(value).replace(/"/g, '""')}"` : String(value));
  const lines = [COLUMNS.join(',')];
  for (const row of list) {
    lines.push(
      [row.id, row.name, row.department, row.model, row.tier, row.requests, row.errors, row.cost.toFixed(2), row.previous.toFixed(2), row.budget.toFixed(2), row.changeDate, row.changeNote]
        .map(quote)
        .join(','),
    );
  }
  return { 'agents.csv': `${lines.join('\n')}\n` };
}

const README = `# Lab data — Contoso agent usage (가상 데이터)

Agent Control Tower 실습용 CSV입니다. **모든 이름과 수치는 가상**이며, 비용은 예시 단가로 계산한 값입니다.

\`agents.csv\`: agent 하나가 한 행입니다 (20행).

| 열 | 뜻 |
|---|---|
| \`agent_id\`, \`agent_name\`, \`department\` | agent와 소속 부서 |
| \`model\`, \`model_tier\` | 지금 쓰는 model과 등급 (\`premium\`, \`standard\`, \`economy\`) |
| \`requests\`, \`errors\` | 이번 30일 요청 수와 실패한 요청 수. 오류율 = \`errors / requests\` |
| \`cost_usd\`, \`prev_cost_usd\` | 이번 30일 비용, 직전 30일 비용 (USD) |
| \`budget_usd\` | 30일 예산 (USD) |
| \`change_date\`, \`change_note\` | 두 기간 안에 있었던 변경(배포, model 전환, 장애). 없으면 빈 값 |

* 이번 기간: ${PERIOD.start} ~ ${PERIOD.end} (30일). 직전 기간: ${PERIOD.previousStart} ~ ${PERIOD.previousEnd}.
* 다시 만들기: \`node scripts/generate-lab-data.mjs\` (항상 같은 결과)
`;

function writeTo(directory, files) {
  mkdirSync(directory, { recursive: true });
  for (const [name, content] of Object.entries(files)) {
    writeFileSync(join(directory, name), content);
  }
  writeFileSync(join(directory, 'README.md'), README);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const files = generateLabData();
  const targets = process.argv[2] ? [resolve(process.argv[2])] : [join(root, 'lab', 'data'), join(root, 'workspace', 'data'), join(root, 'reference', 'agent-control-tower', 'data')];
  for (const target of targets) {
    writeTo(target, files);
    console.log(`wrote ${Object.keys(files).length + 1} files to ${target}`);
  }
}

export { README as DATA_README };
