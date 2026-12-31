import { positionOf } from '../data/places';
import { suggestions, type Suggestion } from '../data/suggestions';
import type { Stop } from '../data/types';
import { kmForTheDay } from './distance';

/** As far as people go and come back in a day, in a straight line, in km. Kilimanjaro's lower slopes are about 95 from Arusha. */
const DAY_TRIP = 110;
/** Stops this close to each other share the places around them. */
const SAME_TOWN = 10;

/** Each place goes with the closest stop on our route, so it's only offered once. */
function sortOut(stops: Stop[]) {
  const lists = new Map(stops.map(({ id }) => [id, [] as Suggestion[]]));
  const starts = stops.flatMap((stop) => { const at = positionOf(stop); return at ? [{ id: stop.id, at }] : []; });
  for (const place of suggestions.flatMap(({ items }) => items)) {
    const trips = starts.map(({ id, at }) => ({ id, km: kmForTheDay(at, place.at) }));
    const shortest = Math.min(DAY_TRIP, ...trips.map(({ km }) => km));
    for (const { id, km } of trips) if (km <= DAY_TRIP && km <= shortest + SAME_TOWN) lists.get(id)!.push(place);
  }
  return lists;
}

/** Worked out once for each route. The list of stops is replaced whenever one changes. */
const sorted = new WeakMap<Stop[], Map<string, Suggestion[]>>();

/** The researched places that go with a stop. */
export function placesAt(stops: Stop[], { id }: Stop): Suggestion[] {
  if (!sorted.has(stops)) sorted.set(stops, sortOut(stops));
  return sorted.get(stops)!.get(id) ?? [];
}
