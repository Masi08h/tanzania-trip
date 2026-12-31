import type { IconName } from '../components/Icon';
import research from './suggestions.json';
import type { GlutenCheck, IdeaKind } from './types';

export type PartOfDay = 'morning' | 'afternoon' | 'evening';

/** A free picture on Wikimedia Commons. The app links to it and never keeps a copy of its own. */
export interface PlacePhoto {
  /** The 960 pixels wide one. `photoAt` in photos.ts gives the other sizes. */
  link: string;
  /** The picture's own page, for the credit. */
  page: string;
  /** What's in the picture, in a few words. */
  shows: string;
  credit: string;
  /** False for a picture of something like it. The app then says so. */
  isPlace: boolean;
}

/**
 * How far the evidence on gluten goes, best first: someone avoiding gluten ate there and was fine, the place itself offers
 * gluten-free dishes, only a label or a mention, or signs of flour or shared fryers. None of them means a kitchen is safe.
 */
export type GlutenDegree = 'reports' | 'menu' | 'tag' | 'risk';

export interface Suggestion {
  kind: IdeaKind;
  name: string;
  /** What it was called before. Someone may have saved it under that name. */
  formerly?: string[];
  /** What it is, in a sentence. */
  note: string;
  price: string;
  /** Its own website, or else a page about it. */
  link: string;
  /** Its sign on the map. */
  icon: IconName;
  /** Where it is on the map. Kept here so the app never has to look it up. */
  at: [lat: number, lng: number];
  /** True when we only know its street or area. Directions then go by name, so Google Maps finds the real spot. */
  rough?: boolean;
  /** The only parts of the day it suits. Missing means any time. */
  best?: PartOfDay[];
  /** For something to do: when it usually starts, if `best` doesn't say enough. */
  start?: string;
  /** Costs more than we usually spend. The guide puts these forward later. */
  splurge?: boolean;
  /** Set if it closes in May: what to say about that on its card. */
  closed?: string;
  /** Only from a source, and never 'kitchen': that takes one of us asking. */
  gluten?: GlutenCheck & { level: 'food' | 'unsafe'; degree?: GlutenDegree };
  photo?: PlacePhoto;

  // The rest only shows on its details.
  /** Why it's worth it. */
  why?: string;
  /** What May and June are like there, if there's something to say. */
  mayJune?: string;
  rating?: { score: number; count: number; where: string };
  hours?: string;
  /** A real risk, such as strong currents. */
  caution?: string;
  /** Only its own. */
  website?: string;
  /** True once one of us has seen that the picture its website offers for link previews is a photo of the place, not a logo. */
  websitePicture?: boolean;
}

/** A part of the country, and what a guide would tell us on arrival. */
export interface Area {
  name: string;
  /** Matched against a stop's name. */
  words: string[];
  about: string;
  tips: string[];
  items: Suggestion[];
}

export interface Suggestions {
  areas: Area[];
  /** No longer suggested, but someone may have one in their plans. */
  retired: Suggestion[];
}

/**
 * The researched places. `npm run places` makes them from the research folder, so change them there.
 * Places close and change, so check again before relying on one.
 */
export const { areas: suggestions, retired } = research as unknown as Suggestions;

/** Offered where we have no research. These are only ideas, not places anyone checked. */
export const generalIdeas: Pick<Suggestion, 'name' | 'note'>[] = [
  { name: 'Walk around the area', note: 'Ask where we are staying which way is good.' },
  { name: 'Visit the local market', note: 'Good for fruit, fabric and gifts.' },
  { name: 'Watch the sunset', note: 'Usually between 6 and 7 pm.' },
  { name: 'Rest and swim', note: 'If where we are staying has a pool or a beach.' },
];
