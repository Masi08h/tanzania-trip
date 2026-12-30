import { positionOf } from '../data/places';
import type { Stop, Trip } from '../data/types';
import { addDays } from './dates';
import { kmBetween } from './distance';
import { daysAt, groupDays, routeOf, stopOn, tripDates } from './itinerary';

/** The destination this phone is showing, and how it was chosen. It's never sent to anyone. */
export interface SavedPlace {
  stopId: string;
  /** The day it was chosen. */
  date: string;
  /** True if it came from the phone's location, so the app may check again on another day. */
  follow: boolean;
}

/** Parks are big, so this reaches well past the stop itself. */
const NEAR_KM = 150;

/** Which destination to show. During the trip we move on, so a choice only lasts for the day it was made. */
export function stopToShow(trip: Trip, today: string, saved?: SavedPlace): Stop | undefined {
  const route = routeOf(trip.stops);
  const planned = stopOn(trip, today);
  if (planned && saved?.date !== today) return planned;
  return route.find((stop) => stop.id === saved?.stopId) ?? planned ?? route[0];
}

/** The destination someone is at, or nothing if they aren't near one. */
export function stopNear({ stops }: Trip, spot: { lat: number; lng: number }): Stop | undefined {
  const distance = (stop: Stop) => {
    const at = positionOf(stop);
    return at ? kmBetween({ lat: at[0], lng: at[1] }, spot)! : Infinity;
  };
  const closest = [...stops].sort((a, b) => distance(a) - distance(b))[0];
  return closest && distance(closest) <= NEAR_KM ? closest : undefined;
}

/** The day to start from: today if we're there, otherwise our first day there. Empty while it has no dates. */
export function startDay(trip: Trip, stop: Stop, today: string): string {
  const days = daysAt(trip, stop);
  return days.includes(today) ? today : days[0] ?? '';
}

/** Up to this many days in a row, stopping when the trip or its plans do. */
export function daysFrom(trip: Trip, start: string, length: number): string[] {
  const last = groupDays(trip).flatMap(({ days }) => days).at(-1) ?? tripDates(trip)?.end ?? '';
  return Array.from({ length }, (_, index) => addDays(start, index)).filter((date, index) => index === 0 || date <= last);
}
