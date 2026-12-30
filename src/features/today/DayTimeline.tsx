import type { DayEvent } from '../../lib/itinerary';

interface DayTimelineProps {
  events: DayEvent[];
  /** The time now, or null when the day shown isn't today. */
  nowTime: string | null;
  onEdit: (id: string) => void;
}

export function DayTimeline({ events, nowTime, onEdit }: DayTimelineProps) {
  if (!events.length) return <p className="sub">Nothing planned yet.</p>;
  const next = nowTime === null ? undefined : events.find((event) => event.time >= nowTime);

  return (
    <ol className="timeline">
      {events.map((event) => {
        const isNext = event === next;
        const isPast = nowTime !== null && event.time !== '' && event.time < nowTime;
        return (
          <li key={event.id} className={`event ${isNext ? 'next' : isPast ? 'past' : ''}`}>
            <div className="row">
              <span className={isNext ? 'big' : 'time'}>{event.time || 'Any time'}</span>
              {isNext && <span className="pill">Next</span>}
              {!isNext && <span className="event-title">{event.title}</span>}
              {event.booked ? <span className="sub">Booked</span> : (
                <button className="btn quiet event-edit" aria-label={`Edit ${event.title}`} onClick={() => onEdit(event.id)}>Edit</button>
              )}
            </div>
            {isNext && <p className="lead">{event.title}</p>}
          </li>
        );
      })}
    </ol>
  );
}
