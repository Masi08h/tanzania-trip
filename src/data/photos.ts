import nungwi from '../assets/photos/nungwi.webp';
import nungwiSmall from '../assets/photos/nungwi-small.webp';
import stoneTown from '../assets/photos/stone-town.webp';
import stoneTownSmall from '../assets/photos/stone-town-small.webp';
import sunrise from '../assets/photos/sunrise.webp';
import sunriseSmall from '../assets/photos/sunrise-small.webp';
import { matchPlace } from '../lib/matchPlace';
import type { PlacePhoto } from './suggestions';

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

/** A picture of the area, for a card without its own. Not the one that's already behind the page, if there's another. */
export function pictureFor(stopName = ''): Photo {
  const ofArea = Object.values<Photo>(photos).filter((photo) => matchPlace(stopName, photo.places));
  return ofArea.find((photo) => photo !== photoForPlace(stopName)) ?? ofArea[0] ?? photos.sunrise;
}

/** A picture on Wikimedia at one of the widths it keeps ready. No other widths work. */
export const photoAt = ({ link }: Pick<PlacePhoto, 'link'>, width: 1920 | 960 | 500) => link.replace('/960px-', `/${width}px-`);
