import { createContext, useContext, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

interface CursorValue {
  /** The x value (ISO date) under the pointer, or null. */
  x: string | null;
  setX: (x: string | null) => void;
}

const CursorContext = createContext<CursorValue | null>(null);

/** Shares the hovered date across every Timeseries inside it, so one cursor reads all charts. */
export function DashboardCursorProvider({ children }: { children: ReactNode }) {
  const [x, setX] = useState<string | null>(null);
  const value = useMemo(() => ({ x, setX }), [x]);
  return <CursorContext.Provider value={value}>{children}</CursorContext.Provider>;
}

/** The shared cursor inside DashboardCursorProvider, otherwise a cursor local to one chart. */
export function useSyncedCursor(): CursorValue {
  const shared = useContext(CursorContext);
  const [x, setX] = useState<string | null>(null);
  return shared ?? { x, setX };
}
