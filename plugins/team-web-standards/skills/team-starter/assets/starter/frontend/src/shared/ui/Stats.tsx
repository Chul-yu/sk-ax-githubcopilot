import type { ReactNode } from 'react';

export interface StatGroupProps {
  /** Accessible name for the group, such as "사용 현황". */
  label: string;
  children: ReactNode;
}

/** Key figures as a description list so screen readers announce "label: value". */
export function StatGroup({ label, children }: StatGroupProps) {
  return (
    <dl className="ct-stats" aria-label={label}>
      {children}
    </dl>
  );
}

export interface StatProps {
  label: string;
  /** Use "—" when the value is not known yet, so it is not mistaken for zero. */
  value: ReactNode;
  hint?: string;
}

export function Stat({ label, value, hint }: StatProps) {
  return (
    <div className="ct-stat">
      <dt className="ct-stat__label">{label}</dt>
      <dd className="ct-stat__value ct-figure">{value}</dd>
      {hint ? <dd className="ct-stat__hint">{hint}</dd> : null}
    </div>
  );
}
