import type { PlacePhoto } from '../src/data/suggestions';

/** One place in the book. Its photo, score, price, hours and website come from the research. */
export interface Entry {
  /** Its name in the research. */
  place: string;
  /** The town, when its region has several. */
  at?: string;
  text: string;
  /** A real risk. */
  careful?: string;
  /** What's known about gluten here, beyond the mark. */
  gluten?: string;
  /** These replace the research's own words. Empty leaves them out. */
  price?: string;
  hours?: string;
}

/** Places to eat of one kind. */
export interface FoodGroup {
  type: string;
  entries: Entry[];
}

/** A wide photo from Wikimedia Commons, for the cover or the start of a chapter. */
export type WidePhoto = Pick<PlacePhoto, 'link' | 'page' | 'shows' | 'credit'>;

/** A chapter: one part of the country. */
export interface Region {
  id: string;
  title: string;
  photo: WidePhoto;
  intro: string;
  /** Its areas, by their names in the research. */
  areas: { name: string; text: string }[];
  tips: string[];
  todo: { top: Entry[]; more: Entry[] };
  food: { top: Entry[]; groups: FoodGroup[] };
}
