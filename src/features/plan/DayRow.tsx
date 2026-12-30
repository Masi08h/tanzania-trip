import { useEffect, useId, useRef } from 'react';
import { Icon } from '../../components/Icon';
import type { Stop } from '../../data/types';
import { mediumDate } from '../../lib/dates';
import { daySummary, eventsOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { DayDetail } from './DayDetail';
import type { PlanActions } from './usePlanActions';

interface DayRowProps {
  date: string;
  stop?: Stop;
  nowTime: string | null;
  open: boolean;
  onToggle: () => void;
  actions: PlanActions;
}

/** One line per day: what's planned, and a dot while a meal is still to choose. Opens to the full day. */
export function DayRow({ date, stop, nowTime, open, onToggle, actions }: DayRowProps) {
  const { planned, missing } = daySummary(eventsOn(useTrip(), date));
  const detailId = useId();
  const row = useRef<HTMLLIElement>(null);

  // During the trip, go straight to today.
  useEffect(() => { if (nowTime !== null) row.current?.scrollIntoView?.({ block: 'start' }); }, []);

  return (
    <li ref={row} className="day">
      <button className="day-toggle" aria-expanded={open} aria-controls={detailId} onClick={onToggle}>
        <span className="day-date">{mediumDate(date)}</span>
        <span className="day-text">
          {nowTime !== null && <span className="pill">Today</span>}
          {planned && <span>{planned}</span>}
        </span>
        {missing && !open && <span className="dot"><span className="only-read">{missing}</span></span>}
        <Icon name="down" className="chevron" />
      </button>
      <div id={detailId} className={`fold ${open ? 'open' : ''}`} inert={!open}>
        <div><DayDetail date={date} stop={stop} nowTime={nowTime} actions={actions} /></div>
      </div>
    </li>
  );
}
