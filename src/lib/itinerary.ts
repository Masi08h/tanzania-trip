import type { Booking, Meal, MealSlot, Stop, Trip } from '../data/types';

export interface DayEvent {
  id: string;
  kind: 'booking' | 'plan' | 'meal';
  /** Used for order and for working out what's next. */
  time: string;
  /** Shown in place of the time, for meals. */
  label?: string;
  title: string;
  /** Set for meal slots. `meal` is missing until someone chooses. */
  slot?: MealSlot;
  meal?: Meal;
}

/** Every day of the trip gets these. The times only place them among the day's other plans. */
export const mealSlots: { slot: MealSlot; label: string; time: string }[] = [
  { slot: 'lunch', label: 'Lunch', time: '12:30' },
  { slot: 'dinner', label: 'Dinner', time: '19:00' },
];

/** Dates sort as text. Undecided ones go last. */
export const byDate = (a: string, b: string) => (a || '9999').localeCompare(b || '9999');

export const bookingName = (booking: Booking) =>
  booking.kind === 'flight' ? `Fly ${booking.from} to ${booking.to}` : booking.title;

/** First and last day of the trip, or null while no stop has dates. */
export function tripDates({ stops }: Trip) {
  const dated = stops.filter((stop) => stop.arrive && stop.leave);
  if (!dated.length) return null;
  return {
    start: dated.map((stop) => stop.arrive).sort()[0],
    end: dated.map((stop) => stop.leave).sort().at(-1)!,
  };
}

/** Where we are on a date. On a travel day, that's the place we're arriving in. */
export function stopOn({ stops }: Trip, date: string): Stop | undefined {
  return stops.filter((stop) => stop.arrive && stop.arrive <= date && date <= stop.leave).sort((a, b) => byDate(b.arrive, a.arrive))[0];
}

/** Where we sleep that night. */
export function stayOn({ bookings }: Trip, date: string): Booking | undefined {
  return bookings.find((booking) => booking.kind === 'stay' && booking.date && booking.date <= date && date < booking.endDate);
}

/** Everything on a date, in time order. Days with a stop always include the meal slots. */
export function eventsOn(trip: Trip, date: string): DayEvent[] {
  const booked: DayEvent[] = trip.bookings
    .filter((booking) => booking.kind !== 'stay' && booking.date === date)
    .map((booking) => ({ id: booking.id, kind: 'booking', time: booking.time, title: bookingName(booking) }));
  const planned: DayEvent[] = trip.dayPlans
    .filter((plan) => plan.date === date)
    .map(({ id, time, title }) => ({ id, kind: 'plan', time, title }));
  const meals: DayEvent[] = mealSlots.map(({ slot, label, time }) => {
    const meal = trip.meals.find((item) => item.date === date && item.slot === slot);
    return { id: mealId(date, slot), kind: 'meal', time, label, slot, meal, title: meal?.title ?? 'Not chosen yet' };
  });
  const shown = stopOn(trip, date) ? meals : meals.filter((event) => event.meal);
  return [...booked, ...planned, ...shown].sort((a, b) => byDate(a.time, b.time));
}

/** One id per slot, so two people choosing at once fill the same slot. */
export const mealId = (date: string, slot: MealSlot) => `${date}:${slot}`;
