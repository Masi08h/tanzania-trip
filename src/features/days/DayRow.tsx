import { useEffect, useId, useRef } from 'react';
import { Icon } from '../../components/Icon';
import type { Idea, Stop } from '../../data/types';
import { mediumDate } from '../../lib/dates';
import { daySummary, eventsOn, type DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { DayTimeline } from './DayTimeline';
import { IdeasForDay } from './IdeasForDay';

interface DayRowProps {
  date: string;
  stop?: Stop;
  /** The time now if this is today, or null. */
  nowTime: string | null;
  open: boolean;
  onToggle: () => void;
  onOpenEvent: (event: DayEvent) => void;
  onOpenIdea: (ideaId: string) => void;
  onAddIdea: (idea: Idea) => void;
}

/** One line per day, showing what's planned and what's missing. Opens to the full day. */
export function DayRow({ date, stop, nowTime, open, onToggle, onOpenEvent, onOpenIdea, onAddIdea }: DayRowProps) {
  const events = eventsOn(useTrip(), date);
  const { planned, missing } = daySummary(events);
  const isToday = nowTime !== null;
  const detailId = useId();
  const row = useRef<HTMLLIElement>(null);

  // During the trip, go straight to today.
  useEffect(() => { if (isToday) row.current?.scrollIntoView?.({ block: 'start' }); }, []);

  return (
    <li ref={row} className="day">
      <button className="day-toggle" aria-expanded={open} aria-controls={detailId} onClick={onToggle}>
        <span className="day-date">{mediumDate(date)}</span>
        <span className="day-text">
          {isToday && <span className="pill">Today</span>}
          {planned && <span>{planned}</span>}
          {missing && <span className="missing">{missing}</span>}
        </span>
        <Icon name="down" className="chevron" />
      </button>
      <div id={detailId} className={`fold ${open ? 'open' : ''}`} inert={!open}>
        <div>
          <div className="day-detail">
            <DayTimeline date={date} events={events} nowTime={nowTime} onOpen={onOpenEvent} onOpenIdea={onOpenIdea} />
            {stop && <IdeasForDay stop={stop} onAdd={onAddIdea} />}
          </div>
        </div>
      </div>
    </li>
  );
}
