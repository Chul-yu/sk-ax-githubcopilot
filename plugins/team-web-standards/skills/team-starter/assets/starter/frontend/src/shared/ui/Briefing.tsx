import { useId } from 'react';
import type { ReactNode } from 'react';
import { Skeleton } from './Skeleton';
import type { WidgetState } from './Widget';

/** Briefing vocabulary (team-design T3): risks first, then what went well, then context. */
export type InsightSeverity = 'alert' | 'warn' | 'good' | 'info';

export const INSIGHT_LABELS: Readonly<Record<InsightSeverity, string>> = {
  alert: '위험',
  warn: '주의',
  good: '개선',
  info: '참고',
};

const INSIGHT_SHAPES: Readonly<Record<InsightSeverity, string>> = {
  alert: '▲',
  warn: '◆',
  good: '✓',
  info: '●',
};

const INSIGHT_ORDER: ReadonlyArray<InsightSeverity> = ['alert', 'warn', 'good', 'info'];

/** One insight as the server computes it (app.insights.InsightRead). */
export interface Insight {
  id: string;
  severity: InsightSeverity;
  /** What changed, with the number: "영업 비용이 기간 예산의 116.4%". */
  title: string;
  /** Against what, and how much: the comparison sentence. */
  detail: string;
  /** Why: the biggest contributor or the change event near it. */
  cause?: string | null;
  /** What to do, starting with a verb. */
  action?: string | null;
  /** Id of the widget that shows the proof; rendered as "근거 보기" link. */
  evidence?: string | null;
}

export interface InsightBadgeProps {
  severity: InsightSeverity;
}

/** Insight severity as color + shape + word. */
export function InsightBadge({ severity }: InsightBadgeProps) {
  return (
    <span className={`ct-insight-badge ct-insight-badge--${severity}`}>
      <span aria-hidden="true">{INSIGHT_SHAPES[severity]}</span>
      {INSIGHT_LABELS[severity]}
    </span>
  );
}

export interface InsightCardProps {
  insight: Insight;
  /** Link text for the evidence widget. */
  evidenceLabel?: string;
}

/** What changed → why → what to do → proof (team-design T2, T4). */
export function InsightCard({ insight, evidenceLabel = '근거 보기' }: InsightCardProps) {
  const titleId = useId();
  return (
    <article className={`ct-insight ct-insight--${insight.severity}`} aria-labelledby={titleId}>
      <header className="ct-insight__header">
        <InsightBadge severity={insight.severity} />
        <h3 id={titleId} className="ct-insight__title">
          {insight.title}
        </h3>
      </header>
      <p className="ct-insight__detail">{insight.detail}</p>
      {insight.cause || insight.action ? (
        <dl className="ct-insight__facts">
          {insight.cause ? (
            <div>
              <dt>원인</dt>
              <dd>{insight.cause}</dd>
            </div>
          ) : null}
          {insight.action ? (
            <div>
              <dt>조치</dt>
              <dd>{insight.action}</dd>
            </div>
          ) : null}
        </dl>
      ) : null}
      {insight.evidence ? (
        <a className="ct-insight__evidence" href={`#${insight.evidence}`}>
          {evidenceLabel}
          <span aria-hidden="true"> →</span>
        </a>
      ) : null}
    </article>
  );
}

export interface BriefingProps {
  /** Mono label such as "00 · BRIEFING". */
  kicker?: string;
  title?: string;
  /** One sentence for the whole period: the first thing a person reads. */
  headline?: ReactNode;
  /** Optional dashboard metrics between the headline and the ranked insights. */
  overview?: ReactNode;
  /** Period and comparison period, in mono. */
  meta?: ReactNode;
  insights: ReadonlyArray<Insight>;
  state?: WidgetState;
  /** Shown in the error state. */
  message?: string;
  /** Shown when there is nothing to report. */
  emptyText?: string;
}

/** Control tower top band: headline, severity counts, then ranked insight cards (team-design T1). */
export function Briefing({
  kicker = '00 · BRIEFING',
  title = '오늘의 briefing',
  headline,
  overview,
  meta,
  insights,
  state = 'ready',
  message,
  emptyText = '기준을 넘은 지표와 위험한 변화가 없습니다.',
}: BriefingProps) {
  const titleId = useId();
  const counts = INSIGHT_ORDER.map((severity) => ({
    severity,
    count: insights.filter((insight) => insight.severity === severity).length,
  })).filter((item) => item.count > 0);

  return (
    <section className={overview ? 'ct-briefing ct-briefing--overview' : 'ct-briefing'} aria-labelledby={titleId} aria-busy={state === 'loading' ? true : undefined}>
      <header className="ct-briefing__header">
        <div>
          <p className="ct-kicker">{kicker}</p>
          <h2 id={titleId} className="ct-briefing__title">
            {title}
          </h2>
        </div>
        {meta ? <p className="ct-briefing__meta">{meta}</p> : null}
      </header>

      {state === 'ready' && headline ? <p className="ct-briefing__headline">{headline}</p> : null}
      {overview}

      {state === 'loading' ? (
        <Skeleton label="briefing 불러오는 중" lines={4} />
      ) : state === 'error' ? (
        <p className="ct-widget__error" role="alert">
          {message ?? 'briefing을 불러오지 못했습니다.'}
        </p>
      ) : (
        <>
          {counts.length > 0 ? (
            <ul className="ct-briefing__counts" aria-label="insight 수">
              {counts.map((item) => (
                <li key={item.severity} className={`ct-briefing__count ct-briefing__count--${item.severity}`}>
                  {INSIGHT_LABELS[item.severity]} <span className="ct-figure">{item.count}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {insights.length > 0 ? (
            <ol className="ct-briefing__insights">
              {insights.map((insight) => (
                <li key={insight.id}>
                  <InsightCard insight={insight} />
                </li>
              ))}
            </ol>
          ) : (
            <p className="ct-briefing__empty">{emptyText}</p>
          )}
        </>
      )}
    </section>
  );
}
