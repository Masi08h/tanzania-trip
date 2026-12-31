import type { IconName } from '../src/components/Icon.tsx';
import type { GlutenDegree, PartOfDay, PlacePhoto, Suggestion, Suggestions } from '../src/data/suggestions.ts';
import type { IdeaKind } from '../src/data/types.ts';
import { slugOf } from '../src/lib/slug.ts';

/** One file in research/data. research/BRIEF.md explains every part. */
export interface Section {
  areas: { name: string; words?: string[]; about?: string; tips?: string[] }[];
  places: ResearchPlace[];
}
export interface ResearchPlace {
  name: string;
  /** Names it had before, so plans saved under those keep their details. */
  formerly?: string[];
  area: string;
  kind: IdeaKind;
  icon: IconName;
  what: string;
  why: string;
  mayJune: string;
  price: string;
  at: [lat: number, lng: number];
  rough: boolean;
  best?: PartOfDay[];
  start?: string;
  splurge?: boolean;
  hours?: string;
  caution?: string;
  website?: string;
  websitePicture?: boolean;
  rating?: { score: number; count: number; where: string };
  gluten?: { level: 'food' | 'unsafe' | 'none'; degree?: GlutenDegree | 'nothing'; note?: string };
  photo?: PlacePhoto;
  sources: { url: string }[];
  checked?: string;
}

/** The only pictures the app may link to: free ones on Wikimedia, at a width it keeps ready. */
const isPicture = ({ link, page, shows, credit }: PlacePhoto) => link.startsWith('https://upload.wikimedia.org/') && page.startsWith('https://commons.wikimedia.org/') && Boolean(shows && credit);

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Leaves out the parts that only say something wasn't found: 'Cheap; no figures found' becomes 'Cheap'. */
export const known = (text = '') =>
  capital(text.split(/;\s*/).filter((part) => !/\bnot found\b|^no\b.*\bfound\b/i.test(part)).join('; '));

/** Only reports that nothing was found, checked or confirmed. */
const SAYS_NOTHING = /^(no|nothing)\b.*\b(closures?|found|seen|checked|report)\b|^we found (no|nothing)\b|\bnot (found|checked|confirmed)$|^listed as open\b/i;
/** Never left out, whatever else the sentence says. */
const WARNS = /\b(closed|closes|shuts?|cancel\w*|rough|flood\w*|mud\w*|slipper\w*|avoid)\b/i;

/** What a note about May and June really tells us, without the parts that say nobody found anything. Often that's nothing at all. */
export const worthSaying = (text = '') =>
  text
    .split(/(?<=\.)\s+/)
    .map((sentence) => sentence.replace(/\.$/, '').split(/;\s*/).filter((part) => WARNS.test(part) || !SAYS_NOTHING.test(part)).join('; '))
    .filter(Boolean)
    .map((sentence) => `${capital(sentence)}.`)
    .join(' ');

/** 'Closed in May', or however the research starts when a place closes for the rains. */
export const closedIn = (mayJune = '') => /^[^.:]*\bclosed\b[^.:]*\bMay\b[^.:]*/i.exec(mayJune)?.[0];

/** Pages that list many places say little about any one of them. */
const isList = (url: string) => /wanderlog\.com\/list|tripadvisor\.[^/]+\/(Restaurants|Attractions)-/.test(url);

/** Nothing found is the same as no check at all. */
function glutenOf({ gluten, checked = '' }: ResearchPlace): Suggestion['gluten'] {
  if (!gluten || gluten.level === 'none') return undefined;
  const { level, degree, note = '' } = gluten;
  return { level, ...(degree && degree !== 'nothing' && { degree }), by: '', date: checked, note };
}

function toSuggestion(place: ResearchPlace): Suggestion {
  const { kind, name, formerly, icon, at, rough, best, start, splurge, why, rating, caution, website, websitePicture, photo } = place;
  return {
    kind, name, formerly, icon, at,
    rough: rough || undefined,
    note: place.what,
    price: known(place.price),
    link: website || place.sources.find(({ url }) => !isList(url))?.url || '',
    best, start,
    splurge: splurge || undefined,
    closed: closedIn(place.mayJune),
    gluten: glutenOf(place),
    photo: photo && { link: photo.link, page: photo.page, shows: photo.shows, credit: photo.credit, isPlace: photo.isPlace },
    why,
    mayJune: worthSaying(place.mayJune) || undefined,
    rating,
    hours: known(place.hours) || undefined,
    caution: caution || undefined,
    website: website || undefined,
    websitePicture: websitePicture || undefined,
  };
}

/** What has to be put right in the research before the app can use it. */
export function problemsIn(sections: Section[]): string[] {
  const seen = new Map<string, string>();
  return sections.flatMap(({ places }) => places).flatMap(({ name, gluten, photo }) => {
    const twin = seen.get(slugOf(name));
    seen.set(slugOf(name), name);
    return [
      ...(twin ? [`${name}: two places have this name`] : []),
      ...(gluten && !['food', 'unsafe', 'none'].includes(gluten.level) ? [`${name}: research can't confirm a kitchen, only one of us can`] : []),
      ...(gluten?.level === 'none' && gluten.degree && gluten.degree !== 'nothing' ? [`${name}: its gluten level says nothing was found, but its degree says otherwise`] : []),
      ...(photo && !isPicture(photo) ? [`${name}: its photo needs a link and a page on Wikimedia, what it shows and a credit`] : []),
    ];
  });
}

/**
 * The research as the app uses it. `before` is what the app has now: anything in it that's gone from the research
 * is kept to one side, because someone may have it in their plans.
 */
export function fromResearch(sections: Section[], before: Suggestions): Suggestions {
  const areas = sections.flatMap(({ areas: parts, places }) => parts.map(({ name, words = [], about = '', tips = [] }) => (
    { name, words, about, tips, items: places.filter((place) => place.area === name).map(toSuggestion) }
  ))).filter(({ about, items }) => about || items.length);
  const names = new Set(areas.flatMap(({ items }) => items).flatMap(({ name, formerly = [] }) => [name, ...formerly]).map(slugOf));
  const retired = [...before.areas.flatMap(({ items }) => items), ...before.retired].filter(({ name }) => !names.has(slugOf(name)));
  return { areas, retired };
}
