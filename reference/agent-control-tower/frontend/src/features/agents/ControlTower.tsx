import { useMemo } from 'react';
import {
  Blueprint,
  Briefing,
  Button,
  DataTable,
  QueryValue,
  SeverityBadge,
  StatusMessage,
  Widget,
  WidgetGroup,
  formatCompact,
  formatDay,
  formatInteger,
  formatPercent,
  formatUsd,
  groupBlueprint,
} from '../../shared/ui';
import type { DataTableColumn, WidgetState } from '../../shared/ui';
import type { AgentRow, Overview } from './api';
import { useOverview } from './useOverview';

const COLUMNS: ReadonlyArray<DataTableColumn<AgentRow>> = [
  { key: 'status', header: '상태', render: (row) => <SeverityBadge severity={row.status} /> },
  { key: 'name', header: 'Agent', render: (row) => row.name, sortValue: (row) => row.name },
  { key: 'department', header: '부서', render: (row) => row.department, sortValue: (row) => row.department },
  { key: 'model', header: 'Model', render: (row) => row.model },
  { key: 'reasons', header: '이유', render: (row) => (row.reasons.length ? row.reasons.join(', ') : '—') },
  { key: 'cost', header: '비용', align: 'end', render: (row) => formatUsd(row.costUsd), sortValue: (row) => row.costUsd },
  { key: 'budget', header: '예산 사용률', align: 'end', render: (row) => formatPercent(row.budgetRatio), sortValue: (row) => row.budgetRatio },
  { key: 'errors', header: '오류율', align: 'end', render: (row) => formatPercent(row.errorRate), sortValue: (row) => row.errorRate ?? -1 },
  { key: 'change', header: '최근 변경', render: (row) => row.change ?? '—' },
];

/** Blueprint tree: all cost → departments → agents, each agent with its state and reason. */
function costDrawing(data: Overview) {
  return groupBlueprint(
    { id: 'all', label: '전체 비용' },
    data.agents.map((agent) => ({
      id: agent.id,
      label: agent.name,
      value: agent.costUsd,
      severity: agent.status,
      note: [...agent.reasons, agent.change].filter(Boolean).join(' · ') || `예산 ${formatPercent(agent.budgetRatio)}`,
      group: agent.department,
    })),
  );
}

/** Agent Control Tower: briefing (what happened, why, what to do), the four KPIs, then the agent table as evidence. */
export function ControlTower() {
  const { state, retry } = useOverview();
  const ready = state.status === 'ready' ? state.data : undefined;
  const drawing = useMemo(() => (ready ? costDrawing(ready) : undefined), [ready]);

  if (state.status === 'error') {
    return (
      <>
        <StatusMessage kind="error">{state.message}</StatusMessage>
        <Button variant="secondary" onClick={retry}>
          다시 시도
        </Button>
      </>
    );
  }

  const data = state.status === 'ready' ? state.data : undefined;
  if (data && data.agents.length === 0) {
    return <StatusMessage kind="empty">agents.csv에 agent 데이터가 없습니다.</StatusMessage>;
  }

  const widgetState: WidgetState = data ? 'ready' : 'loading';
  const kpis = data?.kpis;
  const overview = (
    <WidgetGroup title="핵심 지표">
      <QueryValue
        title="총 비용"
        value={kpis?.totalCostUsd}
        previous={kpis?.prevCostUsd}
        goodDirection="down"
        format={(value) => formatUsd(value)}
        state={widgetState}
      />
      <QueryValue title="총 요청" value={kpis?.totalRequests} format={(value) => formatCompact(value)} state={widgetState} />
      <QueryValue
        title="전체 오류율"
        value={kpis?.errorRate}
        format={(value) => formatPercent(value, 2)}
        thresholds={kpis ? { warn: kpis.errorLimit * 0.75, alert: kpis.errorLimit } : undefined}
        info="실패한 요청 / 전체 요청. 기준 2%를 넘으면 위험입니다."
        state={widgetState}
      />
      <QueryValue
        title="예산 90% 넘은 agent"
        value={kpis?.agentsOverWarn}
        format={(value) => `${formatInteger(value)} / ${formatInteger(kpis?.agentCount)}`}
        thresholds={{ warn: 0, alert: 2 }}
        state={widgetState}
      />
    </WidgetGroup>
  );

  return (
    <>
      <Briefing
        title="운영 개요"
        headline={data?.briefing.headline}
        meta={data ? `${formatDay(data.periodStart)}–${formatDay(data.periodEnd)} · 직전 ${data.days}일과 비교` : '불러오는 중'}
        insights={data?.briefing.insights ?? []}
        state={widgetState}
        overview={overview}
      />
      <WidgetGroup kicker="02 · BLUEPRINT" title="비용 도면" summary="비용은 어느 부서의 어느 agent에 몰려 있고, 그중 위험한 곳은 어디인가?">
        <Widget id="widget-blueprint" title="부서 → agent 비용 도면" subtitle="USD · 면적 = 이번 30일 비용 · 바깥 고리 = 상태" span={12} state={widgetState}>
          {data && drawing ? (
            <Blueprint
              root={drawing}
              levels={['부서', 'agent']}
              formatValue={(value) => formatUsd(value)}
              titleBlock={{ project: 'Agent Control Tower', sheet: 'CT-01', period: `${data.periodStart} – ${formatDay(data.periodEnd)}` }}
              label="부서별, agent별 비용 도면"
            />
          ) : null}
        </Widget>
      </WidgetGroup>
      <WidgetGroup kicker="03 · AGENTS" title="Agent별 상태" summary="어느 agent가 왜 위험한가?">
        <Widget id="widget-agents" title="Agent 목록" subtitle="위험한 agent부터 · 최근 30일" span={12} state={widgetState}>
          {data ? (
            <DataTable
              caption="Agent 목록"
              columns={COLUMNS}
              rows={data.agents}
              rowKey={(row) => row.id}
              rowSeverity={(row) => row.status}
            />
          ) : null}
        </Widget>
      </WidgetGroup>
    </>
  );
}
