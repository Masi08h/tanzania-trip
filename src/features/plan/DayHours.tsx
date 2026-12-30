import { useRef, type CSSProperties, type TouchEvent } from 'react';
import { Icon } from '../../components/Icon';
import { More } from '../../components/More';
import { itemsOn } from '../../lib/calendarFile';
import { inLanes, minutesOf } from '../../lib/calendarGrid';
import { addDays, mediumDate } from '../../lib/dates';
import { isUnconfirmed, mealLevel } from '../../lib/gluten';
import { eventsOn, stopOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { AddToCalendar } from './AddToCalendar';
import type { PlanActions } from './usePlanActions';

const FIRST_HOUR = 6;
const LAST_HOUR = 21;
/** How far a finger has to move sideways to change day, in pixels. */
const SWIPE = 60;
const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`;

interface DayHoursProps {
  date: string;
  actions: PlanActions;
  onChangeDay: (date: string) => void;
  onBack: () => void;
}

/** One day, hour by hour. Tap an empty hour to add something, or swipe to change day. */
export function DayHours({ date, actions, onChangeDay, onBack }: DayHoursProps) {
  const trip = useTrip();
  const touch = useRef<{ x: number; y: number }>(null);
  const events = eventsOn(trip, date);
  const timed = events.filter((event) => event.time);
  const anyTime = events.filter((event) => !event.time);
  const starts = timed.map((event) => Math.floor(minutesOf(event.time) / 60));
  const first = Math.min(FIRST_HOUR, ...starts);
  const last = Math.max(LAST_HOUR, ...starts);
  const items = itemsOn(trip, date);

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
          {anyTime.map((event) => <button key={event.id} className="block plan" onClick={() => actions.openEvent(date, event)}>{event.title}</button>)}
        </div>
      )}
      <div className="hours">
        {Array.from({ length: last - first + 1 }, (_, index) => first + index).map((hour) => (
          <button key={hour} className="hour" aria-label={`Add a plan at ${clock(hour)}`} onClick={() => actions.addPlan(date, clock(hour))}><span className="time">{clock(hour)}</span></button>
        ))}
        {inLanes(timed).map(({ event, start, lane, lanes }) => (
          <button
            key={event.id}
            className={`block ${event.kind === 'meal' && !event.meal ? 'empty' : event.kind}`}
            style={{ '--start': (start - first * 60) / 60, '--lane': lane, '--lanes': lanes } as CSSProperties}
            onClick={() => actions.openEvent(date, event)}
          >
            {event.label ?? event.time} <span>{event.title}</span>
            {isUnconfirmed(trip, event, date) && <span className="block-warning"><Icon name="warn" />{event.meal && mealLevel(trip, event.meal, stopOn(trip, date)) === 'unsafe' ? 'Shared fryer or prep' : 'Kitchen not confirmed'}</span>}
          </button>
        ))}
      </div>
      {items.length > 0 && <More label="Add this day to calendar"><AddToCalendar items={items} name={`Tanzania ${date}`} /></More>}
      <div className="tools"><button className="btn" onClick={onBack}>Back to the whole trip</button></div>
    </div>
  );
}
