import { Icon } from '../../components/Icon';
import { windowStart } from '../../lib/calendarGrid';
import { addDays, dateRange, mediumDate } from '../../lib/dates';
import { daysFrom } from '../../lib/here';
import { stopOn, tripDates } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { TimeGrid } from './TimeGrid';
import type { Calendar } from './useCalendar';

interface DaysViewProps {
  start: string;
  /** How many days to show side by side. */
  length: number;
  now: { date: string; time: string };
  calendar: Calendar;
  /** Shows the days from another date. */
  onGo: (date: string) => void;
  /** For a day opened from the month. */
  onBack?: () => void;
}

/** One or more days hour by hour, with a way to the days before and after. */
export function DaysView({ start, length, now, calendar, onGo, onBack }: DaysViewProps) {
  const trip = useTrip();
  const dates = tripDates(trip);
  const first = windowStart(start, length, dates);
  const days = daysFrom(trip, first, length);
  const last = days.at(-1)!;
  const hasEarlier = dates !== null && first > dates.start;
  const hasLater = dates !== null && last < dates.end;

  function go(by: number) {
    if (by < 0 ? !hasEarlier : !hasLater) return;
    const target = windowStart(addDays(first, by), length, dates);
    onGo(dates && target < dates.start ? dates.start : target);
  }

  return (
    <>
      <div className="day-head">
        {hasEarlier ? <button className="btn icon" aria-label="Earlier" onClick={() => go(-length)}><Icon name="left" /></button> : <span className="space" />}
        <h2 aria-live="polite">{days.length > 1 ? dateRange(first, last) : <>{mediumDate(first)}<span className="sub">{stopOn(trip, first)?.name}</span></>}</h2>
        {hasLater ? <button className="btn icon" aria-label="Later" onClick={() => go(length)}><Icon name="right" /></button> : <span className="space" />}
      </div>
      <TimeGrid key={first} days={days} now={now} calendar={calendar} onSwipe={go} />
      {onBack && <div className="tools"><button className="btn" onClick={onBack}>Back to the month</button></div>}
    </>
  );
}
