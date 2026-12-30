import { isUnconfirmed, mealLevel } from '../../lib/gluten';
import { stopOn, type DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { GlutenWarning } from '../gluten/GlutenLabel';

/** Goes with every picked meal, wherever it's shown, until its kitchen is confirmed. */
export function MealWarning({ event, date }: { event: DayEvent; date: string }) {
  const trip = useTrip();
  return event.meal && isUnconfirmed(trip, event, date) ? <GlutenWarning level={mealLevel(trip, event.meal, stopOn(trip, date))} /> : null;
}
