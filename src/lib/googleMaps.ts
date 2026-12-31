import type { Idea, Stop } from '../data/types';
import { areaOf } from './suggestions';

/** Links that open Google Maps. They're free and need no key, and open the app on a phone that has it. */
type Place = Pick<Idea, 'name' | 'from' | 'lat' | 'lng'>;

/** The area comes from the research if it can. A stop may be called something Google has never heard of. */
function nameAndArea(place: Place, stop?: Stop) {
  const area = areaOf(place)?.name ?? stop?.name;
  return encodeURIComponent([place.name, area !== place.name && area, 'Tanzania'].filter(Boolean).join(', '));
}

/** A place's own page, with its hours, photos and reviews. */
export const mapsLink = (place: Place, stop?: Stop) => `https://www.google.com/maps/search/?api=1&query=${nameAndArea(place, stop)}`;

/** The way there from wherever the phone is. Goes by name when we don't know the spot. */
export const directionsLink = (place: Place, stop?: Stop) =>
  `https://www.google.com/maps/dir/?api=1&destination=${place.lat !== undefined && place.lng !== undefined ? `${place.lat},${place.lng}` : nameAndArea(place, stop)}`;
