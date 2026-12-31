import { generalIdeas, type PartOfDay, type Suggestion } from '../data/suggestions';
import type { Idea, IdeaKind, Slot, Stop, Trip } from '../data/types';
import type { Change } from '../state/tripStore';
import { minutesOf, shortDate } from './dates';
import { levelOf } from './gluten';
import { ideaFrom, rankedIdeas } from './ideas';
import { byDate, daysAt, routeOf } from './itinerary';
import { entriesOn, stillToCome, suggestPlace, type Entry } from './slots';
import { keyOf, kmFrom, newSuggestions, researchOn } from './suggestions';

/** Somewhere to suggest: a place we've saved, or a researched one nobody has added yet. */
export type Place = Idea | Suggestion;
export const isSaved = (place: Place): place is Idea => 'id' in place;

/** A slot nobody has suggested anything for, and what the guide would do with it, best first. */
export interface Gap {
  entry: Entry;
  picks: Place[];
}
export interface GuideDay {
  date: string;
  stop: Stop;
  gaps: Gap[];
}

const partOf = (time: string): PartOfDay => (minutesOf(time) < 11 * 60 ? 'morning' : minutesOf(time) < 16 * 60 ? 'afternoon' : 'evening');
/** When most of us are looking for food rather than something to do. */
const isMealTime = (time: string) => { const at = minutesOf(time); return (at >= 11.5 * 60 && at < 14 * 60) || (at >= 18 * 60 && at < 21 * 60); };
/** What to offer for a slot, likeliest first. A meal only wants food. */
export const kindsFor = ({ kind, time }: Pick<Slot, 'kind' | 'time'>): IdeaKind[] => (kind !== 'activity' ? ['food'] : time && isMealTime(time) ? ['food', 'todo'] : ['todo', 'food']);
export const kindFor = ({ kind }: Pick<Slot, 'kind'>): IdeaKind => (kind === 'activity' ? 'todo' : 'food');

/** The parts of the day a place suits, or undefined for any time. */
export const bestTimes = (place: Place) => researchOn(place)?.best;
/** Whether it's a good time for a place. A slot without its own time takes the place's. */
export const suits = (place: Place, time: string) => !time || (bestTimes(place)?.includes(partOf(time)) ?? true);

/** Safest kitchens first. This only orders what the guide offers. It never touches a vote. */
const caution = { kitchen: 0, food: 1, none: 2, unsafe: 3 };

/** What a place scores before we count its reviews, and how many reviews that's worth. */
const USUAL = { score: 4.2, count: 100 };
/** How much visitors like a place. A high score from a few people counts for less than one from many. */
const liked = ({ score, count } = { score: 0, count: 0 }) => (score * count + USUAL.score * USUAL.count) / (count + USUAL.count);

/**
 * Everywhere we could go for a slot: what suits the time, then what we like. After that, a meal is best close by,
 * then somewhere safe. For something to do, what visitors like most comes first, with the dear ones later.
 */
export function placesFor(trip: Trip, stop: Stop, { kind, time }: Pick<Slot, 'kind' | 'time'>): Place[] {
  const wanted = kindFor({ kind });
  const ours = rankedIdeas(trip, stop.id, wanted).filter((idea) => !idea.atStay);
  const rank = (place: Place): number[] => {
    const { rating, splurge = false } = researchOn(place) ?? {};
    const km = kmFrom(stop, place);
    // We don't always know where our own places are, so those count as close.
    const away = km === Infinity ? 0 : Math.round(km / 10);
    const first = [Number(!suits(place, time)), 'score' in place ? -Number(place.score) : 0];
    return wanted === 'food' ? [...first, away, caution[levelOf(place)], Number(splurge), -liked(rating)] : [...first, Number(splurge), -liked(rating), away];
  };
  const before = (a: number[], b: number[]) => a.reduce((order, value, index) => order || value - b[index], 0);
  return [...ours, ...newSuggestions(trip, stop, wanted)]
    .map((place) => ({ place, rank: rank(place) }))
    .sort((a, b) => before(a.rank, b.rank))
    .map(({ place }) => place);
}

/** Eating where we're staying, which is always an option. */
export const stayIdea = ({ ideas }: Trip, { id }: Stop): Idea =>
  ideas.find((idea) => idea.id === `${id}:stay`) ?? { id: `${id}:stay`, stopId: id, kind: 'food', name: "Eat where we're staying", note: '', price: '', link: '', addedBy: '', atStay: true };

