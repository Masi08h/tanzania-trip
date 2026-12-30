import type { DayEvent } from '../../lib/itinerary';
import { Going } from '../plan/Going';
import { MealWarning } from '../plan/MealWarning';

/** Something later that day. */
export function PlanRow({ event, date, onOpen }: { event: DayEvent; date: string; onOpen: () => void }) {
  return (
    <button className="glass plan-row" onClick={onOpen}>
      <span className="time">{event.label ?? (event.time || 'Any time')}</span>
      <span className="plan-title"><span className="idea-name">{event.title}</span><MealWarning event={event} date={date} /></span>
      <Going event={event} />
    </button>
  );
}
