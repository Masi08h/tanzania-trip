import { useRef, type CSSProperties, type TouchEvent } from 'react';
import { Icon } from '../../components/Icon';
import { inLanes } from '../../lib/calendarGrid';
import { addDays, mediumDate, minutesOf } from '../../lib/dates';
import { warningFor } from '../../lib/gluten';
import { stopOn } from '../../lib/itinerary';
import { entriesOn, hasPlan } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import type { Calendar } from './useCalendar';

/** The hours always shown. An earlier or later plan stretches them. */
const FIRST_HOUR = 9;
const LAST_HOUR = 21;
/** How far a finger has to move sideways to change day, in pixels. */
const SWIPE = 60;
const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

interface DayHoursProps {
  date: string;
  calendar: Calendar;
  onChangeDay: (date: string) => void;
  onBack: () => void;
}

/** One day, hour by hour. Tap an empty hour to add something, or swipe to change day. */
export function DayHours({ date, calendar, onChangeDay, onBack }: DayHoursProps) {
  const trip = useTrip();
  const touch = useRef<{ x: number; y: number }>(null);
  const entries = entriesOn(trip, date);
  const timed = entries.filter((entry) => entry.time);
  const anyTime = entries.filter((entry) => !entry.time);
  const starts = timed.map((entry) => Math.floor(minutesOf(entry.time) / 60));
  const first = Math.min(FIRST_HOUR, ...starts);
  const last = Math.max(LAST_HOUR, ...starts);

  function endTouch(event: TouchEvent) {
    const from = touch.current;
    const to = event.changedTouches[0];
    touch.current = null;
    if (!from) return;
    const across = to.clientX - from.x;
    if (Math.abs(across) > SWIPE && Math.abs(across) > 2 * Math.abs(to.clientY - from.y)) onChangeDay(addDays(date, across < 0 ? 1 : -1));
  }

  return (
    <div onTouchStart={({ touches }) => { touch.current = { x: touches[0].clientX, y: touches[0].clientY }; }} onTouchEnd={endTouch}>
      <div className="day-head">
        <button className="btn icon" aria-label="Day before" onClick={() => onChangeDay(addDays(date, -1))}><Icon name="left" /></button>
        <h2 className="name" aria-live="polite">{mediumDate(date)}<span className="sub">{stopOn(trip, date)?.name}</span></h2>
        <button className="btn icon" aria-label="Day after" onClick={() => onChangeDay(addDays(date, 1))}><Icon name="right" /></button>
      </div>
      {anyTime.length > 0 && (
        <div className="any-time">
          <span className="sub">Any time</span>
          {anyTime.map((entry) => <button key={entry.id} className={`block ${entry.phase}`} onClick={() => calendar.openEntry(entry)}>{entry.title}</button>)}
        </div>
      )}
      <div className="hours">
        {Array.from({ length: last - first + 1 }, (_, index) => first + index).map((hour) => (
          <button key={hour} className="hour" aria-label={`Add something at ${clock(hour)}`} onClick={() => calendar.addOn(date, clock(hour))}><span className="time">{clock(hour)}</span></button>
        ))}
        {inLanes(timed).map(({ event: entry, start, lane, lanes }) => {
          const warning = warningFor(trip, entry);
          return (
            <button
              key={entry.id}
              className={`block ${entry.phase}`}
              style={{ '--start': (start - first * 60) / 60, '--lane': lane, '--lanes': lanes } as CSSProperties}
              onClick={() => calendar.openEntry(entry)}
            >
              {entry.time} <span>{entry.title}{!hasPlan(entry) && ', to decide'}</span>
              {warning && <span className="block-warning"><Icon name="warn" />{warning === 'unsafe' ? 'Shared fryer or prep' : 'Gluten: ask first'}</span>}
            </button>
          );
        })}
      </div>
      <div className="tools"><button className="btn" onClick={onBack}>Back to the month</button></div>
    </div>
  );
}
