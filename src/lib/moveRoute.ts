import type { Stop, Trip } from '../data/types';
import type { Change } from '../state/tripStore';
import { addDays, daysBetween } from './dates';
import { routeOf, stopOn } from './itinerary';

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
 * Saves a stop. If its whole stay moved, its slots move with it, votes and all. If only one end changed,
 * they keep their dates. With `moveLater`, the stops after it move too, with everything on them.
 */
export function moveRoute(trip: Trip, before: Stop | undefined, after: Stop, moveLater: boolean) {
  const shifts = new Map<string, number>();
  if (hasDates(before) && hasDates(after) && before.leave !== after.leave) shifts.set(after.id, daysBetween(before.arrive, after.arrive));
  const later = moveLater ? laterStops(trip, before, after) : { stops: [], days: 0 };
  later.stops.forEach((stop) => shifts.set(stop.id, later.days));

  const changes: Change[] = [];
  const change = (collection: Change['collection'], id: string, item: Change['item']) => changes.push({ collection, id, item });
  const shiftOn = (date: string) => shifts.get(stopOn(trip, date)?.id ?? '') ?? 0;

  change('stops', after.id, after);
  later.stops.forEach((stop) => change('stops', stop.id, { ...stop, arrive: addDays(stop.arrive, later.days), leave: addDays(stop.leave, later.days) }));

  const slots = trip.slots.filter(({ date }) => shiftOn(date));
  slots.forEach((slot) => change('slots', slot.id, { ...slot, date: addDays(slot.date, shiftOn(slot.date)) }));

  return { changes, movedStops: later.stops.length, movedSlots: slots.length };
}
