import type { Idea, Stop } from '../../data/types';
import { eventsOn, type DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { DayTimeline } from './DayTimeline';
import { IdeasForDay } from './IdeasForDay';

export interface DayActions {
  onOpenEvent: (date: string, event: DayEvent) => void;
  onOpenIdea: (ideaId: string) => void;
  onAddIdea: (date: string, idea: Idea) => void;
}

interface DayDetailProps {
  date: string;
  stop?: Stop;
  /** The time now if this is today, or null. */
  nowTime: string | null;
  actions: DayActions;
}

/** Everything on one day, and ideas to add to it. */
export function DayDetail({ date, stop, nowTime, actions }: DayDetailProps) {
  return (
    <div className="day-detail">
      <DayTimeline date={date} events={eventsOn(useTrip(), date)} nowTime={nowTime} onOpen={(event) => actions.onOpenEvent(date, event)} onOpenIdea={actions.onOpenIdea} />
      {stop && <IdeasForDay stop={stop} onAdd={(idea) => actions.onAddIdea(date, idea)} />}
    </div>
  );
}
