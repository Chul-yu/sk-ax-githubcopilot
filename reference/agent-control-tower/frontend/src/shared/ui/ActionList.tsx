import { SeverityBadge } from './SeverityBadge';

/** One row of "지금 조치할 일" as the server computes it (app.insights.ActionItemRead). */
export interface ActionItem {
  id: string;
  severity: 'alert' | 'warn';
  /** The problem in a few words with its number: "영업 예산 116.4%". */
  title: string;
  /** Who or what: department, agent, model, or days. */
  target: string;
  /** Why it needs action now. */
  reason: string;
  /** The recommended next step, starting with a verb. */
  action: string;
  /** Id of the widget that shows the proof. */
  evidence?: string | null;
}

export interface ActionListProps {
  /** Accessible name of the list. */
  label: string;
  /** Already ranked: the most severe first (team-design T5). */
  items: ReadonlyArray<ActionItem>;
  emptyText?: string;
  /** Scroll inside the widget past this height (px) instead of growing the page. */
  maxHeight?: number;
}

/** Actionable items only, each with target, reason, and next step (team-design T5). */
export function ActionList({ label, items, emptyText = '지금 조치할 일이 없습니다.', maxHeight }: ActionListProps) {
  if (items.length === 0) {
    return (
      <p className="ct-actions__empty">
        <SeverityBadge severity="ok">정상</SeverityBadge> {emptyText}
      </p>
    );
  }
  return (
    <ol className="ct-actions" aria-label={label} style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}>
      {items.map((item) => (
        <li key={item.id} className={`ct-actions__item ct-actions__item--${item.severity}`}>
          <div className="ct-actions__head">
            <SeverityBadge severity={item.severity} />
            <span className="ct-actions__title">{item.title}</span>
            <span className="ct-actions__target ct-meta">{item.target}</span>
          </div>
          <p className="ct-actions__reason">{item.reason}</p>
          <p className="ct-actions__next">
            <span className="ct-actions__next-label">권장 조치</span> {item.action}
            {item.evidence ? (
              <>
                {' '}
                <a className="ct-actions__evidence" href={`#${item.evidence}`}>
                  근거 보기<span aria-hidden="true"> →</span>
                </a>
              </>
            ) : null}
          </p>
        </li>
      ))}
    </ol>
  );
}
