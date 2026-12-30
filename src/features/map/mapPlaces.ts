import type { IconName } from '../../components/Icon';
import type { Stop, Trip } from '../../data/types';
import { addedIdeas, isSaved, type Place } from '../../lib/guide';
import { hasBeen } from '../../lib/ideas';
import { researchOn, spotOf, suggestionsFor } from '../../lib/suggestions';

/** Somewhere to go, as the map shows it. */
export interface MapPlace {
  key: string;
  place: Place;
  stop: Stop;
  at: [lat: number, lng: number];
  isRough: boolean;
  icon: IconName;
  /** Where it is on the calendar, if it's there. */
  status?: string;
  done: boolean;
}

/** Stays the same when a researched place becomes one of ours, so its card stays open. */
export const keyOf = (place: Place) => (isSaved(place) && !researchOn(place.name) ? place.id : `research:${place.name.toLowerCase()}`);

/** Every place with a spot, ours and researched, for the stops on our route. */
export function mapPlaces(trip: Trip, route: Stop[]): MapPlace[] {
  const added = addedIdeas(trip);
  return route.flatMap((stop) => {
    const ours = trip.ideas.filter((idea) => idea.stopId === stop.id && !idea.atStay);
    return [...ours, ...suggestionsFor(trip, stop)].flatMap((place): MapPlace[] => {
      const spot = spotOf(place);
      if (!spot) return [];
      const icon = (isSaved(place) ? researchOn(place.name)?.icon : place.icon) ?? (place.kind === 'food' ? 'food' : 'todo');
      return [{ key: keyOf(place), place, stop, ...spot, icon, status: isSaved(place) ? added.get(place.id) : undefined, done: isSaved(place) && hasBeen(trip, place) }];
    });
  });
}
