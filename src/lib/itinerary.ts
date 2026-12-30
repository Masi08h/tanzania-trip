import { addDays, minutesOf } from './dates';
import type { Idea, Meal, MealSlot, Stop, Trip } from '../data/types';

export interface DayEvent {
  id: string;
  kind: 'plan' | 'meal';
  /** Used for order and for working out what's next. */
  time: string;
  /** Shown in place of the time, for meals. */
  label?: string;
  title: string;
  /** Set for meal slots. `meal` is missing until someone picks. */
  slot?: MealSlot;
  meal?: Meal;
  /** The idea it came from, if any. */
  ideaId?: string;
}

/** Every day of the trip gets these. The times only place them among the day's other plans. */
export const mealSlots: { slot: MealSlot; label: string; time: string }[] = [
  { slot: 'lunch', label: 'Lunch', time: '12:30' },
  { slot: 'dinner', label: 'Dinner', time: '19:00' },
];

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

/** The days we spend at a stop. A travel day belongs to the place we arrive in. */
export function daysAt(trip: Trip, stop: Stop): string[] {
  if (!stop.arrive) return [];
  const days = [];
  for (let date = stop.arrive; date <= stop.leave; date = addDays(date, 1)) if (stopOn(trip, date)?.id === stop.id) days.push(date);
  return days;
}

/** Everything on a date, in time order. Days with a stop always include the meal slots. */
export function eventsOn(trip: Trip, date: string): DayEvent[] {
  const planned: DayEvent[] = trip.dayPlans
    .filter((plan) => plan.date === date)
    .map(({ id, time, title, ideaId }) => ({ id, kind: 'plan', time, title, ideaId }));
  const meals: DayEvent[] = mealSlots.map(({ slot, label, time }) => {
    const meal = trip.meals.find((item) => item.date === date && item.slot === slot);
    return { id: mealId(date, slot), kind: 'meal', time, label, slot, meal, title: meal?.title ?? 'Nothing picked yet', ideaId: meal?.ideaId };
  });
  const shown = stopOn(trip, date) ? meals : meals.filter((event) => event.meal);
  return [...planned, ...shown].sort((a, b) => byDate(a.time, b.time));
}

/** Something picked, rather than a meal slot still to fill. */
export const isPicked = (event: DayEvent) => event.kind === 'plan' || event.meal !== undefined;

/** What's left of a day. Things stay for an hour after they start, so directions don't vanish on the way. */
export const stillToCome = (events: DayEvent[], time: string) => events.filter((event) => !event.time || minutesOf(event.time) + 60 >= minutesOf(time));

/** Where it happens, for directions: the idea it came from, where we're staying, or whatever was typed. */
export function placeOf({ ideas }: Trip, { ideaId, meal, title }: DayEvent, stop?: Stop): Pick<Idea, 'name' | 'lat' | 'lng'> {
  return ideas.find((idea) => idea.id === ideaId) ?? (meal?.atStay ? stop : undefined) ?? { name: title };
}

/** One id per slot, so two people choosing at once fill the same slot. */
export const mealId = (date: string, slot: MealSlot) => `${date}:${slot}`;

export interface DayGroup {
  stop?: Stop;
  days: string[];
}

/** Every day of the trip, grouped by where we are, plus any other day with something planned. Stops without dates come last, with no days. */
export function groupDays(trip: Trip): DayGroup[] {
  const groups: DayGroup[] = [];
  const days = new Set([...trip.dayPlans, ...trip.meals].map(({ date }) => date));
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

/** What a closed day says, such as 'Dhow sail, Lukmaan' and 'Lunch to pick'. */
export function daySummary(events: DayEvent[]) {
  const isMissing = (event: DayEvent) => event.kind === 'meal' && !event.meal;
  const missing = events.filter(isMissing).map((event) => event.label!);
  return {
    planned: events.filter((event) => !isMissing(event)).map((event) => event.title).join(', '),
    missing: missing.length ? `${missing.join(' and ').replace('and D', 'and d')} to pick` : '',
  };
}
