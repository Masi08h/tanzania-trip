import type { IconName } from '../../components/Icon';
import { suggestions } from '../../data/suggestions';
import type { Position, Stop, Trip } from '../../data/types';
import { addedIdeas, isSaved, type Place } from '../../lib/guide';
import { hasBeen } from '../../lib/ideas';
import { placesAt } from '../../lib/nearby';
import { keyOf, researchOn, spotOf } from '../../lib/suggestions';

/** Somewhere to go, as the map shows it. */
export interface MapPlace {
  key: string;
  place: Place;
  /** The stop it goes with. Missing when it's too far from all of them for a day trip. */
  stop?: Stop;
  at: Position;
  isRough: boolean;
  icon: IconName;
  /** Where it is on the calendar, if it's there. */
  status?: string;
  done: boolean;
}

/** Every place with a spot: ours, then everything researched, whether or not our route goes there. */
export function mapPlaces(trip: Trip, route: Stop[]): MapPlace[] {
  const added = addedIdeas(trip);
  const found = new Map<string, MapPlace>();
  function add(place: Place, stop?: Stop) {
    const key = keyOf(place);
    const spot = spotOf(place);
    // Two stops can share a place. It still gets one pin.
    if (!spot || found.has(key)) return;
    found.set(key, { key, place, stop, ...spot, icon: researchOn(place)?.icon ?? place.kind, status: isSaved(place) ? added.get(place.id) : undefined, done: isSaved(place) && hasBeen(trip, place) });
  }
  for (const stop of route) for (const idea of trip.ideas) if (idea.stopId === stop.id && !idea.atStay) add(idea, stop);
  for (const stop of route) for (const place of placesAt(trip.stops, stop)) add(place, stop);
  for (const { items } of suggestions) for (const place of items) add(place);
  return [...found.values()];
}
