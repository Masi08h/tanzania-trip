import { addDays } from './dates';
import type { SlotKind, Stop, Trip } from '../data/types';

/** Every day of the trip gets these. */
export const meals: { kind: 'lunch' | 'dinner'; label: string; time: string }[] = [
  { kind: 'lunch', label: 'Lunch', time: '12:30' },
  { kind: 'dinner', label: 'Dinner', time: '19:00' },
];

/** A full day somewhere gets something to do as well. Its time is left open, because it depends what we do. */
export const dailySlots: { kind: SlotKind; label: string; time: string }[] = [{ kind: 'activity', label: 'Something to do', time: '' }, ...meals];

/** Dates sort as text. Undecided ones go last. */
export const byDate = (a: string, b: string) => (a || '9999').localeCompare(b || '9999');

/** Stops in the order we visit them. */
export const routeOf = (stops: Stop[]) => [...stops].sort((a, b) => byDate(a.arrive, b.arrive));

/** First and last day of the trip, or null while no stop has dates. */
export function tripDates({ stops }: Trip) {
  const dated = stops.filter((stop) => stop.arrive && stop.leave);
  if (!dated.length) return null;
  return {
    start: dated.map((stop) => stop.arrive).sort()[0],
    end: dated.map((stop) => stop.leave).sort().at(-1)!,
  };
}

/** From the day before we leave until we're home. */
export function isTripTime(trip: Trip, today: string) {
  const dates = tripDates(trip);
  return dates !== null && addDays(dates.start, -1) <= today && today <= dates.end;
}

/** Where we are on a date. On a travel day, that's the place we're arriving in. */
export function stopOn({ stops }: Trip, date: string): Stop | undefined {
  return stops.filter((stop) => stop.arrive && stop.arrive <= date && date <= stop.leave).sort((a, b) => byDate(b.arrive, a.arrive))[0];
}

/** True for a day without any travel: not the day we arrive somewhere, or the day we go home. */
export const isFullDay = (trip: Trip, date: string) => { const stop = stopOn(trip, date); return stop !== undefined && stop.arrive < date && date < stop.leave; };

/** The days we spend at a stop. A travel day belongs to the place we arrive in. */
export function daysAt(trip: Trip, stop: Stop): string[] {
  if (!stop.arrive) return [];
  const days = [];
  for (let date = stop.arrive; date <= stop.leave; date = addDays(date, 1)) if (stopOn(trip, date)?.id === stop.id) days.push(date);
  return days;
}

export interface DayGroup {
  stop?: Stop;
  days: string[];
}

/** Every day of the trip, grouped by where we are, plus any other day with something planned. Stops without dates come last, with no days. */
export function groupDays(trip: Trip): DayGroup[] {
  const groups: DayGroup[] = [];
  const days = new Set(trip.slots.filter((slot) => !slot.off).map(({ date }) => date));
  const dates = tripDates(trip);
  if (dates) for (let date = dates.start; date <= dates.end; date = addDays(date, 1)) days.add(date);
  for (const date of [...days].sort()) {
    const stop = stopOn(trip, date);
    const last = groups.at(-1);
    if (last && last.stop?.id === stop?.id) last.days.push(date);
    else groups.push({ stop, days: [date] });
  }
  const undated = trip.stops.filter((stop) => !groups.some((group) => group.stop?.id === stop.id));
  return [...groups, ...undated.map((stop) => ({ stop, days: [] }))];
}
