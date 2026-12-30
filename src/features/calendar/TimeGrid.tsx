import { useLayoutEffect, useRef, type CSSProperties, type MouseEvent, type TouchEvent } from 'react';
import { inLanes } from '../../lib/calendarGrid';
import { dayName, minutesOf, onDay, timeOf, weekdayName } from '../../lib/dates';
import { stopOn } from '../../lib/itinerary';
import { endOf, entriesOn, isBlank, moveEntry, resize, usualLength, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { TimeBlock } from './TimeBlock';
import type { Calendar } from './useCalendar';
import { useGridDrag, type Dragged } from './useGridDrag';

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
/** The first hour in view when the calendar opens, unless something starts earlier. */
const MORNING = 7;
/** Tapping a blank spot starts on the half hour. */
const TAP_STEP = 30;
/** How far a finger has to move sideways to change days, in pixels. */
const SWIPE = 60;

interface TimeGridProps {
  days: string[];
  now: { date: string; time: string };
  calendar: Calendar;
  /** Moves this many days along, or back if it's negative. */
  onSwipe: (days: number) => void;
}

const position = (time: string, length: number) =>
  ({ '--start': minutesOf(time) / 60, '--length': length / 60 }) as CSSProperties;

/** Days side by side, hour by hour. Tap a blank spot to add something there, or drag things to move them. */
export function TimeGrid({ days, now, calendar, onSwipe }: TimeGridProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const columns = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number }>(null);

  const byDay = days.map((date) => entriesOn(trip, date).filter((entry) => !isBlank(entry)));
  const timed = byDay.map((entries) => entries.filter(({ time }) => time));
  const anyTime = byDay.map((entries) => entries.filter(({ time }) => !time));

  const { dragged, start, isBusy } = useGridDrag({ columns, days, onDrop: drop });

  // Opens on the morning, or on now. After that it stays wherever people scroll, whichever days they look at.
  useLayoutEffect(() => {
    const box = columns.current!;
    const scroller = box.closest('.scroll');
    const hour = days.includes(now.date) ? minutesOf(now.time) / 60 - 1 : Math.min(MORNING, ...timed.flat().map(({ time }) => minutesOf(time) / 60));
    if (scroller) scroller.scrollTop = (Math.max(0, hour) / HOURS.length) * box.offsetHeight;
  }, []);

  function drop(entry: Entry, target: Dragged) {
    asMe((person) => {
      if (target.mode === 'resize') return toast(`${entry.title} ends at ${endOf(target)}`, store.change(resize(entry.slot, target.length)));
      const moved = moveEntry(trip, entry, target, person.id);
      if (!moved) return toast('Others have a say in this one. Open it to move it to another day.');
      const when = target.date === entry.date ? target.time : `${onDay(target.date, now.date)}, ${target.time}`;
      toast(moved.isVote ? `${target.time} suggested. Everyone votes on it.` : `Moved to ${when}`, store.change(moved.changes));
    });
  }

  function tapBlank(event: MouseEvent<HTMLDivElement>, date: string) {
    if (event.target !== event.currentTarget || isBusy()) return;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    const hour = height / HOURS.length || 48;
    const minutes = Math.floor(((event.clientY - top) / hour) * 60 / TAP_STEP) * TAP_STEP;
    calendar.addOn(date, timeOf(Math.max(0, Math.min(minutes, 24 * 60 - TAP_STEP))));
  }

  function endTouch(event: TouchEvent) {
    const began = touch.current;
    touch.current = null;
    if (!began || isBusy()) return;
    const across = event.changedTouches[0].clientX - began.x;
    if (Math.abs(across) > SWIPE && Math.abs(across) > 2 * Math.abs(event.changedTouches[0].clientY - began.y)) onSwipe(across < 0 ? days.length : -days.length);
  }

  const { adding } = calendar;
  return (
    <div
      className={`time-grid ${dragged ? 'dragging' : ''}`}
      style={{ '--days': days.length } as CSSProperties}
      onTouchStart={({ touches }) => { touch.current = { x: touches[0].clientX, y: touches[0].clientY }; }}
      onTouchEnd={endTouch}
    >
      <div className="grid-days">
        {days.map((date, index) => {
          const there = stopOn(trip, date);
          const isNewPlace = there && (index === 0 || stopOn(trip, days[index - 1])?.id !== there.id);
          return (
            <div key={date} className={`grid-day ${date === now.date ? 'today' : ''}`}>
              <h3><span className="only-read">{dayName(date, now.date)}</span><span aria-hidden="true">{weekdayName(date)}</span><span className="cell-date" aria-hidden="true">{Number(date.slice(8))}</span></h3>
              <span className="sub">{isNewPlace && there.name}</span>
              {anyTime[index].map((entry) => <TimeBlock key={entry.id} entry={entry} onOpen={() => calendar.openEntry(entry)} />)}
            </div>
          );
        })}
      </div>
      <div className="grid-body">
        <div className="grid-hours" aria-hidden="true">{HOURS.map((hour) => <span key={hour} className="time">{timeOf(hour * 60)}</span>)}</div>
        <div ref={columns} className="grid-columns" data-hours={HOURS.length}>
          {days.map((date, index) => (
            <div key={date} className="grid-column" data-testid={date} onClick={(event) => tapBlank(event, date)}>
              {inLanes(timed[index]).map(({ event: entry, lane, lanes }) => {
                const isMoving = dragged?.id === entry.id;
                return (
                  <TimeBlock
                    key={entry.id}
                    entry={entry}
                    isMoving={isMoving}
                    style={{ ...position(entry.time, isMoving && dragged.mode === 'resize' ? dragged.length : entry.length), '--lane': lane, '--lanes': lanes } as CSSProperties}
                    onOpen={() => { if (!isBusy()) calendar.openEntry(entry); }}
                    onDrag={(event, mode) => start(event, entry, mode)}
                  />
                );
              })}
              {adding?.date === date && adding.time && <span className="block new" style={position(adding.time, usualLength('activity'))} />}
              {dragged?.mode === 'move' && dragged.date === date && <span className="block landing" style={position(dragged.time, dragged.length)}><b>{dragged.time}</b></span>}
              {date === now.date && <span className="now-line" style={position(now.time, 0)} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
