import { formatDay } from './format';

/** A change event: deploy, model change, quota, incident, permission change, policy. */
export interface ChangeEvent {
  id: string;
  /** ISO date (YYYY-MM-DD). */
  date: string;
  /** Short type word shown as a tag: "배포", "장애". */
  typeLabel: string;
  title: string;
  /** Department, agent, or model the event is about. */
  target?: string | null;
  /** Tone of the tag: incidents and revocations are "alert", quota and policy are "warn". */
  tone?: 'alert' | 'warn' | 'info';
}

export interface EventStreamProps {
  label: string;
  /** Newest first is the usual order. */
  events: ReadonlyArray<ChangeEvent>;
  emptyText?: string;
  /** Scroll inside the widget past this height (px) instead of growing the page. */
  maxHeight?: number;
}

/** Event stream widget (team-design T6): the "why" next to the charts. */
export function EventStream({ label, events, emptyText = '이 기간에 변경 이벤트가 없습니다.', maxHeight }: EventStreamProps) {
  if (events.length === 0) {
    return <p className="ct-widget__nodata">{emptyText}</p>;
  }
  return (
    <ol className="ct-events" aria-label={label} style={maxHeight ? { maxHeight, overflowY: 'auto' } : undefined}>
      {events.map((event) => (
        <li key={event.id} className={`ct-events__item ct-events__item--${event.tone ?? 'info'}`}>
          <time className="ct-events__date ct-figure" dateTime={event.date}>
            {formatDay(event.date)}
          </time>
          <span className={`ct-events__type ct-events__type--${event.tone ?? 'info'}`}>{event.typeLabel}</span>
          <span className="ct-events__title">{event.title}</span>
          {event.target ? <span className="ct-events__target ct-meta">{event.target}</span> : null}
        </li>
      ))}
    </ol>
  );
}
