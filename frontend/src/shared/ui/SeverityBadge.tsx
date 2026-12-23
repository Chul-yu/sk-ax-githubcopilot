import type { ReactNode } from 'react';
import { SEVERITY_LABELS } from './severity';
import type { Severity } from './severity';

const SHAPES: Readonly<Record<Severity, string>> = {
  ok: '●',
  warn: '◆',
  alert: '▲',
  nodata: '○',
};

export interface SeverityBadgeProps {
  severity: Severity;
  /** Replaces the default word ("정상", "주의", "위험", "데이터 없음"). */
  children?: ReactNode;
}

/** Severity as color + shape + word, so it never relies on color alone. */
export function SeverityBadge({ severity, children }: SeverityBadgeProps) {
  return (
    <span className={`ct-sev ct-sev--${severity}`}>
      <span className="ct-sev__icon" aria-hidden="true">
        {SHAPES[severity]}
      </span>
      {children ?? SEVERITY_LABELS[severity]}
    </span>
  );
}
