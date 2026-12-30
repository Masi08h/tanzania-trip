import { suggestions, type Suggestion } from '../data/suggestions';
import type { IdeaKind, Stop, Trip } from '../data/types';
import { matchPlace } from './matchPlace';

/** What we know about a destination, or undefined if it hasn't been researched. */
export const aboutPlace = (stop: Stop) => suggestions.find(({ words }) => matchPlace(stop.name, words));

/** The research on a place, by its name. */
export const researchOn = (name: string): Suggestion | undefined =>
  suggestions.flatMap(({ items }) => items).find((item) => item.name.toLowerCase() === name.toLowerCase());

/** Researched places nobody has added yet. */
export const newSuggestions = ({ ideas }: Trip, stop: Stop, kind: IdeaKind): Suggestion[] =>
  (aboutPlace(stop)?.items ?? []).filter((item) => item.kind === kind && !ideas.some((idea) => idea.stopId === stop.id && idea.name.toLowerCase() === item.name.toLowerCase()));
