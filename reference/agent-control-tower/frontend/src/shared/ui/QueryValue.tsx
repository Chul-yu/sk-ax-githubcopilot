import { changeBetween } from './format';
import { SeverityBadge } from './SeverityBadge';
import { severityOf } from './severity';
import type { Severity, Thresholds } from './severity';
import { Widget } from './Widget';
import type { WidgetSpan, WidgetState } from './Widget';

export interface QueryValueProps {
  title: string;
  value: number | null | undefined;
  format: (value: number) => string;
  /** Same metric for the previous period of equal length. */
  previous?: number | null;
  /** Which direction is an improvement. Cost and error rate: "down". */
  goodDirection?: 'up' | 'down' | 'neutral';
  thresholds?: Thresholds;
  /** Daily values for the background sparkline, oldest first. */
  trend?: ReadonlyArray<number>;
  info?: string;
  span?: WidgetSpan;
  state?: WidgetState;
  message?: string;
}

export interface SparklineProps {
  values: ReadonlyArray<number>;
}

/** Decorative trend line; the number and its change carry the meaning. */
export function Sparkline({ values }: SparklineProps) {
  if (values.length < 2) {
    return null;
  }
  const max = Math.max(...values);
  const min = Math.min(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 100;
    const y = 26 - ((value - min) / span) * 24;
    return `${x.toFixed(2)},${y.toFixed(2)}`;
  });
  return (
    <svg className="ct-spark" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path className="ct-spark__area" d={`M0,28 L${points.join(' L')} L100,28 Z`} />
      <polyline className="ct-spark__line" points={points.join(' ')} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

const DIRECTION_WORDS = { up: '증가', down: '감소', flat: '변화 없음' } as const;

/** One headline figure with its change and threshold state (Datadog Query Value). */
export function QueryValue({
  title,
  value,
  format,
  previous,
  goodDirection = 'neutral',
  thresholds,
  trend,
  info,
  span = 3,
  state = 'ready',
  message,
}: QueryValueProps) {
  const severity: Severity | undefined = thresholds ? severityOf(value, thresholds) : undefined;
  const change = changeBetween(value, previous);
  const tone =
    change.direction === 'up' || change.direction === 'down'
      ? goodDirection === 'neutral'
        ? 'neutral'
        : (change.direction === 'up') === (goodDirection === 'up')
          ? 'good'
          : 'bad'
      : 'neutral';
  const arrow = change.direction === 'up' ? '▲' : change.direction === 'down' ? '▼' : '';
  const classes = ['ct-widget--value', severity && severity !== 'nodata' ? `ct-widget--${severity}` : ''].filter(Boolean).join(' ');

  return (
    <Widget title={title} info={info} span={span} state={state} message={message} className={classes}>
      <div className="ct-qv">
        <p className="ct-qv__value ct-figure">{typeof value === 'number' ? format(value) : '—'}</p>
        <div className="ct-qv__row">
          {previous !== undefined ? (
            <p className={`ct-qv__delta ct-qv__delta--${tone}`}>
              {change.direction === 'none' ? (
                '이전 기간 데이터 없음'
              ) : (
                <>
                  {arrow ? <span aria-hidden="true">{arrow} </span> : null}
                  {change.direction === 'flat' ? DIRECTION_WORDS.flat : `${change.text} ${DIRECTION_WORDS[change.direction]}`}{' '}
                  <span className="ct-qv__base">vs 이전 기간</span>
                </>
              )}
            </p>
          ) : null}
          {severity === 'warn' || severity === 'alert' ? <SeverityBadge severity={severity} /> : null}
        </div>
        {trend ? <Sparkline values={trend} /> : null}
      </div>
    </Widget>
  );
}
