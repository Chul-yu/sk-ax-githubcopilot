import type { ReactNode } from 'react';

export interface TemplateBarProps {
  /** Accessible name of the region. */
  label?: string;
  /** Right-aligned context, such as the data freshness: "데이터 기준 2026-11-30". */
  meta?: ReactNode;
  /** SegmentedControl, SelectField: every widget on the page must respond to them. */
  children: ReactNode;
}

/** Global controls pinned above the widgets (Datadog template variables + time selector). */
export function TemplateBar({ label = '대시보드 필터', meta, children }: TemplateBarProps) {
  return (
    <section className="ct-template-bar" aria-label={label}>
      <div className="ct-template-bar__controls">{children}</div>
      {meta ? <p className="ct-template-bar__meta">{meta}</p> : null}
    </section>
  );
}
