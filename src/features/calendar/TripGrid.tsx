import type { CSSProperties } from 'react';
import { Icon } from '../../components/Icon';
import { longDate } from '../../lib/dates';
import { tripWeeks } from '../../lib/calendarGrid';
import { warningFor } from '../../lib/gluten';
import { routeOf, stopOn } from '../../lib/itinerary';
import { entriesOn, hasPlan } from '../../lib/slots';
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
            // A day's usual "something to do" isn't worth a mark until there's something in it.
            const entries = entriesOn(trip, date).filter(({ kind, phase, slot }) => kind !== 'activity' || phase !== 'empty' || slot.title);
            const planned = entries.filter(hasPlan).map((entry) => entry.title).join(', ');
            const open = entries.filter((entry) => !hasPlan(entry)).map((entry) => entry.label).join(' and ');
            const isStart = index === 0 || stopOn(trip, week[index - 1])?.id !== stop?.id;
            // Too narrow for its name, which the key below gives.
            const isShort = isStart && (index === 6 || stopOn(trip, week[index + 1])?.id !== stop?.id);
            const unconfirmed = entries.some((entry) => warningFor(trip, entry));
            if (!stop && !entries.length) return <span key={date} className="cell off">{Number(date.slice(8))}</span>;
            return (
              <button
                key={date}
                className={`cell ${date === today ? 'today' : ''}`}
                style={stop && bandOf(stop)}
                aria-label={[longDate(date), stop?.name, planned, open && `${open} to decide`, unconfirmed && 'Kitchen not confirmed for gluten'].filter(Boolean).join('. ')}
                onClick={() => onOpenDay(date)}
              >
                <span className="cell-date">{Number(date.slice(8))}</span>
                <span className={`band ${isStart ? 'start' : ''}`}>{isStart && !isShort && stop?.name}</span>
                <span className="cell-plans">{entries.filter((entry) => entry.kind === 'activity').map((entry) => <span key={entry.id} className={entry.phase}>{entry.title}</span>)}</span>
                <span className="cell-meals">{entries.filter((entry) => entry.kind !== 'activity').map((entry) => warningFor(trip, entry) ? <Icon key={entry.id} name="warn" /> : <span key={entry.id} className={hasPlan(entry) ? 'full' : ''} />)}</span>
              </button>
            );
          })}
        </div>
      ))}
      <ul className="key sub">
        {route.filter((stop) => stop.arrive).map((stop) => <li key={stop.id}><span className="band" style={bandOf(stop)} />{stop.name}</li>)}
        <li><span className="cell-plans"><span /></span>Something to do</li>
        <li><span className="cell-meals"><span className="full" /></span>Meal decided</li>
        <li><span className="cell-meals"><Icon name="warn" /></span>Gluten: ask first</li>
        <li><span className="cell-meals"><span /></span>Meal to decide</li>
      </ul>
    </div>
  );
}
