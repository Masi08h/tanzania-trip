import { suggestions, type GlutenDegree, type Suggestion } from '../../src/data/suggestions';
import { slugOf } from '../../src/lib/slug';
import type { Entry } from '../types';

const research = new Map(suggestions.flatMap(({ items }) => items).map((item) => [item.name, item]));

/** "4.7 on Tripadvisor (799)". If the score is for something wider, the brackets say so too. */
export function scoreOf({ rating }: Pick<Suggestion, 'rating'>) {
  if (!rating) return undefined;
  const { score, count, where } = rating;
  // Which site passed the score on doesn't matter to a reader.
  const [, site, note] = /^(\w+)(?: \((.+)\))?$/.exec(where.replace(/, shown on Wanderlog| \(shown on Wanderlog\)/, '')) ?? [];
  if (!site) throw new Error(`Can't tell which site a score is from: ${where}`);
  return `${score.toFixed(1)} on ${site} (${[count.toLocaleString('en'), note].filter(Boolean).join(', ')})`;
}

/** Longer addresses than this don't fit a line, and nobody would type them. */
const LONG_ADDRESS = 34;

/** An address the way people write it, without the parts a browser fills in. A long one is only its site. */
export function shortAddress(address: string) {
  const { hostname, pathname } = new URL(address);
  const site = hostname.replace(/^www\./, '');
  const page = (site + pathname).replace(/\/$/, '');
  return page.length > LONG_ADDRESS ? site : page;
}

/** What the badge says. A known problem always counts most. */
export const glutenDegreeOf = ({ gluten }: Pick<Suggestion, 'gluten'>): GlutenDegree | 'nothing' =>
  !gluten ? 'nothing' : gluten.level === 'unsafe' ? 'risk' : gluten.degree ?? 'tag';

/** Everything to print about a place: the book's own words where it has them, and the research for the rest. */
export function detailsOf(entry: Entry) {
  const place = research.get(entry.place);
  if (!place?.photo) throw new Error(`There's no research, or no photo, for ${entry.place}`);
  const { kind, icon, photo, closed, splurge, website, price, hours } = place;
  return {
    id: slugOf(entry.place),
    kind, icon, photo, closed, splurge, website,
    price: entry.price ?? price,
    hours: entry.hours ?? hours,
    score: scoreOf(place),
    glutenDegree: glutenDegreeOf(place),
  };
}
