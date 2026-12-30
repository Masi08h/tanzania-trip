import { suggestions, type Suggestion } from '../data/suggestions';
import type { IdeaKind, Stop, Trip } from '../data/types';
import { matchPlace } from './matchPlace';

/** Researched places for a destination. */
export const suggestionsFor = (stop: Stop, kind: IdeaKind): Suggestion[] =>
  suggestions.filter(({ words }) => matchPlace(stop.name, words)).flatMap(({ items }) => items).filter((item) => item.kind === kind);

/** The idea a suggestion became, if someone has added it. */
export const addedAs = ({ ideas }: Trip, stop: Stop, { name }: Suggestion) =>
  ideas.find((idea) => idea.stopId === stop.id && idea.name.toLowerCase() === name.toLowerCase());

/** The ones nobody has added yet. */
export const newSuggestions = (trip: Trip, stop: Stop, kind: IdeaKind) => suggestionsFor(stop, kind).filter((item) => !addedAs(trip, stop, item));
