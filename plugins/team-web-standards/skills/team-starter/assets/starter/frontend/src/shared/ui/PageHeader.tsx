import { useId } from 'react';
import type { ReactNode } from 'react';

export interface PageHeaderProps {
  /** Mono label above the title, formatted as "01 · AREA". */
  kicker?: string;
  title: string;
  summary?: ReactNode;
  actions?: ReactNode;
  /** Overview content beside the title on wide screens, usually a StatGroup. */
  aside?: ReactNode;
}

/** Overview band: the first region of every screen (team-design P1). */
export function PageHeader({ kicker, title, summary, actions, aside }: PageHeaderProps) {
  const titleId = useId();
  const classes = ['ct-page-header', 'ct-blueprint', aside ? 'ct-page-header--with-aside' : ''].filter(Boolean).join(' ');
  return (
    <section className={classes} aria-labelledby={titleId}>
      <div>
        {kicker ? <p className="ct-kicker">{kicker}</p> : null}
        <h2 id={titleId} className="ct-page-header__title">
          {title}
        </h2>
        {summary ? <p className="ct-page-header__summary">{summary}</p> : null}
        {actions ? <div className="ct-page-header__actions">{actions}</div> : null}
      </div>
      {aside ? <div>{aside}</div> : null}
    </section>
  );
}
