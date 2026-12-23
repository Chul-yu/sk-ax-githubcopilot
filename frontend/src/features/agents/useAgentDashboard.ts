import { useCallback, useEffect, useState } from 'react';

import { getAgentDashboard } from './api';
import type { AgentDashboard } from './api';

export type AgentDashboardState =
  | { status: 'loading' }
  | { status: 'ready'; data: AgentDashboard }
  | { status: 'error'; message: string };

export function useAgentDashboard() {
  const [state, setState] = useState<AgentDashboardState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });

    void getAgentDashboard()
      .then((data) => {
        if (active) {
          setState({ status: 'ready', data });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          const message = error instanceof Error ? error.message : '대시보드를 불러오지 못했습니다.';
          setState({ status: 'error', message });
        }
      });

    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }, []);

  return { state, retry };
}
