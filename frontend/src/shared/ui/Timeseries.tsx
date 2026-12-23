import type { KeyboardEvent, PointerEvent } from 'react';
import { useSyncedCursor } from './cursor';
import { formatDay } from './format';
import { useElementWidth } from './useElementWidth';

export interface TimeseriesSeries {
  id: string;
  label: string;
  /** One value per x; null means "no data", which is not drawn as zero. */
  values: ReadonlyArray<number | null>;
  /** Categorical color 1–8. Use the same index for the same entity on every chart. */
  color?: number;
}

export interface TimeseriesThreshold {
  value: number;
  label: string;
  severity: 'warn' | 'alert';
}

/** A change event drawn as a vertical marker on its date (team-design T6). */
export interface TimeseriesEvent {
  /** ISO date (YYYY-MM-DD); events outside x are not drawn. */
  date: string;
  label: string;
  tone?: 'alert' | 'warn' | 'info';
}

/**
 * line: rates and comparisons (default). area: one volume. bars: counts.
 * stacked-bars: parts that add up to a total; never stack rates or percentages.
 */
export type TimeseriesKind = 'line' | 'area' | 'bars' | 'stacked-bars';

export interface TimeseriesProps {
  /** Accessible name of the chart. */
  label: string;
  /** ISO dates (YYYY-MM-DD), oldest first. */
  x: ReadonlyArray<string>;
  series: ReadonlyArray<TimeseriesSeries>;
  kind?: TimeseriesKind;
  format: (value: number) => string;
  /** Dashed reference lines; points beyond them are marked on line and area charts. */
  thresholds?: ReadonlyArray<TimeseriesThreshold>;
  height?: number;
  /** Value shown next to each legend entry. */
  legendValue?: 'sum' | 'avg' | 'last' | 'max';
  /** Change events (deploys, incidents, quota changes) marked on their dates. */
  events?: ReadonlyArray<TimeseriesEvent>;
}

const MARGIN = { top: 14, right: 12, bottom: 22, left: 52 };
const LEGEND_WORDS = { sum: '합계', avg: '평균', last: '마지막', max: '최대' } as const;

const isValue = (value: number | null | undefined): value is number => typeof value === 'number' && Number.isFinite(value);

/** 1, 2, 2.5, 5 × 10^k: readable axis steps. */
export function niceStep(raw: number): number {
  if (!(raw > 0)) {
    return 1;
  }
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 2.5 ? 2.5 : fraction <= 5 ? 5 : 10;
  return nice * power;
}

/** Ticks from 0 to the first nice value at or above max. */
export function axisTicks(max: number, count = 4): number[] {
  const step = niceStep(max / count);
  const steps = Math.max(1, Math.ceil(max / step - 1e-9));
  return Array.from({ length: steps + 1 }, (_, index) => Number((index * step).toPrecision(12)));
}

function aggregate(values: ReadonlyArray<number | null>, mode: NonNullable<TimeseriesProps['legendValue']>): number | undefined {
  const present = values.filter(isValue);
  if (present.length === 0) {
    return undefined;
  }
  switch (mode) {
    case 'sum':
      return present.reduce((sum, value) => sum + value, 0);
    case 'avg':
      return present.reduce((sum, value) => sum + value, 0) / present.length;
    case 'max':
      return Math.max(...present);
    default:
      return present[present.length - 1];
  }
}

function worstThreshold(value: number | null | undefined, thresholds: ReadonlyArray<TimeseriesThreshold>): TimeseriesThreshold | undefined {
  if (!isValue(value)) {
    return undefined;
  }
  const breached = thresholds.filter((threshold) => value > threshold.value);
  return breached.find((threshold) => threshold.severity === 'alert') ?? breached[0];
}

