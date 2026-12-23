import { AppShell } from '../shared/ui';
import { AgentControlTowerPage } from '../features/agents/AgentControlTowerPage';
import { WIDGET_IDS } from '../features/agents/api';

export function App() {
  return (
    <AppShell
      appName="Agent Control Tower"
      description="사내 AI agent 운영 현황과 우선 조치를 확인합니다."
      environment="SAMPLE DATA"
      width="wide"
      navigation={[
        { label: '개요', href: '#main-content' },
        { label: '비용 분석', href: `#${WIDGET_IDS.blueprint}` },
        { label: 'Agent 현황', href: `#${WIDGET_IDS.agents}` },
      ]}
    >
      <AgentControlTowerPage />
    </AppShell>
  );
}
