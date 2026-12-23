import {
  Blueprint,
  Briefing,
  Button,
  DataTable,
  formatDay,
  formatInteger,
  formatPercent,
  formatUsd,
  groupBlueprint,
  QueryValue,
  SeverityBadge,
  StatusMessage,
  TemplateBar,
  Widget,
  WidgetGroup,
} from '../../shared/ui';
import type { DataTableColumn } from '../../shared/ui';
import { WIDGET_IDS } from './api';
import type { AgentDashboard, AgentDashboardRow } from './api';
import { useAgentDashboard } from './useAgentDashboard';

const periodMeta = '2026-11-01 – 2026-11-30 · 비교 2026-10-02 – 2026-10-31';

function changeLabel(agent: AgentDashboardRow) {
  if (!agent.changeDate || !agent.changeNote) {
    return '기록된 변경 없음';
  }
  return `${formatDay(agent.changeDate)} ${agent.changeNote}`;
}

function agentNote(agent: AgentDashboardRow) {
  const facts = [
    agent.budgetUsageRate === null ? null : `예산 ${formatPercent(agent.budgetUsageRate)}`,
    agent.errorRate === null ? null : `오류율 ${formatPercent(agent.errorRate)}`,
    changeLabel(agent),
  ].filter((fact): fact is string => fact !== null);
  return facts.join(' · ');
}

function AgentTable({ agents }: { agents: AgentDashboardRow[] }) {
  const columns: DataTableColumn<AgentDashboardRow>[] = [
    { key: 'name', header: 'Agent', render: (agent) => agent.name, sortValue: (agent) => agent.name },
    {
      key: 'department',
      header: '부서',
      render: (agent) => agent.department,
      sortValue: (agent) => agent.department,
    },
    {
      key: 'severity',
      header: '상태',
      render: (agent) => (
        <SeverityBadge severity={agent.severity}>
          {agent.severity === 'alert' ? '위험' : agent.severity === 'warn' ? '주의' : '정상'}
        </SeverityBadge>
      ),
    },
    {
      key: 'cost',
      header: '이번 30일 비용',
      align: 'end',
      render: (agent) => (
        <>
          {formatUsd(agent.costUsd)} <span>· 직전 {formatUsd(agent.previousCostUsd)}</span>
        </>
      ),
      sortValue: (agent) => agent.costUsd,
    },
    {
      key: 'budget',
      header: '예산 사용률',
      align: 'end',
      render: (agent) => (agent.budgetUsageRate === null ? '데이터 없음' : formatPercent(agent.budgetUsageRate)),
      sortValue: (agent) => agent.budgetUsageRate ?? -1,
    },
    {
      key: 'errors',
      header: '오류율',
      align: 'end',
      render: (agent) => (agent.errorRate === null ? '데이터 없음' : formatPercent(agent.errorRate)),
      sortValue: (agent) => agent.errorRate ?? -1,
    },
    {
      key: 'change',
      header: '최근 변경',
      render: changeLabel,
      sortValue: (agent) => agent.changeDate ?? '',
    },
  ];

  return (
    <DataTable
      caption="Agent 현황"
      columns={columns}
      rows={agents}
      rowKey={(agent) => agent.id}
      rowSeverity={(agent) => agent.severity}
    />
  );
}

