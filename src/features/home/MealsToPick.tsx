import { mediumDate } from '../../lib/dates';
import type { DayEvent } from '../../lib/itinerary';

/** One quiet line for the meals nobody has picked, so an empty one gets noticed. */
export function MealsToPick({ meals, date, onPick }: { meals: DayEvent[]; date: string; onPick: (meal: DayEvent) => void }) {
  if (!meals.length) return null;
  return (
    <div className="glass plan-row">
      <span className="plan-title">Still to pick</span>
      {meals.map((meal) => <button key={meal.id} className="btn" aria-label={`Pick ${meal.label!.toLowerCase()} for ${mediumDate(date)}`} onClick={() => onPick(meal)}>{meal.label}</button>)}
    </div>
  );
}