/** Time series as SVG with axis, thresholds, shared cursor, legend, and a data-table fallback. */
export function Timeseries({
  label,
  x,
  series,
  kind = 'line',
  format,
  thresholds = [],
  height = 220,
  legendValue = 'sum',
  events = [],
}: TimeseriesProps) {
  const [ref, width] = useElementWidth<HTMLDivElement>(640);
  const cursor = useSyncedCursor();
  const count = x.length;

  if (count === 0 || series.length === 0) {
    return <p className="ct-widget__nodata">데이터 없음</p>;
  }

  const colorOf = (item: TimeseriesSeries, index: number) => item.color ?? (index % 8) + 1;
  const stacked = kind === 'stacked-bars';
  const totals = x.map((_, index) => series.reduce((sum, item) => sum + (item.values[index] ?? 0), 0));
  const dataMax = stacked ? Math.max(0, ...totals) : Math.max(0, ...series.flatMap((item) => item.values.filter(isValue)));
  const thresholdMax = Math.max(0, ...thresholds.map((threshold) => threshold.value * 1.2));
  const ticks = axisTicks(Math.max(dataMax, thresholdMax) || 1);
  const top = ticks[ticks.length - 1];

  const innerWidth = Math.max(width - MARGIN.left - MARGIN.right, 40);
  const innerHeight = height - MARGIN.top - MARGIN.bottom;
  const band = innerWidth / count;
  const xAt = (index: number) => MARGIN.left + band * (index + 0.5);
  const yAt = (value: number) => MARGIN.top + innerHeight - (value / top) * innerHeight;
  const baseline = MARGIN.top + innerHeight;

  const labelEvery = Math.ceil(count / Math.max(2, Math.floor(innerWidth / 56)));
  const active = cursor.x === null ? -1 : x.indexOf(cursor.x);

  const segments = (values: ReadonlyArray<number | null>) => {
    const result: Array<Array<[number, number]>> = [];
    let current: Array<[number, number]> = [];
    values.forEach((value, index) => {
      if (isValue(value)) {
        current.push([xAt(index), yAt(value)]);
      } else if (current.length > 0) {
        result.push(current);
        current = [];
      }
    });
    if (current.length > 0) {
      result.push(current);
    }
    return result;
  };

  const point = ([px, py]: [number, number]) => `${px.toFixed(1)},${py.toFixed(1)}`;

  const moveTo = (index: number | null) => cursor.setX(index === null ? null : x[index]);

  const handlePointer = (event: PointerEvent<SVGRectElement>) => {
    const box = event.currentTarget.ownerSVGElement?.getBoundingClientRect();
    if (!box || box.width === 0) {
      return;
    }
    const px = ((event.clientX - box.left) * width) / box.width;
    moveTo(Math.min(count - 1, Math.max(0, Math.floor((px - MARGIN.left) / band))));
  };

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const keys: Record<string, () => number | null> = {
      ArrowLeft: () => (active < 0 ? count - 1 : Math.max(0, active - 1)),
      ArrowRight: () => (active < 0 ? count - 1 : Math.min(count - 1, active + 1)),
      Home: () => 0,
      End: () => count - 1,
      Escape: () => null,
    };
    const next = keys[event.key];
    if (next) {
      event.preventDefault();
      moveTo(next());
    }
  };

  const markers = events
    .map((event) => ({ ...event, index: x.indexOf(event.date) }))
    .filter((event) => event.index >= 0);
  const eventsOn = (date: string) => markers.filter((event) => event.date === date);

  const barGroup = band * 0.72;
  const tooltipOnRight = active >= 0 && xAt(active) < width / 2;

  return (
    <div className="ct-ts" ref={ref}>
      <div
        className="ct-ts__plot"
        role="group"
        aria-label={`${label}. 좌우 화살표 키로 날짜별 값을 봅니다.`}
        tabIndex={0}
        onKeyDown={handleKey}
        onBlur={() => moveTo(null)}
      >
        <svg className="ct-ts__svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label}>
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                className={tick === 0 ? 'ct-ts__baseline' : 'ct-ts__gridline'}
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={yAt(tick)}
                y2={yAt(tick)}
              />
              <text className="ct-ts__tick" x={MARGIN.left - 8} y={yAt(tick) + 3} textAnchor="end">
                {format(tick)}
              </text>
            </g>
          ))}

          {x.map((date, index) =>
            (count - 1 - index) % labelEvery === 0 ? (
              <text key={date} className="ct-ts__tick" x={xAt(index)} y={height - 6} textAnchor="middle">
                {formatDay(date)}
              </text>
            ) : null,
          )}

          {kind === 'bars' || stacked
            ? series.map((item, seriesIndex) => (
                <g key={item.id} className={`ct-series-${colorOf(item, seriesIndex)}`}>
                  {item.values.map((value, index) => {
                    if (!isValue(value) || value <= 0) {
                      return null;
                    }
                    const below = stacked ? series.slice(0, seriesIndex).reduce((sum, other) => sum + (other.values[index] ?? 0), 0) : 0;
                    const barWidth = stacked ? barGroup : barGroup / series.length;
                    const left = stacked ? xAt(index) - barGroup / 2 : xAt(index) - barGroup / 2 + seriesIndex * barWidth;
                    const y1 = yAt(below + value);
                    return (
                      <rect
                        key={x[index]}
                        className="ct-ts__bar"
                        x={left}
                        y={y1}
                        width={Math.max(1, barWidth - 1)}
                        height={Math.max(0, yAt(below) - y1)}
                      />
                    );
                  })}
                </g>
              ))
            : series.map((item, seriesIndex) => (
                <g key={item.id} className={`ct-series-${colorOf(item, seriesIndex)}`}>
                  {segments(item.values).map((segment) => (
                    <g key={segment[0][0]}>
                      {kind === 'area' ? (
                        <path
                          className="ct-ts__area"
                          d={`M${segment[0][0].toFixed(1)},${baseline} L${segment.map(point).join(' L')} L${segment[segment.length - 1][0].toFixed(1)},${baseline} Z`}
                        />
                      ) : null}
                      <path className="ct-ts__line" d={`M${segment.map(point).join(' L')}`} />
                    </g>
                  ))}
                  {thresholds.length > 0
                    ? item.values.map((value, index) => {
                        const breach = worstThreshold(value, thresholds);
                        return breach && isValue(value) ? (
                          <circle
                            key={x[index]}
                            className={`ct-ts__breach ct-ts__breach--${breach.severity}`}
                            cx={xAt(index)}
                            cy={yAt(value)}
                            r={4}
                            data-breach={x[index]}
                          />
                        ) : null;
                      })
                    : null}
                </g>
              ))}

          {thresholds.map((threshold) => (
            <g key={`${threshold.label}-${threshold.value}`}>
              <line
                className={`ct-ts__threshold ct-ts__threshold--${threshold.severity}`}
                x1={MARGIN.left}
                x2={width - MARGIN.right}
                y1={yAt(threshold.value)}
                y2={yAt(threshold.value)}
              />
              <text
                className={`ct-ts__threshold-label ct-ts__threshold-label--${threshold.severity}`}
                x={width - MARGIN.right}
                y={yAt(threshold.value) - 4}
                textAnchor="end"
              >
                {threshold.label}
              </text>
            </g>
          ))}

          {markers.map((event) => (
            <g key={`${event.date}-${event.label}`} className={`ct-ts__event ct-ts__event--${event.tone ?? 'info'}`} data-event={event.date}>
              <title>{`${event.date} ${event.label}`}</title>
              <line className="ct-ts__event-line" x1={xAt(event.index)} x2={xAt(event.index)} y1={MARGIN.top} y2={baseline} />
              <path
                className="ct-ts__event-flag"
                d={`M${xAt(event.index) - 4},${MARGIN.top - 8} h8 v5 l-4,4 l-4,-4 Z`}
              />
            </g>
          ))}

          {active >= 0 ? <line className="ct-ts__crosshair" x1={xAt(active)} x2={xAt(active)} y1={MARGIN.top} y2={baseline} /> : null}

          <rect
            className="ct-ts__overlay"
            x={MARGIN.left}
            y={MARGIN.top}
            width={innerWidth}
            height={innerHeight}
            onPointerMove={handlePointer}
            onPointerLeave={() => moveTo(null)}
          />
        </svg>

        {active >= 0 ? (
          <div
            className="ct-ts__tooltip"
            style={tooltipOnRight ? { left: xAt(active) + 12 } : { right: width - xAt(active) + 12 }}
          >
            <p className="ct-ts__tooltip-date">{x[active]}</p>
            {eventsOn(x[active]).map((event) => (
              <p key={event.label} className={`ct-ts__tooltip-event ct-ts__tooltip-event--${event.tone ?? 'info'}`}>
                <span aria-hidden="true">▼ </span>
                {event.label}
              </p>
            ))}
            <ul>
              {series.map((item, seriesIndex) => {
                const breach = kind === 'line' || kind === 'area' ? worstThreshold(item.values[active], thresholds) : undefined;
                const value = item.values[active];
                return (
                  <li key={item.id} className={`ct-series-${colorOf(item, seriesIndex)}`}>
                    <span className="ct-swatch" aria-hidden="true" />
                    {item.label}
                    <span className="ct-figure">
                      {isValue(value) ? format(value) : '데이터 없음'}
                      {breach ? ` · ${breach.label} 초과` : ''}
                    </span>
                  </li>
                );
              })}
              {stacked ? (
                <li>
                  <span>합계</span>
                  <span className="ct-figure">{format(totals[active])}</span>
                </li>
              ) : null}
            </ul>
          </div>
        ) : null}
      </div>

      <ul className="ct-legend ct-ts__legend" aria-label={`${label} 범례`}>
        {series.map((item, seriesIndex) => {
          const value = aggregate(item.values, legendValue);
          return (
            <li key={item.id} className={`ct-series-${colorOf(item, seriesIndex)}`}>
              <span className="ct-swatch" aria-hidden="true" />
              {item.label}
              <span className="ct-figure">
                {LEGEND_WORDS[legendValue]} {value === undefined ? '—' : format(value)}
              </span>
            </li>
          );
        })}
        {markers.length > 0 ? (
          <li className="ct-ts__legend-event">
            <span className="ct-ts__event-swatch" aria-hidden="true" />
            변경 이벤트
            <span className="ct-figure">{markers.length}건</span>
          </li>
        ) : null}
      </ul>

      <details className="ct-data-details">
        <summary>데이터 표 보기</summary>
        <div className="ct-table-wrap">
          <table className="ct-table">
            <caption className="ct-visually-hidden">{label}</caption>
            <thead>
              <tr>
                <th scope="col">날짜</th>
                {series.map((item) => (
                  <th key={item.id} scope="col" className="ct-num">
                    {item.label}
                  </th>
                ))}
                {stacked ? (
                  <th scope="col" className="ct-num">
                    합계
                  </th>
                ) : null}
                {markers.length > 0 ? <th scope="col">이벤트</th> : null}
              </tr>
            </thead>
            <tbody>
              {x.map((date, index) => (
                <tr key={date}>
                  <th scope="row">{date}</th>
                  {series.map((item) => {
                    const value = item.values[index];
                    return (
                      <td key={item.id} className="ct-num">
                        {isValue(value) ? format(value) : '—'}
                      </td>
                    );
                  })}
                  {stacked ? <td className="ct-num">{format(totals[index])}</td> : null}
                  {markers.length > 0 ? (
                    <td>
                      {eventsOn(date)
                        .map((event) => event.label)
                        .join(', ')}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
