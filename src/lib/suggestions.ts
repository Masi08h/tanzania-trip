import { positionOf } from '../data/places';
import { retired, suggestions, type Area, type Suggestion } from '../data/suggestions';
import type { Idea, IdeaKind, Position, Stop, Trip } from '../data/types';
import { kmForTheDay } from './distance';
import { matchPlace } from './matchPlace';
import { placesAt } from './nearby';
import { slugOf } from './slug';

/** By every name a place has had. Its name now goes in last, so an old name never hides another place. */
const byName = new Map<string, Suggestion>([
  ...retired.map((place) => [slugOf(place.name), place] as const),
  ...suggestions.flatMap(({ items }) => items.flatMap((place) => (place.formerly ?? []).map((name) => [slugOf(name), place] as const))),
  ...suggestions.flatMap(({ items }) => items.map((place) => [slugOf(place.name), place] as const)),
]);
const areas = new Map(suggestions.flatMap((area) => area.items.map((place) => [place, area] as const)));

type Named = Pick<Idea, 'name' | 'from'>;
/** The research on a place, by its name or by the suggestion it was saved from. */
export const researchOn = ({ name, from = '' }: Named): Suggestion | undefined => byName.get(slugOf(name)) ?? byName.get(from);

/** The part of the country a researched place is in. */
export function areaOf(place: Named): Area | undefined {
  const research = researchOn(place);
  return research && areas.get(research);
}

/** The same for a researched place before and after one of us saves it, whatever it's called. */
export function keyOf(place: Suggestion | Idea): string {
  const research = researchOn(place);
  return research ? slugOf(research.name) : 'id' in place ? place.id : slugOf(place.name);
}

/** Where to put a place on the map: its own spot, or the one from the research. `isRough` means it's only in the right area. */
export function spotOf(place: Suggestion | Idea): { at: Position; isRough: boolean } | undefined {
  if ('id' in place && place.lat !== undefined && place.lng !== undefined) return { at: [place.lat, place.lng], isRough: false };
  const research = 'id' in place ? researchOn(place) : place;
  return research && { at: research.at, isRough: research.rough === true };
}

/** Further than this, in km, what we know about an area doesn't cover where we're staying. */
const SAME_AREA = 25;

/** What we know about where we're staying: the part of the country its name says, or else the closest one. */
export function aboutPlace(stop: Stop): Area | undefined {
  const at = positionOf(stop);
  const named = suggestions.filter(({ about, words }) => about && matchPlace(stop.name, words));
  const kmTo = ({ items }: Area) => (at ? Math.min(...items.map((place) => kmForTheDay(at, place.at))) : Infinity);
  const [closest] = (named.length ? named : suggestions.filter((area) => area.about && kmTo(area) < SAME_AREA)).sort((a, b) => kmTo(a) - kmTo(b));
  return closest;
}

/** How far a place is from where we're staying, in km. Infinity if we don't know, or if it's not a day trip. */
export function kmFrom(stop: Stop, place: Suggestion | Idea): number {
  const from = positionOf(stop);
  const to = spotOf(place)?.at;
  return from && to ? kmForTheDay(from, to) : Infinity;
}

/** Closer than this, in km, how far it is doesn't matter. */
const CLOSE = 10;

/** Such as 'Paje and Michamvi, about 40 km away', for a place that isn't close to where we're staying. Otherwise empty. */
export function howFar(stop: Stop | undefined, place: Suggestion | Idea): string {
  const km = stop ? kmFrom(stop, place) : Infinity;
  if (!stop || km <= CLOSE || km === Infinity) return '';
  const area = areaOf(place);
  const away = `about ${Math.round(km / 5) * 5} km away`;
  return area && area !== aboutPlace(stop) ? `${area.name}, ${away}` : away.replace('a', 'A');
}

/** Researched places for a destination that nobody has added yet. */
export function suggestionsFor({ ideas, stops }: Trip, stop: Stop): Suggestion[] {
  const saved = new Set(ideas.filter((idea) => idea.stopId === stop.id).map(researchOn));
  return placesAt(stops, stop).filter((place) => !saved.has(place));
}

export const newSuggestions = (trip: Trip, stop: Stop, kind: IdeaKind) => suggestionsFor(trip, stop).filter((item) => item.kind === kind);
