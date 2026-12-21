import type { ReactNode } from 'react';

export type StatusKind = 'loading' | 'empty' | 'error' | 'success';

export interface StatusMessageProps {
  kind: StatusKind;
  children: ReactNode;
}

export function StatusMessage({ kind, children }: StatusMessageProps) {
  return (
    <div
      className={`ct-status ct-status--${kind}`}
      role={kind === 'error' ? 'alert' : 'status'}
      aria-busy={kind === 'loading' ? true : undefined}
    >
      {children}
    </div>
  );
}
