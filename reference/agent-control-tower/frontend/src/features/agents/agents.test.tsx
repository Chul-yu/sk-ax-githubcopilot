import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ControlTower } from './ControlTower';
import type { AgentRow, Overview } from './api';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}

function agent(id: string, overrides: Partial<AgentRow> = {}): AgentRow {
  return {
    id,
    name: `agent ${id}`,
    department: '영업',
    model: 'MAI Code 2',
    modelTier: 'economy',
    requests: 1000,
    errors: 5,
    errorRate: 0.005,
    costUsd: 100,
    prevCostUsd: 100,
    budgetUsd: 200,
    budgetRatio: 0.5,
    status: 'ok',
    reasons: [],
    change: null,
    ...overrides,
  };
}

const overview: Overview = {
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  days: 30,
  briefing: {
    headline: '최근 30일 비용 $6,941, 직전 30일보다 12.8% 증가. 지금 조치할 일 3건, 가장 급한 일: 고객 응대 봇 오류율 3.4%.',
    insights: [
      {
        id: 'errors-agt-08',
        severity: 'alert',
        title: '고객 응대 봇 오류율 3.4%',
        detail: '기준 2%를 넘었습니다. 요청 38,600건 중 1,312건 실패.',
        cause: '11/24 Copilot Fusion gateway 장애',
        action: '실패한 요청을 재시도 queue로 보내고 model 공급자 상태를 확인합니다.',
        evidence: 'widget-agents',
      },
      {
        id: 'saving-agt-03',
        severity: 'good',
        title: '코드 마이그레이션 agent 비용 42.8% 감소',
        detail: '직전 30일 $601 → 이번 30일 $344, $257 절약.',
        cause: '11/12 GPT-6.1 Sol에서 MAI Code 2로 전환',
        action: '같은 작업을 하는 다른 agent에도 같은 전환을 검토합니다.',
        evidence: 'widget-agents',
      },
    ],
  },
  kpis: {
    totalCostUsd: 6941.4,
    prevCostUsd: 6155.6,
    totalRequests: 233200,
    errorRate: 0.01194,
    errorLimit: 0.02,
    agentsOverWarn: 2,
    agentCount: 20,
  },
  agents: [
    agent('agt-08', { name: '고객 응대 봇', status: 'alert', reasons: ['오류율 3.4%'], errorRate: 0.034, change: '11/24 Copilot Fusion gateway 장애' }),
    agent('agt-11', { name: '인프라 변경 agent', status: 'warn', reasons: ['예산 93.1%'], budgetRatio: 0.931 }),
    agent('agt-07', { name: 'CRM 정리 봇' }),
  ],
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Agent Control Tower', () => {
  it('AC1–AC2: opens with the headline and insights that say what, why, and what to do', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(overview)));
    render(<ControlTower />);

    expect(await screen.findByText(overview.briefing.headline)).toBeInTheDocument();
    const insight = screen.getByRole('article', { name: '고객 응대 봇 오류율 3.4%' });
    expect(within(insight).getByText('위험')).toBeInTheDocument();
    expect(within(insight).getByText('11/24 Copilot Fusion gateway 장애')).toBeInTheDocument();
    expect(within(insight).getByText(/재시도 queue/)).toBeInTheDocument();
    expect(within(insight).getByRole('link', { name: /근거 보기/ })).toHaveAttribute('href', '#widget-agents');
    expect(screen.getByRole('article', { name: '코드 마이그레이션 agent 비용 42.8% 감소' })).toHaveTextContent('개선');
  });

  it('AC3: shows the four KPIs with the cost change against the previous 30 days', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(overview)));
    render(<ControlTower />);

    const cost = await screen.findByRole('region', { name: '총 비용' });
    expect(cost).toHaveTextContent('$6,941');
    expect(cost).toHaveTextContent('12.8% 증가');
    expect(screen.getByRole('region', { name: '총 요청' })).toHaveTextContent('233.2K');
    expect(screen.getByRole('region', { name: '전체 오류율' })).toHaveTextContent('1.19%');
    expect(screen.getByRole('region', { name: '예산 90% 넘은 agent' })).toHaveTextContent('2 / 20');
    const headline = screen.getByText(overview.briefing.headline);
    const insight = screen.getByRole('article', { name: '고객 응대 봇 오류율 3.4%' });
    expect(headline.compareDocumentPosition(cost) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(cost.compareDocumentPosition(insight) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('AC4: draws the cost blueprint (all → department → agent) and opens a department', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(overview)));
    const user = userEvent.setup();
    render(<ControlTower />);
    const drawing = await screen.findByRole('region', { name: '부서 → agent 비용 도면' });
    const whole = await within(drawing).findByRole('complementary', { name: '전체 비용 상세' });
    await user.click(within(whole).getByRole('button', { name: /영업/ }));
    const sheet = within(drawing).getByRole('complementary', { name: '영업 상세' });
    expect(within(sheet).getByText('고객 응대 봇')).toBeInTheDocument();
    expect(within(sheet).getByText(/오류율 3.4% · 11\/24 Copilot Fusion gateway 장애/)).toBeInTheDocument();
  });

  it('AC5: lists risky agents first with their state and reason, and sorts by a column', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse(overview)));
    render(<ControlTower />);

    const table = await screen.findByRole('table', { name: 'Agent 목록' });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows.map((row) => within(row).getAllByRole('cell')[1]?.textContent)).toEqual(['고객 응대 봇', '인프라 변경 agent', 'CRM 정리 봇']);
    expect(rows[0]).toHaveTextContent('위험');
    expect(rows[0]).toHaveTextContent('오류율 3.4%');
    expect(rows[1]).toHaveTextContent('주의');

    await userEvent.click(within(table).getByRole('button', { name: /Agent/ }));
    const sorted = within(table).getAllByRole('row').slice(1);
    expect(within(sorted[0] as HTMLElement).getAllByRole('cell')[1]).toHaveTextContent('CRM 정리 봇');
  });

  it('AC6: shows loading, empty, and connection-error states, and retries', async () => {
    vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => undefined)));
    const { unmount } = render(<ControlTower />);
    expect(screen.getByText('불러오는 중')).toBeInTheDocument();
    unmount();

    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ ...overview, agents: [] })));
    const empty = render(<ControlTower />);
    expect(await screen.findByText('agents.csv에 agent 데이터가 없습니다.')).toBeInTheDocument();
    empty.unmount();

    const fetchMock = vi.fn().mockRejectedValueOnce(new TypeError('offline')).mockResolvedValueOnce(jsonResponse(overview));
    vi.stubGlobal('fetch', fetchMock);
    render(<ControlTower />);
    expect(await screen.findByText('서버에 연결할 수 없습니다. API가 실행 중인지 확인하세요.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText(overview.briefing.headline)).toBeInTheDocument();
  });
});
