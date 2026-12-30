import type { Idea, Stop } from '../data/types';
import { positionOf } from '../data/places';
import type { TripStore } from '../state/tripStore';

/** How far from the stop to look, in degrees. About 100 km. */
const NEARBY = 1;

/**
 * Looks up a new idea by name and puts it on the map. If it isn't found, people can place it by hand.
 *
 * Uses OpenStreetMap's free search, which allows one lookup a second for the whole app, no bulk use
 * and no search-as-you-type: https://operations.osmfoundation.org/policies/nominatim/
 * So look up once, when someone adds an idea, and keep the answer.
 */
export async function putOnMap(store: TripStore, idea: Idea, stop?: Stop) {
  if (idea.lat !== undefined || !stop) return;
  const near = positionOf(stop.name);
  if (!near) return;
  const [lat, lng] = near;
  const query = new URLSearchParams({
    q: idea.name,
    format: 'jsonv2',
    limit: '1',
    countrycodes: 'tz',
    bounded: '1',
    viewbox: [lng - NEARBY, lat - NEARBY, lng + NEARBY, lat + NEARBY].join(),
  });
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${query}`);
    const [found] = (await response.json()) as { lat: string; lon: string }[];
    const current = store.get().ideas.find((item) => item.id === idea.id);
    // It may have been undone, or placed by hand, while we were looking.
    if (found && current && current.lat === undefined) store.put('ideas', { ...current, lat: Number(found.lat), lng: Number(found.lon) });
  } catch {
    // No signal, or blocked as in the preview.
  }
}
