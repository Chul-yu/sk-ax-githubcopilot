import { apiGet } from '../../shared/api/client';
import type { Insight } from '../../shared/ui';

/** app.agents.schemas.AgentRead */
export interface AgentRow {
  id: string;
  name: string;
  department: string;
  model: string;
  modelTier: string;
  requests: number;
  errors: number;
  /** null when the agent had no requests: no data is not 0%. */
  errorRate: number | null;
  costUsd: number;
  prevCostUsd: number;
  budgetUsd: number;
  budgetRatio: number;
  status: 'alert' | 'warn' | 'ok';
  reasons: string[];
  change: string | null;
}

/** app.agents.schemas.KpisRead */
export interface Kpis {
  totalCostUsd: number;
  prevCostUsd: number;
  totalRequests: number;
  errorRate: number | null;
  errorLimit: number;
  agentsOverWarn: number;
  agentCount: number;
}

/** app.agents.schemas.OverviewRead */
export interface Overview {
  periodStart: string;
  periodEnd: string;
  days: number;
  briefing: { headline: string; insights: Insight[] };
  kpis: Kpis;
  agents: AgentRow[];
}

export function fetchOverview(): Promise<Overview> {
  return apiGet<Overview>('/api/agents/overview');
}
