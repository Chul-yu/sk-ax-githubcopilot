import { apiGet } from '../../shared/api/client';

export type AgentSeverity = 'alert' | 'warn' | 'ok';
export type InsightSeverity = 'alert' | 'warn' | 'good' | 'info';

export interface AgentInsight {
  id: string;
  severity: InsightSeverity;
  title: string;
  detail: string;
  cause: string | null;
  action: string | null;
  evidence: string | null;
  impact: number;
}

export interface AgentDashboardRow {
  id: string;
  name: string;
  department: string;
  requests: number;
  errors: number;
  errorRate: number | null;
  costUsd: number;
  previousCostUsd: number;
  budgetUsd: number;
  budgetUsageRate: number | null;
  changeDate: string | null;
  changeNote: string | null;
  severity: AgentSeverity;
}

export interface AgentDashboard {
  periodStart: string;
  periodEnd: string;
  previousStart: string;
  previousEnd: string;
  summary: {
    totalCostUsd: number;
    previousCostUsd: number;
    totalRequests: number;
    totalErrors: number;
    overallErrorRate: number | null;
    budgetOver90Count: number;
    agentCount: number;
  };
  briefing: {
    headline: string;
    insights: AgentInsight[];
  };
  agents: AgentDashboardRow[];
}

export const WIDGET_IDS = {
  totalCost: 'widget-total-cost',
  totalRequests: 'widget-total-requests',
  errorRate: 'widget-error-rate',
  budgetWatch: 'widget-budget-watch',
  blueprint: 'widget-blueprint',
  agents: 'widget-agents',
} as const;

export function getAgentDashboard(): Promise<AgentDashboard> {
  return apiGet<AgentDashboard>('/api/agents/dashboard');
}
