import type { Idea, IdeaKind, Person, Stop, Trip, Vote } from '../data/types';
import type { Suggestion } from '../data/suggestions';
import { newId } from './newId';
import { localNow, shortDate } from './dates';
import type { Change } from '../state/tripStore';
import { byDate, mealSlots } from './itinerary';

export type Choice = 'love' | 'ok' | 'skip';

export interface RankedIdea extends Idea {
  lovers: Person[];
  /** People who'd be happy to go. */
  happy: Person[];
  /** 2 for each 'Love it' and 1 for each 'Happy to'. */
  score: number;
}

export const voteId = (ideaId: string, personId: string) => `${ideaId}:${personId}`;

export const nameOf = ({ people }: Trip, personId: string) => people.find((person) => person.id === personId)?.name ?? '';

/** A new idea made from a suggestion. */
export const ideaFrom = ({ kind, name, note, price, link, at, gluten }: Suggestion, stopId: string, addedBy: string): Idea =>
  ({ id: newId(), stopId, kind, name, note, price, link, addedBy, ...(at && { lat: at[0], lng: at[1] }), ...(gluten && { gluten }) });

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

/** Ideas this person hasn't said anything about, in route order. */
export const toVoteOn = (trip: Trip, route: Stop[], personId?: string, today?: string) =>
  route.flatMap((stop) => trip.ideas.filter((idea) => idea.stopId === stop.id && !hasBeen(trip, idea, today) && !choiceOf(trip, idea.id, personId)));

/** True once someone says we've been, or once every day we planned it for has passed. */
export function hasBeen({ dayPlans, meals }: Trip, idea: Idea, today = localNow().date) {
  if (idea.done !== undefined) return idea.done;
  const dates = [...dayPlans, ...meals].filter((item) => item.ideaId === idea.id).map((item) => item.date);
  return dates.length > 0 && dates.every((date) => date < today);
}

/** A stop's ideas of one kind that we haven't been to, highest score first. Ties stay in the order they were added. */
export function rankedIdeas(trip: Trip, stopId: string, kind: IdeaKind, today?: string): RankedIdea[] {
  return trip.ideas
    .filter((idea) => idea.stopId === stopId && idea.kind === kind && !hasBeen(trip, idea, today))
    .map((idea) => withVotes(trip, idea))
    .sort((a, b) => b.score - a.score);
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

/** Finds an idea in Google Maps by name, which also shows its hours, photos and reviews. */
export const mapsLink = (idea: Pick<Idea, 'name'>, stop?: Stop) =>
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
