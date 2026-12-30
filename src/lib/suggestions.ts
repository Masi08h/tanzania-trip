import { suggestions, type Suggestion } from '../data/suggestions';
import type { IdeaKind, Stop, Trip } from '../data/types';
import { matchPlace } from './matchPlace';

/** Researched places for a stop that nobody has added to its lists yet. */
export function suggestionsFor(trip: Trip, stop: Stop, kind: IdeaKind): Suggestion[] {
  const added = new Set(trip.ideas.filter((idea) => idea.stopId === stop.id).map((idea) => idea.name.toLowerCase()));
  return suggestions
    .filter(({ words }) => matchPlace(stop.name, words))
    .flatMap(({ items }) => items)
    .filter((item) => item.kind === kind && !added.has(item.name.toLowerCase()));
}