function ReadyDashboard({ data }: { data: AgentDashboard }) {
  if (data.agents.length === 0) {
    return (
      <StatusMessage kind="empty">
        agent 데이터가 없습니다. 원천 데이터 파일을 확인한 뒤 다시 불러오세요.
      </StatusMessage>
    );
  }

  const insights = data.briefing.insights.map((insight) => ({
    ...insight,
    cause: insight.cause ?? '기록된 변경 없음',
  }));
  const blueprint = groupBlueprint(
    { id: 'all-agents', label: '전체 비용' },
    data.agents.map((agent) => ({
      id: `agent-${agent.id}`,
      label: agent.name,
      value: agent.costUsd,
      severity: agent.severity,
      note: agentNote(agent),
      group: agent.department,
    })),
  );

  return (
    <>
      <Briefing
        title="운영 개요"
        headline={data.briefing.headline}
        meta={`${formatDay(data.periodStart)}–${formatDay(data.periodEnd)} · 비교 ${formatDay(data.previousStart)}–${formatDay(data.previousEnd)}`}
        insights={insights}
        overview={
          <WidgetGroup
            kicker="01 · OVERVIEW"
            title="핵심 지표"
            summary="이번 30일의 비용·사용량·오류와 예산 기준을 직전 기간과 비교합니다."
          >
            <div className="ct-span-3" id={WIDGET_IDS.totalCost}>
              <QueryValue
                title="총 비용"
                value={data.summary.totalCostUsd}
                previous={data.summary.previousCostUsd}
                goodDirection="down"
                format={formatUsd}
                span={3}
              />
            </div>
            <div className="ct-span-3" id={WIDGET_IDS.totalRequests}>
              <QueryValue
                title="총 요청 수"
                value={data.summary.totalRequests}
                format={formatInteger}
                info="이번 30일 요청 수"
                span={3}
              />
            </div>
            <div className="ct-span-3" id={WIDGET_IDS.errorRate}>
              <QueryValue
                title="전체 오류율"
                value={data.summary.overallErrorRate}
                format={(value) => formatPercent(value)}
                thresholds={{ warn: 0.02, alert: 0.02, higherIsWorse: true }}
                info="오류율 기준선 2%"
                span={3}
              />
            </div>
            <div className="ct-span-3" id={WIDGET_IDS.budgetWatch}>
              <QueryValue
                title="예산 90% 초과 agent"
                value={data.summary.budgetOver90Count}
                format={(value) => `${formatInteger(value)} / ${formatInteger(data.summary.agentCount)}`}
                info="전체 agent 중 예산 사용률이 90%를 초과한 수"
                span={3}
              />
            </div>
          </WidgetGroup>
        }
      />

      <WidgetGroup
        kicker="02 · BLUEPRINT"
        title="비용 도면"
        summary="부서와 agent별 비용 비중 및 상태를 계층으로 확인합니다."
      >
        <Widget
          id={WIDGET_IDS.blueprint}
          title="부서·agent별 비용"
          subtitle="USD · 면적은 이번 30일 비용"
          info="상태는 색·모양·문자로 함께 표시합니다."
          span={12}
        >
          <Blueprint
            root={blueprint}
            titleBlock={{
              project: 'Agent Control Tower',
              sheet: 'AGENT COST',
              period: `${data.periodStart} – ${data.periodEnd}`,
            }}
            levels={['부서', 'agent']}
            formatValue={formatUsd}
            label="부서와 agent별 비용 도면"
          />
        </Widget>
      </WidgetGroup>

      <WidgetGroup
        kicker="03 · AGENT 현황"
        title="확인이 필요한 agent"
        summary="위험한 agent부터 예산 사용률, 오류율과 최근 변경을 확인합니다."
      >
        <Widget
          id={WIDGET_IDS.agents}
          title="Agent 현황"
          subtitle="이번 30일 · 위험도 높은 순"
          info="예산 사용률은 비용 ÷ 예산, 오류율은 실패 요청 ÷ 전체 요청입니다."
          span={12}
        >
          <AgentTable agents={data.agents} />
        </Widget>
      </WidgetGroup>
    </>
  );
}

export function AgentControlTowerPage() {
  const { state, retry } = useAgentDashboard();

  return (
    <>
      <TemplateBar label="운영 조건" meta={periodMeta}>
        <span>전체 agent</span>
      </TemplateBar>
      {state.status === 'loading' ? (
        <StatusMessage kind="loading">Agent 운영 데이터를 불러오는 중입니다.</StatusMessage>
      ) : state.status === 'error' ? (
        <>
          <StatusMessage kind="error">{state.message}</StatusMessage>
          <Button variant="secondary" onClick={retry}>
            다시 시도
          </Button>
        </>
      ) : (
        <ReadyDashboard data={state.data} />
      )}
    </>
  );
}
