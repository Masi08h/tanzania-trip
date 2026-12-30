import type { Idea, IdeaKind, Person, Trip, Vote } from '../data/types';
import type { Suggestion } from '../data/suggestions';
import { newId } from './newId';
import { slugOf } from './slug';
import { localNow, shortDate } from './dates';
import type { Change } from '../state/tripStore';
import { byDate, meals } from './itinerary';

export type Choice = 'love' | 'ok' | 'skip';

export interface RankedIdea extends Idea {
  lovers: Person[];
  /** People who'd be happy to go. */
  happy: Person[];
  /** 2 for each double thumbs up and 1 for each thumbs up. */
  score: number;
}

export const voteId = (ideaId: string, personId: string) => `${ideaId}:${personId}`;

export const nameOf = ({ people }: Trip, personId: string) => people.find((person) => person.id === personId)?.name ?? '';

/** A new idea made from a suggestion. */
export const ideaFrom = ({ kind, name, note, price, link, at, rough, gluten }: Suggestion, stopId: string, addedBy: string): Idea =>
  ({ id: newId(), stopId, kind, name, note, price, link, addedBy, from: slugOf(name), ...(!rough && { lat: at[0], lng: at[1] }), ...(gluten && { gluten }) });

const choiceIn = (vote: Vote) => vote.choice ?? 'love';

/** What someone said about an idea, or undefined if they haven't yet. */
export function choiceOf({ votes, skips }: Trip, ideaId: string, personId = ''): Choice | undefined {
  const id = voteId(ideaId, personId);
  const vote = votes.find((item) => item.id === id);
  if (vote) return choiceIn(vote);
  return skips.some((skip) => skip.id === id) ? 'skip' : undefined;
}

/** The changes that record a choice, or clear it. */
export function choose(ideaId: string, personId: string, choice?: Choice): Change[] {
  const item = { id: voteId(ideaId, personId), ideaId, personId };
  return [
    { collection: 'votes', id: item.id, item: choice === 'love' || choice === 'ok' ? { ...item, choice } : null },
    { collection: 'skips', id: item.id, item: choice === 'skip' ? item : null },
  ];
}

/** The idea with everyone's votes added up. */
export function withVotes({ people, votes }: Trip, idea: Idea): RankedIdea {
  const whoSaid = (choice: Choice) => people.filter((person) => votes.some((vote) => vote.id === voteId(idea.id, person.id) && choiceIn(vote) === choice));
  const lovers = whoSaid('love');
  const happy = whoSaid('ok');
  return { ...idea, lovers, happy, score: 2 * lovers.length + happy.length };
}

/** 'Ana and Ben love it. Cara is happy to go.' */
export function voteSummary({ lovers, happy }: RankedIdea) {
  const names = (people: Person[]) => people.map((person) => person.name).join(people.length === 2 ? ' and ' : ', ');
  return [
    lovers.length && `${names(lovers)} ${lovers.length === 1 ? 'loves' : 'love'} it.`,
    happy.length && `${names(happy)} ${happy.length === 1 ? 'is' : 'are'} happy to go.`,
  ].filter(Boolean).join(' ') || 'No votes yet';
}

/** True once someone says we've been, or once every day we planned it for has passed. */
export function hasBeen({ slots }: Trip, idea: Idea, today = localNow().date) {
  if (idea.done !== undefined) return idea.done;
  const dates = slots.filter((slot) => slot.choice?.ideaId === idea.id).map((slot) => slot.date);
  return dates.length > 0 && dates.every((date) => date < today);
}

/** A stop's ideas of one kind that we haven't been to, highest score first. Ties stay in the order they were added. */
export function rankedIdeas(trip: Trip, stopId: string, kind: IdeaKind, today?: string): RankedIdea[] {
  return trip.ideas
    .filter((idea) => idea.stopId === stopId && idea.kind === kind && !hasBeen(trip, idea, today))
    .map((idea) => withVotes(trip, idea))
    .sort((a, b) => b.score - a.score);
}

/** When we're doing an idea, such as ['Dinner, 4 June']. Only counts slots it has won. */
export const plannedFor = ({ slots }: Trip, ideaId: string): string[] =>
  slots
    .filter((slot) => slot.choice?.ideaId === ideaId)
    .sort((a, b) => byDate(a.date, b.date))
    .map(({ kind, date }) => [meals.find((meal) => meal.kind === kind)?.label, shortDate(date)].filter(Boolean).join(', '));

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
