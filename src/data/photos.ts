import nungwi from '../assets/photos/nungwi.webp';
import nungwiSmall from '../assets/photos/nungwi-small.webp';
import stoneTown from '../assets/photos/stone-town.webp';
import stoneTownSmall from '../assets/photos/stone-town-small.webp';
import sunrise from '../assets/photos/sunrise.webp';
import sunriseSmall from '../assets/photos/sunrise-small.webp';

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
    places: ['zanzibar', 'nungwi'],
  },
  stoneTown: {
    large: stoneTown,
    small: stoneTownSmall,
    alt: 'Carved doorway in Stone Town',
    credit: 'Richard Mortel, CC BY 2.0, Wikimedia Commons',
    places: ['stone town'],
  },
} satisfies Record<string, Photo>;

export function photoForPlace(name = ''): Photo | undefined {
  const place = name.toLowerCase();
  return Object.values(photos).find((photo) => photo.places.some((word) => place.includes(word)));
}
