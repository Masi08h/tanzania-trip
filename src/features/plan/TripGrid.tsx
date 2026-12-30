import type { CSSProperties } from 'react';
import { Icon } from '../../components/Icon';
import { longDate } from '../../lib/dates';
import { tripWeeks } from '../../lib/calendarGrid';
import { isUnconfirmed } from '../../lib/gluten';
import { daySummary, eventsOn, routeOf, stopOn } from '../../lib/itinerary';
import type { Stop } from '../../data/types';
import { useTrip } from '../../state/TripContext';

/** Pale enough for dark text on top. */
const bands = ['#bfe3dd', '#fbd9b0', '#cfdcf7', '#dfe8b8', '#f3cfd8'];

/** The whole trip on one page: a row per week, with a coloured band for each destination. */
export function TripGrid({ today, onOpenDay }: { today: string; onOpenDay: (date: string) => void }) {
  const trip = useTrip();
  const route = routeOf(trip.stops);
  const bandOf = (stop: Stop) => ({ '--band': bands[route.indexOf(stop) % bands.length] }) as CSSProperties;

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
            // Too narrow for its name, which the key below gives.
            const isShort = isStart && (index === 6 || stopOn(trip, week[index + 1])?.id !== stop?.id);
            const unconfirmed = events.some((event) => isUnconfirmed(trip, event, date));
            const plans = events.filter((event) => event.kind === 'plan');
            if (!stop && !events.length) return <span key={date} className="cell off">{Number(date.slice(8))}</span>;
            return (
              <button
                key={date}
                className={`cell ${date === today ? 'today' : ''}`}
                style={stop && bandOf(stop)}
                aria-label={[longDate(date), stop?.name, planned, missing, unconfirmed && 'Kitchen not confirmed for gluten'].filter(Boolean).join('. ')}
                onClick={() => onOpenDay(date)}
              >
                <span className="cell-date">{Number(date.slice(8))}</span>
                <span className={`band ${isStart ? 'start' : ''}`}>{isStart && !isShort && stop?.name}</span>
                <span className="cell-plans">{plans.map((event) => <span key={event.id}>{event.title}</span>)}</span>
                <span className="cell-meals">{events.filter((event) => event.slot).map((event) => isUnconfirmed(trip, event, date) ? <Icon key={event.id} name="warn" /> : <span key={event.id} className={event.meal ? 'full' : ''} />)}</span>
              </button>
            );
          })}
        </div>
      ))}
      <ul className="key sub">
        {route.filter((stop) => stop.arrive).map((stop) => <li key={stop.id}><span className="band" style={bandOf(stop)} />{stop.name}</li>)}
        <li><span className="cell-plans"><span /></span>Plan</li>
        <li><span className="cell-meals"><span className="full" /></span>Meal picked</li>
        <li><span className="cell-meals"><Icon name="warn" /></span>Kitchen not confirmed safe</li>
        <li><span className="cell-meals"><span /></span>Meal to pick</li>
      </ul>
    </div>
  );
}
