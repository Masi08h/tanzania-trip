import { mediumDate } from '../../lib/dates';
import type { DayEvent } from '../../lib/itinerary';
import { nameOf } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface DayTimelineProps {
  date: string;
  events: DayEvent[];
  /** The time now, or null when the day shown isn't today. */
  nowTime: string | null;
  onOpen: (event: DayEvent) => void;
}

export function DayTimeline({ date, events, nowTime, onOpen }: DayTimelineProps) {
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
              <span className={isNext ? `big ${event.kind}` : 'time'}>{event.label ?? (event.time || 'Any time')}</span>
              {isNext && <span className="pill">Next</span>}
              {!isNext && <EventTitle event={event} />}
              <EventAction event={event} date={date} onOpen={() => onOpen(event)} />
            </div>
            {isNext && <div className="lead"><EventTitle event={event} /></div>}
          </li>
        );
      })}
    </ol>
  );
}

function EventTitle({ event }: { event: DayEvent }) {
  const trip = useTrip();
  const chosenBy = event.meal && nameOf(trip, event.meal.chosenBy);
  return (
    <span className="event-title">
      {event.kind === 'meal' && !event.meal ? <span className="sub">{event.title}</span> : event.title}
      {chosenBy && <span className="sub by">Chosen by {chosenBy}</span>}
    </span>
  );
}

function EventAction({ event, date, onOpen }: { event: DayEvent; date: string; onOpen: () => void }) {
  if (event.kind === 'plan') return <button className="btn quiet event-edit" aria-label={`Edit ${event.title}`} onClick={onOpen}>Edit</button>;
  const label = `${event.label!.toLowerCase()} for ${mediumDate(date)}`;
  return event.meal ? (
    <button className="btn quiet event-edit" aria-label={`Change ${label}`} onClick={onOpen}>Change</button>
  ) : (
    <button className="btn event-edit" aria-label={`Choose ${label}`} onClick={onOpen}>Choose</button>
  );
}
