import type { Stop, Trip } from '../data/types';
import type { Change } from '../state/tripStore';
import { absenceId } from './coming';
import { newId } from './newId';
import { addDays, daysBetween } from './dates';
import { mealId, mealSlots, routeOf, stopOn } from './itinerary';

const hasDates = (stop?: Stop): stop is Stop => Boolean(stop?.arrive && stop.leave);

/** The stops that come after this one, and how many days they'd move to keep following on. */
export function laterStops(trip: Trip, before: Stop | undefined, after: Stop) {
  const none = { stops: [], days: 0, needed: false };
  if (!hasDates(after)) return none;
  // A new stop pushes the others along by its whole length.
  const oldLeave = hasDates(before) ? before.leave : after.arrive;
  const stops = routeOf(trip.stops).filter((stop) => stop.id !== after.id && hasDates(stop) && stop.arrive >= oldLeave);
  const days = daysBetween(oldLeave, after.leave);
  if (!days || !stops.length) return none;
  return { stops, days, needed: hasDates(before) || stops[0].arrive < after.leave };
}

/**
 * Saves a stop. If its whole stay moved, its plans and meals move with it. If only one end changed,
 * they keep their dates. With `moveLater`, the stops after it move too, with everything planned there.
 */
export function moveRoute(trip: Trip, before: Stop | undefined, after: Stop, moveLater: boolean) {
  const shifts = new Map<string, number>();
  if (hasDates(before) && hasDates(after) && before.leave !== after.leave) shifts.set(after.id, daysBetween(before.arrive, after.arrive));
  const later = moveLater ? laterStops(trip, before, after) : { stops: [], days: 0 };
  later.stops.forEach((stop) => shifts.set(stop.id, later.days));

  // Keyed by item, so one that is both cleared and filled again ends up as a single change.
  const changes = new Map<string, Change>();
  const change = (collection: Change['collection'], id: string, item: Change['item']) => changes.set(`${collection}/${id}`, { collection, id, item });
  const shiftOn = (date: string) => shifts.get(stopOn(trip, date)?.id ?? '') ?? 0;

  change('stops', after.id, after);
  later.stops.forEach((stop) => change('stops', stop.id, { ...stop, arrive: addDays(stop.arrive, later.days), leave: addDays(stop.leave, later.days) }));

  const plans = trip.dayPlans.filter(({ date }) => shiftOn(date));
  plans.forEach((plan) => change('dayPlans', plan.id, { ...plan, date: addDays(plan.date, shiftOn(plan.date)) }));

  /** A moved meal gets a new id, so whoever wasn't coming still isn't. */
  function keepAbsences(from: string, to: string) {
    trip.absences.filter(({ eventId }) => eventId === from).forEach((absence) => {
      const id = absenceId(to, absence.personId);
      change('absences', id, { ...absence, id, eventId: to });
    });
  }

  const meals = trip.meals.filter(({ date }) => shiftOn(date));
  const staying = new Set(trip.meals.filter(({ date }) => !shiftOn(date)).map(({ id }) => id));
  meals.forEach(({ id }) => change('meals', id, null));
  meals.forEach((meal) => {
    const date = addDays(meal.date, shiftOn(meal.date));
    const id = mealId(date, meal.slot);
    if (!staying.has(id)) { change('meals', id, { ...meal, id, date }); return keepAbsences(meal.id, id); }
    // Something is already chosen there, so keep both by making this one an ordinary plan.
    const plan = { id: newId(), date, time: mealSlots.find(({ slot }) => slot === meal.slot)!.time, title: meal.title, ideaId: meal.ideaId };
    change('dayPlans', plan.id, plan);
    keepAbsences(meal.id, plan.id);
  });

  return { changes: [...changes.values()], movedStops: later.stops.length, movedPlans: plans.length + meals.length };
}
