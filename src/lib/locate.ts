import type { Idea, Stop } from '../data/types';
import { positionOf } from '../data/places';
import type { TripStore } from '../state/tripStore';

/** How far from the stop to look for an idea, in degrees. About 100 km. */
const NEARBY = 1;

/**
 * Finds a place in Tanzania by name. Returns nothing if it isn't found or there's no signal,
 * and then people can place it by hand.
 *
 * Uses OpenStreetMap's free search, which allows one lookup a second for the whole app, no bulk use
 * and no search-as-you-type: https://operations.osmfoundation.org/policies/nominatim/
 * So look up once, when someone adds something, and keep the answer. Several at once wait their turn.
 */
let queue: Promise<unknown> = Promise.resolve();
function lookUp(name: string, near?: [lat: number, lng: number]) {
  const found = queue.then(() => search(name, near));
  queue = found.then(() => new Promise((resolve) => setTimeout(resolve, 1000)));
  return found;
}

async function search(name: string, near?: [lat: number, lng: number]) {
  const query = new URLSearchParams({ q: name, format: 'jsonv2', limit: '1', countrycodes: 'tz' });
  if (near) {
    const [lat, lng] = near;
    query.set('bounded', '1');
    query.set('viewbox', [lng - NEARBY, lat - NEARBY, lng + NEARBY, lat + NEARBY].join());
  }
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
    const [found] = (await response.json()) as { lat: string; lon: string }[];
    return found && { lat: Number(found.lat), lng: Number(found.lon) };
  } catch {
    return undefined;
  }
}

/** Puts a new idea on the map, looking near its stop. */
export async function putIdeaOnMap(store: TripStore, idea: Idea, stop?: Stop) {
  const near = stop && positionOf(stop);
  if (idea.lat !== undefined || !near) return;
  const found = await lookUp(idea.name, near);
  const current = store.get().ideas.find((item) => item.id === idea.id);
  // It may have been undone, or placed by hand, while we were looking.
  if (found && current && current.lat === undefined) store.put('ideas', { ...current, ...found });
}

/** Puts a stop on the map, if the app doesn't already know where it is. */
export async function putStopOnMap(store: TripStore, stop: Stop) {
  if (positionOf(stop)) return;
  const found = await lookUp(stop.name);
  const current = store.get().stops.find((item) => item.id === stop.id);
  if (found && current && current.name === stop.name && current.lat === undefined) store.put('stops', { ...current, ...found });
}
