import { ControlTower } from '../features/agents/ControlTower';
import { AppShell } from '../shared/ui';

export function App() {
  return (
    <AppShell
      appName="Agent Control Tower"
      description="사내 AI agent 운영의 아침 화면: 무슨 일이 있었고, 왜 그런지, 지금 무엇을 할지."
      environment="SAMPLE DATA"
      width="wide"
      navigation={[
        { label: '개요', href: '#main-content' },
        { label: '비용 분석', href: '#widget-blueprint' },
        { label: 'Agent 현황', href: '#widget-agents' },
      ]}
    >
      <ControlTower />
    </AppShell>
  );
}
