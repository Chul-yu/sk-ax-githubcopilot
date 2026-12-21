import { useEffect, useState } from 'react';
import { ApiError } from '../../shared/api/client';
import { fetchOverview } from './api';
import type { Overview } from './api';

export type OverviewState = { status: 'loading' } | { status: 'ready'; data: Overview } | { status: 'error'; message: string };

/** The control tower data, with loading and error states and a retry. */
export function useOverview() {
  const [state, setState] = useState<OverviewState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ status: 'loading' });
    fetchOverview()
      .then((data) => {
        if (active) {
          setState({ status: 'ready', data });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setState({ status: 'error', message: error instanceof ApiError ? error.message : '데이터를 불러오지 못했습니다.' });
        }
      });
    return () => {
      active = false;
    };
  }, [attempt]);

  return { state, retry: () => setAttempt((count) => count + 1) };
}
