import type { Idea, IdeaKind, Person, Stop, Trip } from '../data/types';
import { localNow, shortDate } from './dates';
import { byDate, mealSlots } from './itinerary';

export interface RankedIdea extends Idea {
  voters: Person[];
}

export const voteId = (ideaId: string, personId: string) => `${ideaId}:${personId}`;

export const nameOf = ({ people }: Trip, personId: string) => people.find((person) => person.id === personId)?.name ?? '';

/** True once someone says we've been, or once every day we planned it for has passed. */
export function hasBeen({ dayPlans, meals }: Trip, idea: Idea, today = localNow().date) {
  if (idea.done !== undefined) return idea.done;
  const dates = [...dayPlans, ...meals].filter((item) => item.ideaId === idea.id).map((item) => item.date);
  return dates.length > 0 && dates.every((date) => date < today);
}

/** A stop's ideas of one kind that we haven't been to, most votes first. Ties stay in the order they were added. */
export function rankedIdeas(trip: Trip, stopId: string, kind: IdeaKind, today?: string): RankedIdea[] {
  return trip.ideas
    .filter((idea) => idea.stopId === stopId && idea.kind === kind && !hasBeen(trip, idea, today))
    .map((idea) => ({ ...idea, voters: trip.people.filter((person) => trip.votes.some((vote) => vote.id === voteId(idea.id, person.id))) }))
    .sort((a, b) => b.voters.length - a.voters.length);
}

/** A stop's ideas of one kind that we've been to. */
export const beenTo = (trip: Trip, stopId: string, kind: IdeaKind, today?: string) =>
  trip.ideas.filter((idea) => idea.stopId === stopId && idea.kind === kind && hasBeen(trip, idea, today));

/** When we're doing an idea, such as ['Dinner, 4 June']. */
export function plannedFor({ dayPlans, meals }: Trip, ideaId: string): string[] {
  const uses = [
    ...dayPlans.filter((plan) => plan.ideaId === ideaId).map(({ date }) => ({ date, text: shortDate(date) })),
    ...meals.filter((meal) => meal.ideaId === ideaId).map(({ date, slot }) => ({ date, text: `${mealSlots.find((item) => item.slot === slot)!.label}, ${shortDate(date)}` })),
  ];
  return uses.sort((a, b) => byDate(a.date, b.date)).map((use) => use.text);
}

/** Finds an idea in Google Maps by name, which also shows its opening hours and reviews. */
export const mapsLink = (idea: Idea, stop?: Stop) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([idea.name, stop?.name, 'Tanzania'].filter(Boolean).join(', '))}`;

/** Tidies a typed web address. Returns null if it isn't one. */
export function webLink(text: string): string | null {
  if (!text) return '';
  try {
    const url = new URL(/^[a-z][a-z\d+.-]*:/i.test(text) ? text : `https://${text}`);
    return /^https?:$/.test(url.protocol) && url.hostname.includes('.') ? url.href : null;
  } catch {
    return null;
  }
}
