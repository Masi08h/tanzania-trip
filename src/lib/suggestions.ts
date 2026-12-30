import { suggestions, type Suggestion } from '../data/suggestions';
import type { Idea, IdeaKind, Stop, Trip } from '../data/types';
import { matchPlace } from './matchPlace';

/** What we know about a destination, or undefined if it hasn't been researched. */
export const aboutPlace = (stop: Stop) => suggestions.find(({ words }) => matchPlace(stop.name, words));

/** The research on a place, by its name. */
export const researchOn = (name: string): Suggestion | undefined =>
  suggestions.flatMap(({ items }) => items).find((item) => item.name.toLowerCase() === name.toLowerCase());

/** Where to put a place on the map: its own spot, or the one from the research. `isRough` means it's only in the right area. */
export function spotOf(place: Suggestion | Idea): { at: [lat: number, lng: number]; isRough: boolean } | undefined {
  if ('id' in place && place.lat !== undefined && place.lng !== undefined) return { at: [place.lat, place.lng], isRough: false };
  const research = 'id' in place ? researchOn(place.name) : place;
  return research && { at: research.at, isRough: research.rough === true };
}

/** Researched places for a destination that nobody has added yet. */
export const suggestionsFor = ({ ideas }: Trip, stop: Stop): Suggestion[] =>
  (aboutPlace(stop)?.items ?? []).filter((item) => !ideas.some((idea) => idea.stopId === stop.id && idea.name.toLowerCase() === item.name.toLowerCase()));

export const newSuggestions = (trip: Trip, stop: Stop, kind: IdeaKind) => suggestionsFor(trip, stop).filter((item) => item.kind === kind);