/** Things to do that work anywhere, for destinations nobody has researched. They start from where we're staying, so they need no spot of their own. */
export const generalIdeasAt = (stopId: string): Idea[] =>
  generalIdeas.map(({ name, note }) => ({ id: `${stopId}:${name.toLowerCase().replaceAll(' ', '-')}`, stopId, kind: 'todo', name, note, price: '', link: '', addedBy: '', atStay: true }));

/** Where each of our places is on the calendar, such as 'On the calendar, 4 June' or 'Being voted on, 4 June'. */
export function addedIdeas({ options, slots }: Trip): Map<string, string> {
  const live = slots.filter(({ off }) => !off).sort((a, b) => byDate(b.date, a.date));
  const voting = live.filter(({ choice }) => !choice).flatMap((slot) => options.filter(({ slotId }) => slotId === slot.id).map(({ ideaId }) => [ideaId, `Being voted on, ${shortDate(slot.date)}`] as const));
  const settled = live.flatMap(({ choice, date }) => (choice?.ideaId ? [[choice.ideaId, `On the calendar, ${shortDate(date)}`] as const] : []));
  return new Map([...voting, ...settled]);
}

/** Names of everything already on the calendar, or being voted on. */
function onCalendar({ ideas, options, slots }: Trip) {
  const ids = new Set([...options.map(({ ideaId }) => ideaId), ...slots.flatMap(({ choice }) => choice?.ideaId ?? [])]);
  return new Set(ideas.filter(({ id }) => ids.has(id)).map(keyOf));
}

/** How far it's worth going just to eat, in km. */
const MEAL_TRIP = 25;

/** Whether a guide would put a place forward for a slot. People can still choose anything themselves. */
function isGoodPick(place: Place, stop: Stop, { date, time }: Slot) {
  const isShut = researchOn(place)?.closed !== undefined && date.slice(5, 7) === '05';
  const isTooFar = place.kind === 'food' && !isSaved(place) && kmFrom(stop, place) > MEAL_TRIP;
  return suits(place, time) && levelOf(place) !== 'unsafe' && !isShut && !isTooFar;
}

/**
 * What a guide would suggest for every open slot from now on. Each slot gets a different place that suits
 * its time. Nowhere with a known gluten problem, or closed that month, is put forward, and when the
 * restaurants nearby run out, or there are none, it's a meal where we're staying. A day trip leaves
 * lunch open, because we won't be back for it.
 */
export function guide(trip: Trip, now: { date: string; time: string }): GuideDay[] {
  const used = onCalendar(trip);
  return routeOf(trip.stops).flatMap((stop) => daysAt(trip, stop).filter((date) => date >= now.date).flatMap((date): GuideDay[] => {
    const entries = entriesOn(trip, date).filter(({ phase }) => phase === 'empty');
    let isAway = false;
    const gaps = (date === now.date ? stillToCome(entries, now.time) : entries).flatMap((entry): Gap[] => {
      if (isAway && entry.kind === 'lunch') return [];
      const fresh = placesFor(trip, stop, entry.slot).filter((place) => isGoodPick(place, stop, entry.slot) && !used.has(keyOf(place)));
      if (fresh[0]) used.add(keyOf(fresh[0]));
      if (entry.kind === 'activity') isAway = fresh[0] !== undefined && kmFrom(stop, fresh[0]) > MEAL_TRIP;
      return [{ entry, picks: entry.kind === 'activity' ? fresh : [...fresh, stayIdea(trip, stop)] }];
    });
    return gaps.length ? [{ date, stop, gaps }] : [];
  }));
}

export const isStay = (place?: Place) => place !== undefined && isSaved(place) && place.atStay === true;

/** The first day worth planning from a date on. Meals where we're staying don't need a plan, so they're left out. */
export function dayToPlan(days: GuideDay[], from: string): GuideDay | undefined {
  const worthwhile = days.map((day) => ({ ...day, gaps: day.gaps.filter(({ picks }) => picks[0] && !isStay(picks[0])) }));
  return worthwhile.find(({ date, gaps }) => date >= from && gaps.length > 0);
}

/** The place as one of ours, added by whoever is suggesting it. */
export const asIdea = (place: Place, stopId: string, by: string): Idea => (isSaved(place) ? { ...place, addedBy: place.addedBy || by } : ideaFrom(place, stopId, by));

/** Puts a whole day up for the vote. Whoever does it is taken to be happy with it, not to love it all. */
export const suggestDay = (trip: Trip, stop: Stop, plan: { slot: Slot; place: Place }[], personId: string, at = Date.now()): Change[] =>
  plan.flatMap(({ slot, place }) => suggestPlace(trip, slot, asIdea(place, stop.id, personId), personId, at, 'ok'));
