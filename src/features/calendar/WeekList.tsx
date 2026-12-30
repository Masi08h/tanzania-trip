import { Icon } from '../../components/Icon';
import { addDays, dateRange, dayName, onDay, shortDate } from '../../lib/dates';
import { daysFrom } from '../../lib/here';
import { stopOn, tripDates } from '../../lib/itinerary';
import { entriesOn } from '../../lib/slots';
import { tipFor } from '../../lib/guide';
import { useTrip } from '../../state/TripContext';
import { useGuide } from '../guide/useGuide';
import { EntryRow } from './EntryRow';
import type { Calendar } from './useCalendar';

const WEEK = 7;

/** Seven days, with every slot and how far along it is. */
export function WeekList({ start, today, calendar }: { start: string; today: string; calendar: Calendar }) {
  const trip = useTrip();
  const tips = new Map(useGuide().flatMap(({ gaps }) => gaps).flatMap(({ entry, picks }) => (picks[0] ? [[entry.id, tipFor(picks[0])] as const] : [])));
  const dates = tripDates(trip);
  const days = daysFrom(trip, start, WEEK);
  const last = days.at(-1)!;
  const earlier = dates && start > dates.start ? [addDays(start, -WEEK), dates.start].sort().at(-1)! : '';

  return (
    <>
      <div className="day-head">
        {earlier ? <a className="btn icon" href={`#calendar/${earlier}`} aria-label="Earlier"><Icon name="left" /></a> : <span className="space" />}
        <h2>{days.length > 1 ? dateRange(start, last) : shortDate(start)}</h2>
        {dates && last < dates.end ? <a className="btn icon" href={`#calendar/${addDays(last, 1)}`} aria-label="Later"><Icon name="right" /></a> : <span className="space" />}
      </div>
      <ol className="week-days">
        {days.map((date, index) => {
          const there = stopOn(trip, date);
          const isNewPlace = there && (index === 0 || stopOn(trip, days[index - 1])?.id !== there.id);
          return (
            <li key={date}>
              <div className="section">
                <h3>{dayName(date, today)}{isNewPlace && <span className="sub"> {there.name}</span>}</h3>
                <button className="btn quiet icon" aria-label={`Add to ${onDay(date, today)}`} onClick={() => calendar.addOn(date)}><Icon name="add" /></button>
              </div>
              {entriesOn(trip, date).map((entry) => <EntryRow key={entry.id} entry={entry} tip={tips.get(entry.id)} onOpen={() => calendar.openEntry(entry)} />)}
            </li>
          );
        })}
      </ol>
    </>
  );
}
