import type { ReactNode } from 'react';
import { SeverityBadge } from './SeverityBadge';
import type { Severity } from './severity';

export interface TopListItem {
  id: string;
  label: string;
  value: number;
  /** A reference such as a budget, drawn as a marker on the bar. */
  target?: number;
  /** Secondary text, such as "예산 대비 117%" or "토큰 52%". */
  detail?: ReactNode;
  /** warn and alert color the bar and add a badge. */
  severity?: Severity;
  /** Categorical color 1–8, matching the same entity on other charts. */
  color?: number;
}

export interface TopListProps {
  label: string;
  items: ReadonlyArray<TopListItem>;
  format: (value: number) => string;
  /** Show only the first N after sorting. */
  limit?: number;
}

/** Ranked bars, largest first (Datadog Top List). */
export function TopList({ label, items, format, limit }: TopListProps) {
  if (items.length === 0) {
    return <p className="ct-widget__nodata">데이터 없음</p>;
  }
  const sorted = [...items].sort((left, right) => right.value - left.value).slice(0, limit ?? items.length);
  const scale = Math.max(...sorted.map((item) => Math.max(item.value, item.target ?? 0)), 1);
  const percent = (value: number) => `${Math.min(100, (value / scale) * 100).toFixed(2)}%`;

  return (
    <ol className="ct-toplist" aria-label={label}>
      {sorted.map((item, index) => {
        const flagged = item.severity === 'warn' || item.severity === 'alert';
        return (
          <li key={item.id} className={`ct-toplist__item ct-series-${item.color ?? 1}`}>
            <span className="ct-toplist__rank ct-meta">{String(index + 1).padStart(2, '0')}</span>
            <span className="ct-toplist__label">{item.label}</span>
            <span className="ct-toplist__value ct-figure">{format(item.value)}</span>
            <span className="ct-toplist__track" aria-hidden="true">
              <span className={`ct-toplist__fill${flagged ? ` ct-toplist__fill--${item.severity}` : ''}`} style={{ width: percent(item.value) }} />
              {item.target !== undefined ? <span className="ct-toplist__target" style={{ left: percent(item.target) }} /> : null}
            </span>
            {item.detail || flagged ? (
              <span className="ct-toplist__detail">
                {flagged && item.severity ? <SeverityBadge severity={item.severity} /> : null}
                {item.detail}
              </span>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
