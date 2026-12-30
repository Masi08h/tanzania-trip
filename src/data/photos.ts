import nungwi from '../assets/photos/nungwi.webp';
import nungwiSmall from '../assets/photos/nungwi-small.webp';
import stoneTown from '../assets/photos/stone-town.webp';
import stoneTownSmall from '../assets/photos/stone-town-small.webp';
import sunrise from '../assets/photos/sunrise.webp';
import sunriseSmall from '../assets/photos/sunrise-small.webp';
import { matchPlace } from '../lib/matchPlace';

export interface Photo {
  large: string;
  /** Used for thumbnails and, blurred, behind the glass. */
  small: string;
  alt: string;
  credit: string;
  /** Words in a stop's name that this photo suits. */
  places: string[];
}

/** To add a photo: put a large and a small copy in assets/photos, then add an entry here. */
export const photos = {
  sunrise: {
    large: sunrise,
    small: sunriseSmall,
    alt: 'Sunrise over the Serengeti',
    credit: 'Giles Laurent, CC BY-SA 4.0, Wikimedia Commons',
    places: ['serengeti'],
  },
  nungwi: {
    large: nungwi,
    small: nungwiSmall,
    alt: 'Nungwi beach, Zanzibar',
    credit: 'ObonyoML, CC BY-SA 4.0, Wikimedia Commons',
    places: ['nungwi', 'zanzibar'],
  },
  stoneTown: {
    large: stoneTown,
    small: stoneTownSmall,
    alt: 'Carved doorway in Stone Town',
    credit: 'Richard Mortel, CC BY 2.0, Wikimedia Commons',
    places: ['stone town', 'zanzibar'],
  },
} satisfies Record<string, Photo>;

export function photoForPlace(name = ''): Photo | undefined {
  return Object.values(photos).find((photo) => matchPlace(name, photo.places));
}

/**
 * The picture for a plan: its own if we have one, or one from the area.
 * For now there are only a few photos, so the area's stands in for most places.
 */
export function pictureFor(title = '', stopName = ''): Photo {
  const all: Photo[] = Object.values(photos);
  const ofArea = all.filter((photo) => matchPlace(stopName, photo.places));
  return photoForPlace(title) ?? ofArea.find((photo) => photo !== photoForPlace(stopName)) ?? ofArea[0] ?? photos.sunrise;
}
