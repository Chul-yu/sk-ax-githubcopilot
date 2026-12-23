import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { App } from '../../app/App';

const headline =
  '최근 30일 비용 $425, 직전 30일보다 3.4% 감소. 지금 조치할 일 3건, 가장 급한 일: Agent C 오류율 3.0%.';

const dashboard = {
  periodStart: '2026-11-01',
  periodEnd: '2026-11-30',
  previousStart: '2026-10-02',
  previousEnd: '2026-10-31',
  summary: {
    totalCostUsd: 425,
    previousCostUsd: 440,
    totalRequests: 2000,
    totalErrors: 22,
    overallErrorRate: 0.011,
    budgetOver90Count: 2,
    agentCount: 6,
  },
  briefing: {
    headline,
    insights: [
      {
        id: 'errors-agt-c',
        severity: 'alert',
        title: 'Agent C 오류율 3.0%',
        detail: '기준 2%를 넘었습니다. 요청 100건 중 3건 실패.',
        cause: '11/24 gateway 장애',
        action: '실패 요청과 최근 변경을 확인하고 gateway 상태를 점검합니다.',
        evidence: 'widget-agents',
        impact: 1.5,
      },
      {
        id: 'budget-agt-a',
        severity: 'alert',
        title: 'Agent A 비용이 예산의 120.0%',
        detail: '$120 / 예산 $100. 직전 30일보다 20.0% 증가.',
        cause: '11/09 배포',
        action: '예산 사용을 검토하고 agent별 월 한도를 정합니다.',
        evidence: 'widget-agents',
        impact: 1.2,
      },
      {
        id: 'budget-agt-b',
        severity: 'warn',
        title: 'Agent B 비용이 예산의 95.0%',
        detail: '$95.00 / 예산 $100. 직전 30일보다 5.0% 감소.',
        cause: null,
        action: '예산 사용을 검토하고 agent별 월 한도를 정합니다.',
        evidence: 'widget-agents',
        impact: 0.95,
      },
      {
        id: 'saving-agt-d',
        severity: 'good',
        title: 'Agent D 비용 30.0% 감소',
        detail: '직전 30일 $100 → 이번 30일 $70.00, $30.00 절약.',
        cause: '11/12 model 전환',
        action: '비용 절감 후에도 결과 품질이 유지되는지 확인합니다.',
        evidence: 'widget-agents',
        impact: 0.3,
      },
    ],
  },
  agents: [
    {
      id: 'agt-c',
      name: 'Agent C',
      department: 'Support',
      requests: 100,
      errors: 3,
      errorRate: 0.03,
      costUsd: 30,
      previousCostUsd: 30,
      budgetUsd: 100,
      budgetUsageRate: 0.3,
      changeDate: '2026-11-24',
      changeNote: 'gateway 장애',
      severity: 'alert',
    },
    {
      id: 'agt-a',
      name: 'Agent A',
      department: 'Engineering',
      requests: 1000,
      errors: 10,
      errorRate: 0.01,
      costUsd: 120,
      previousCostUsd: 100,
      budgetUsd: 100,
      budgetUsageRate: 1.2,
      changeDate: '2026-11-09',
      changeNote: '배포',
      severity: 'alert',
    },
    {
      id: 'agt-b',
      name: 'Agent B',
      department: 'Sales',
      requests: 200,
      errors: 2,
      errorRate: 0.01,
      costUsd: 95,
      previousCostUsd: 100,
      budgetUsd: 100,
      budgetUsageRate: 0.95,
      changeDate: null,
      changeNote: null,
      severity: 'warn',
    },
    {
      id: 'agt-d',
      name: 'Agent D',
      department: 'Finance',
      requests: 500,
      errors: 5,
      errorRate: 0.01,
      costUsd: 70,
      previousCostUsd: 100,
      budgetUsd: 200,
      budgetUsageRate: 0.35,
      changeDate: '2026-11-12',
      changeNote: 'model 전환',
      severity: 'ok',
    },
    {
      id: 'agt-e',
      name: 'Agent E',
      department: 'Engineering',
      requests: 100,
      errors: 0,
      errorRate: 0,
      costUsd: 90,
      previousCostUsd: 90,
      budgetUsd: 100,
      budgetUsageRate: 0.9,
      changeDate: null,
      changeNote: null,
      severity: 'ok',
    },
    {
      id: 'agt-f',
      name: 'Agent F',
      department: 'Sales',
      requests: 100,
      errors: 2,
      errorRate: 0.02,
      costUsd: 20,
      previousCostUsd: 20,
      budgetUsd: 100,
      budgetUsageRate: 0.2,
      changeDate: null,
      changeNote: null,
      severity: 'ok',
    },
  ],
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function mockDashboard(body: unknown = dashboard) {
  const fetchMock = vi.fn().mockResolvedValue(jsonResponse(body));
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Agent Control Tower', () => {
  it('AC1 shows the server headline and navigates to its evidence sections', async () => {
    const fetchMock = mockDashboard();
    render(<App />);

    expect(await screen.findByText(headline)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/agents/dashboard',
      expect.objectContaining({ headers: expect.any(Object) }),
    );
    expect(screen.getByRole('link', { name: '비용 분석' })).toHaveAttribute('href', '#widget-blueprint');
    expect(screen.getByRole('link', { name: 'Agent 현황' })).toHaveAttribute('href', '#widget-agents');
  });

  it('AC2 shows ranked insight details, missing-change text, actions, and evidence links once', async () => {
    mockDashboard();
    render(<App />);

    const articles = await screen.findAllByRole('article');
    expect(articles).toHaveLength(4);
    expect(articles.map((article) => within(article).getByRole('heading', { level: 3 }).textContent)).toEqual([
      'Agent C 오류율 3.0%',
      'Agent A 비용이 예산의 120.0%',
      'Agent B 비용이 예산의 95.0%',
      'Agent D 비용 30.0% 감소',
    ]);
    expect(screen.getAllByText('기록된 변경 없음').length).toBeGreaterThan(0);
    expect(screen.getAllByRole('link', { name: /근거 보기/ })).toHaveLength(4);
    expect(screen.getAllByText(/agent별 월 한도를 정합니다/)).toHaveLength(2);
  });

  it('AC3 shows all four KPIs and the error-rate baseline', async () => {
    mockDashboard();
    render(<App />);

    await screen.findByText(headline);
    expect(within(screen.getByRole('region', { name: '총 비용' })).getByText('$425')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: '총 요청 수' })).getByText('2,000')).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: '전체 오류율' })).getByText('1.1%')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: '설명: 오류율 기준선 2%' })).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: '예산 90% 초과 agent' })).getByText('2 / 6')).toBeInTheDocument();
  });

  it('AC4 expands a department in the cost blueprint and shows its text details', async () => {
    mockDashboard();
    render(<App />);

    await screen.findByText(headline);
    const sheet = screen.getByRole('complementary', { name: '전체 비용 상세' });
    fireEvent.click(within(sheet).getByRole('button', { name: /Support/ }));

    expect(screen.getByRole('complementary', { name: 'Support 상세' })).toHaveTextContent('Agent C');
  });

  it('AC5 lists risky agents first with status, ratios, and recent changes', async () => {
    mockDashboard();
    render(<App />);

    await screen.findByText(headline);
    const table = screen.getByRole('table', { name: 'Agent 현황' });
    const rows = within(table).getAllByRole('row').slice(1);
    const rowNames = (items: HTMLElement[]) =>
      items.map((row) => row.querySelector('td')?.textContent?.trim());
    expect(rowNames(rows.slice(0, 2)).sort()).toEqual(['Agent A', 'Agent C']);
    expect(rowNames(rows.slice(2))).toEqual([
      'Agent B',
      'Agent D',
      'Agent E',
      'Agent F',
    ]);
    expect(within(table).getAllByText('위험')).toHaveLength(2);
    expect(within(table).getByText('주의')).toBeInTheDocument();
    expect(within(table).getByText('11/24 gateway 장애')).toBeInTheDocument();
    expect(within(table).getAllByText('기록된 변경 없음')).toHaveLength(3);
  });

  it('AC6 announces loading while the dashboard request is pending', async () => {
    let resolveResponse: ((response: Response) => void) | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveResponse = resolve;
          }),
      ),
    );
    render(<App />);

    expect(screen.getByRole('status')).toHaveTextContent('불러오는 중');
    await act(async () => resolveResponse?.(jsonResponse(dashboard)));
    expect(await screen.findByText(headline)).toBeInTheDocument();
  });

  it('AC6 distinguishes an empty dataset from zero-valued metrics', async () => {
    mockDashboard({
      ...dashboard,
      summary: {
        totalCostUsd: 0,
        previousCostUsd: 0,
        totalRequests: 0,
        totalErrors: 0,
        overallErrorRate: null,
        budgetOver90Count: 0,
        agentCount: 0,
      },
      briefing: { headline: '', insights: [] },
      agents: [],
    });
    render(<App />);

    expect(await screen.findByText(/agent 데이터가 없습니다/)).toBeInTheDocument();
    expect(screen.queryByText('$0')).not.toBeInTheDocument();
  });

  it('AC6 shows the connection error and retries the request', async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce(jsonResponse(dashboard));
    vi.stubGlobal('fetch', fetchMock);
    render(<App />);

    expect(await screen.findByRole('alert')).toHaveTextContent('서버에 연결할 수 없습니다');
    fireEvent.click(screen.getByRole('button', { name: '다시 시도' }));
    expect(await screen.findByText(headline)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
