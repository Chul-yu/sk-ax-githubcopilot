import { useId } from 'react';
import type { ReactNode } from 'react';
import { Skeleton } from './Skeleton';

/** Columns out of 12. Timeseries need at least 4 (team-design D1). */
export type WidgetSpan = 2 | 3 | 4 | 6 | 8 | 12;
export type WidgetState = 'ready' | 'loading' | 'empty' | 'error';

export interface WidgetProps {
  /** Anchor for "근거 보기" links from the briefing and action list: "widget-budget". */
  id?: string;
  /** Sentence case, no unit, no group name: "일별 토큰 사용량". */
  title: string;
  /** Unit and scope in mono: "tokens · model별 · 일 단위". */
  subtitle?: string;
  /** What the figure means, how to read it, what to do about it. */
  info?: string;
  span?: WidgetSpan;
  state?: WidgetState;
  /** Shown in the error state. The empty state always says "데이터 없음". */
  message?: string;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

function WidgetBody({ title, state, message, children }: Pick<WidgetProps, 'title' | 'state' | 'message' | 'children'>) {
  if (state === 'loading') {
    return <Skeleton label={`${title} 불러오는 중`} lines={3} />;
  }
  if (state === 'empty') {
    return <p className="ct-widget__nodata">데이터 없음</p>;
  }
  if (state === 'error') {
    return (
      <p className="ct-widget__error" role="alert">
        {message ?? '데이터를 불러오지 못했습니다.'}
      </p>
    );
  }
  return <>{children}</>;
}

/** Widget chrome: title, unit, info, and the loading / no-data / error states. */
export function Widget({ id, title, subtitle, info, span = 6, state = 'ready', message, actions, className, children }: WidgetProps) {
  const titleId = useId();
  const classes = ['ct-widget', `ct-span-${span}`, className].filter(Boolean).join(' ');
  return (
    <section id={id} className={classes} aria-labelledby={titleId} aria-busy={state === 'loading' ? true : undefined}>
      <header className="ct-widget__header">
        <div>
          <div className="ct-widget__heading">
            <h3 id={titleId} className="ct-widget__title">
              {title}
            </h3>
            {info ? (
              <span className="ct-widget__info" role="img" aria-label={`설명: ${info}`} title={info}>
                i
              </span>
            ) : null}
          </div>
          {subtitle ? <p className="ct-widget__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="ct-widget__actions">{actions}</div> : null}
      </header>
      <div className="ct-widget__body">
        <WidgetBody title={title} state={state} message={message}>
          {children}
        </WidgetBody>
      </div>
    </section>
  );
}

export interface WidgetGroupProps {
  /** Mono label such as "02 · USAGE". */
  kicker?: string;
  /** Title Case for groups is not used in Korean; keep it short: "사용량". */
  title: string;
  /** The question this group answers. */
  summary?: ReactNode;
  children: ReactNode;
}

/** Every widget lives in a titled group, ordered overview → detail (team-design D1). */
export function WidgetGroup({ kicker, title, summary, children }: WidgetGroupProps) {
  const titleId = useId();
  return (
    <section className="ct-group" aria-labelledby={titleId}>
      <header className="ct-group__header">
        {kicker ? <p className="ct-kicker">{kicker}</p> : null}
        <h2 id={titleId} className="ct-group__title">
          {title}
        </h2>
        {summary ? <p className="ct-group__summary">{summary}</p> : null}
      </header>
      <div className="ct-grid">{children}</div>
    </section>
  );
}
