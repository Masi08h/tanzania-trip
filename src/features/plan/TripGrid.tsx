import type { CSSProperties } from 'react';
import { longDate } from '../../lib/dates';
import { tripWeeks } from '../../lib/calendarGrid';
import { daySummary, eventsOn, routeOf, stopOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';

const bands = ['#bfe3dd', '#fbd9b0', '#cfdcf7', '#dfe8b8', '#f3cfd8'];

/** The whole trip on one page: a row per week, with a coloured band for each destination. */
export function TripGrid({ today, onOpenDay }: { today: string; onOpenDay: (date: string) => void }) {
  const trip = useTrip();
  const route = routeOf(trip.stops);

  return (
    <div className="trip-grid">
      <div className="week names" aria-hidden="true">{['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((name) => <span key={name}>{name}</span>)}</div>
      {tripWeeks(trip).map((week) => (
        <div key={week[0]} className="week">
          {week.map((date, index) => {
            const stop = stopOn(trip, date);
            const events = eventsOn(trip, date);
            const { planned, missing } = daySummary(events);
            const isStart = index === 0 || stopOn(trip, week[index - 1])?.id !== stop?.id;
            const isShort = isStart && (index === 6 || stopOn(trip, week[index + 1])?.id !== stop?.id);
            const plans = events.filter((event) => event.kind === 'plan');
            if (!stop && !events.length) return <span key={date} className="cell off">{Number(date.slice(8))}</span>;
            return (
              <button
                key={date}
                className={`cell ${date === today ? 'today' : ''}`}
                style={{ '--band': stop && bands[route.indexOf(stop) % bands.length] } as CSSProperties}
                aria-label={[longDate(date), stop?.name, planned, missing].filter(Boolean).join('. ')}
                onClick={() => onOpenDay(date)}
              >
                <span className="cell-date">{Number(date.slice(8))}</span>
                <span className={`band ${isShort ? 'short' : isStart ? 'start' : ''}`}>{isStart && stop?.name}</span>
                <span className="cell-plans">{plans.map((event) => <span key={event.id}>{event.title}</span>)}</span>
                <span className="cell-meals">{events.filter((event) => event.slot).map((event) => <span key={event.id} className={event.meal ? 'full' : ''} />)}</span>
              </button>
            );
          })}
        </div>
      ))}
      <p className="sub legend meal-legend"><span className="cell-meals"><span className="full" /></span> Meal picked <span className="cell-meals"><span /></span> Still to pick</p>
    </div>
  );
}
