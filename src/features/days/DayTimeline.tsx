import { mediumDate } from '../../lib/dates';
import type { DayEvent } from '../../lib/itinerary';
import { nameOf } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface DayTimelineProps {
  date: string;
  events: DayEvent[];
  /** The time now, or null when the day shown isn't today. */
  nowTime: string | null;
  /** Edits or chooses it. */
  onOpen: (event: DayEvent) => void;
  onOpenIdea: (ideaId: string) => void;
}

export function DayTimeline({ date, events, nowTime, onOpen, onOpenIdea }: DayTimelineProps) {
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
              {!isNext && <EventTitle event={event} onOpenIdea={onOpenIdea} />}
              <EventAction event={event} date={date} onOpen={() => onOpen(event)} />
            </div>
            {isNext && <div className="lead"><EventTitle event={event} onOpenIdea={onOpenIdea} /></div>}
          </li>
        );
      })}
    </ol>
  );
}

/** If it came from one of our ideas, tapping it shows the details. */
function EventTitle({ event, onOpenIdea }: { event: DayEvent; onOpenIdea: (ideaId: string) => void }) {
  const trip = useTrip();
  const chosenBy = event.meal && nameOf(trip, event.meal.chosenBy);
  const idea = trip.ideas.find((item) => item.id === event.ideaId);
  return (
    <span className="event-title">
      {event.kind === 'meal' && !event.meal ? <span className="sub">{event.title}</span>
        : idea ? <button className="text-link" onClick={() => onOpenIdea(idea.id)}>{event.title}</button>
        : event.title}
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
