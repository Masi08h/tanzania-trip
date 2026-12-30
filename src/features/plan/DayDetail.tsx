import type { Stop } from '../../data/types';
import { eventsOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { DayTimeline } from './DayTimeline';
import { IdeasForDay } from './IdeasForDay';
import type { PlanActions } from './usePlanActions';

interface DayDetailProps {
  date: string;
  stop?: Stop;
  /** The time now if this is today, or null. */
  nowTime: string | null;
  actions: PlanActions;
}

/** Everything on one day, and ideas to add to it. */
export function DayDetail({ date, stop, nowTime, actions }: DayDetailProps) {
  return (
    <div className="day-detail">
      <DayTimeline date={date} events={eventsOn(useTrip(), date)} nowTime={nowTime} onOpen={(event) => actions.openEvent(date, event)} onOpenIdea={actions.openIdea} />
      {stop && <IdeasForDay stop={stop} onAdd={(idea) => actions.addIdea(date, idea)} />}
    </div>
  );
}
