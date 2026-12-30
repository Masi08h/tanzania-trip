import type { Booking, Stop, Trip } from '../data/types';

export interface DayEvent {
  id: string;
  time: string;
  title: string;
  booked: boolean;
}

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

/** Day plans, flights and tours for a date, in time order. */
export function eventsOn({ bookings, dayPlans }: Trip, date: string): DayEvent[] {
  const booked = bookings
    .filter((booking) => booking.kind !== 'stay' && booking.date === date)
    .map((booking) => ({ id: booking.id, time: booking.time, title: bookingName(booking), booked: true }));
  const planned = dayPlans.filter((plan) => plan.date === date).map(({ id, time, title }) => ({ id, time, title, booked: false }));
  return [...booked, ...planned].sort((a, b) => byDate(a.time, b.time));
}
