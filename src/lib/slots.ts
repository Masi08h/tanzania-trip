import type { PartOfDay } from '../data/suggestions';
import type { Idea, Person, Slot, SlotKind, Stop, Trip } from '../data/types';
import type { Change } from '../state/tripStore';
import { addDays, localNow, minutesOf, timeOf } from './dates';
import { choiceOf, withVotes, type RankedIdea } from './ideas';
import { dailySlots, isFullDay, stopOn } from './itinerary';
import { researchOn } from './suggestions';

/**
 * The rules of the shared calendar. A slot goes through these in order:
 * 'time'     someone suggested another time, so that's voted on first
 * 'empty'    nobody has suggested what to do yet
 * 'voting'   there are suggestions, but nobody wants one yet
 * 'leading'  one is ahead, and there are answers still to come
 * 'settled'  everyone has answered, or it's nearly the day
 */
export type Phase = 'time' | 'empty' | 'voting' | 'leading' | 'settled';

/** One line on the calendar. */
export interface Entry {
  id: string;
  date: string;
  /** Its own time, or when the place in front usually starts. */
  time: string;
  /** In minutes. */
  length: number;
  kind: SlotKind;
  /** 'Dinner', or whatever the slot was called. */
  label: string;
  /** What we're doing, once something is ahead. Until then, the label. */
  title: string;
  phase: Phase;
  /** The place that's ahead, or that won. */
  idea?: Idea;
  slot: Slot;
}

/** How many days before a slot its votes close without waiting for everyone. The time comes first. */
const TIME_CLOSES = 2;
const PLACE_CLOSES = 1;

export const slotPersonId = (slotId: string, personId: string) => `${slotId}:${personId}`;
const isMeal = (kind: SlotKind) => kind !== 'activity';
const newest = (items: { at: number }[]) => Math.max(0, ...items.map(({ at }) => at));

/** Every slot on a date. Each day has a lunch and dinner to fill, and a full day has something to do. */
function slotsOn(trip: Trip, date: string): Slot[] {
  const saved = trip.slots.filter((slot) => slot.date === date);
  if (!stopOn(trip, date)) return saved.filter((slot) => !slot.off);
  const missing = dailySlots.filter(({ kind }) => (isMeal(kind) || isFullDay(trip, date)) && !saved.some((slot) => slot.kind === kind));
  return [...saved.filter((slot) => !slot.off), ...missing.map(({ kind, time }) => ({ id: freeId(trip, date, kind), date, time, kind, title: '' }))];
}

/** The same on every phone, so two people starting on one dinner share it. Skips an id that moved to another day with its slot. */
function freeId({ slots }: Trip, date: string, kind: SlotKind) {
  let id = `${date}:${kind}`;
  while (slots.some((slot) => slot.id === id)) id += '+';
  return id;
}

/** The places suggested for a slot, best first. On a tie, more double thumbs up wins, then whichever was suggested first. */
export function optionsOf(trip: Trip, slotId: string): RankedIdea[] {
  return trip.options
    .filter((option) => option.slotId === slotId)
    .flatMap((option) => { const idea = trip.ideas.find(({ id }) => id === option.ideaId); return idea ? [{ at: option.at, idea: withVotes(trip, idea) }] : []; })
    .sort((a, b) => b.idea.score - a.idea.score || b.idea.lovers.length - a.idea.lovers.length || a.at - b.at)
    .map(({ idea }) => idea);
}

/** The times suggested for a slot and who picked each, earliest first. Empty when nobody disagrees. */
export function timesOf(trip: Trip, slotId: string): { time: string; voters: Person[] }[] {
  const times = trip.times.filter((option) => option.slotId === slotId);
  // Picks left over from an earlier vote on the same slot don't count.
  const start = Math.min(...times.map(({ at }) => at));
  const votes = trip.timeVotes.filter((vote) => vote.slotId === slotId && vote.at >= start);
  return times
    .map(({ time }) => ({ time, voters: trip.people.filter((person) => votes.some((vote) => vote.personId === person.id && vote.time === time)) }))
    .sort((a, b) => a.time.localeCompare(b.time));
}

/** A ballot only counts if it's newer than the last place suggested and the last time the vote was reopened. */
function hasBallot(trip: Trip, slot: Slot, personId: string) {
  const since = Math.max(slot.reopenedAt ?? 0, newest(trip.options.filter((option) => option.slotId === slot.id)));
  return trip.ballots.some((ballot) => ballot.id === slotPersonId(slot.id, personId) && ballot.at >= since);
}

/** How many of us have answered, for whichever vote is open. */
export function turnout(trip: Trip, slot: Slot) {
  const times = timesOf(trip, slot.id);
  const isIn = ({ id }: Person) => (times.length ? times.some(({ voters }) => voters.some((voter) => voter.id === id)) : hasBallot(trip, slot, id));
  return { answered: trip.people.filter(isIn).length, of: trip.people.length };
}
const isAllIn = (trip: Trip, slot: Slot) => { const { answered, of } = turnout(trip, slot); return of > 0 && answered === of; };

/** When something to do starts, if nobody has set a time and the place doesn't say. */
const usualStart: Record<PartOfDay, string> = { morning: '10:00', afternoon: '14:00', evening: '17:00' };
export function startOf(slot: Slot, place?: Pick<Idea, 'name' | 'from'>) {
  const { start, best = ['morning'] } = (place && researchOn(place)) ?? {};
  return slot.time || start || (slot.kind === 'activity' && !slot.title ? usualStart[best[0]] : '');
}

/** In minutes, unless someone changed it. */
export const usualLength = (kind: SlotKind) => (isMeal(kind) ? 90 : 120);
/** Everything on the calendar ends by midnight. */
const DAY_ENDS = 24 * 60;

export function entryOf(trip: Trip, slot: Slot): Entry {
  const label = (!isMeal(slot.kind) && slot.title) || dailySlots.find(({ kind }) => kind === slot.kind)!.label;
  const base = { id: slot.id, date: slot.date, time: startOf(slot), length: slot.length ?? usualLength(slot.kind), kind: slot.kind, label, slot };
  if (timesOf(trip, slot.id).length) return { ...base, title: label, phase: 'time' };
  if (slot.choice) {
    const idea = trip.ideas.find(({ id }) => id === slot.choice!.ideaId);
    // A place that was deleted since leaves the slot open again.
    if (idea || !slot.choice.ideaId) return { ...base, title: idea?.name ?? (slot.title || label), phase: 'settled', idea, time: startOf(slot, idea) };
  }
  const [first] = optionsOf(trip, slot.id);
  if (!first) return { ...base, title: label, phase: 'empty' };
  return first.score ? { ...base, title: first.name, phase: 'leading', idea: first, time: startOf(slot, first) } : { ...base, title: label, phase: 'voting' };
}

/** Everything on a date, in time order. Anything without a time goes last. */
export const entriesOn = (trip: Trip, date: string): Entry[] =>
  slotsOn(trip, date).map((slot) => entryOf(trip, slot)).sort((a, b) => (a.time || '99').localeCompare(b.time || '99') || a.id.localeCompare(b.id));

/** A full day's usual "something to do" with nothing in it. The guide fills these in. The calendar leaves the space blank. */
export const isBlank = ({ kind, phase, slot }: Entry) => kind === 'activity' && phase === 'empty' && !slot.title;

/** Something fixed that nobody votes on, such as a flight. */
export const isFixed = ({ choice }: Slot) => choice?.ideaId === '';

/** Something we can go to: it's settled, or one place is ahead. */
export const hasPlan = ({ phase }: Entry) => phase === 'settled' || phase === 'leading';

/** What's left of a day. Things stay for an hour after they start, so directions don't vanish on the way. */
export const stillToCome = (entries: Entry[], time: string) => entries.filter((entry) => !entry.time || minutesOf(entry.time) + 60 >= minutesOf(time));

/** Where it happens, for directions: the place, where we're staying, or whatever was typed. */
export const placeOf = ({ idea, title }: Entry, stop?: Stop): Pick<Idea, 'name' | 'lat' | 'lng'> => (idea?.atStay && stop ? stop : idea ?? { name: title });

/** True while someone still has to answer. Without a person, anything open counts. */
export function needsMe(trip: Trip, { slot, phase }: Entry, personId = '') {
  if (phase === 'time') return !timesOf(trip, slot.id).some(({ voters }) => voters.some(({ id }) => id === personId));
  if (phase !== 'voting' && phase !== 'leading') return false;
  return !hasBallot(trip, slot, personId);
}

/** Every vote waiting for someone, soonest first. */
export function votesWaiting(trip: Trip, today: string, personId?: string): Entry[] {
  const touched = new Set([...trip.options, ...trip.times].map(({ slotId }) => slotId));
  return trip.slots
    .filter((slot) => touched.has(slot.id) && !slot.off && slot.date >= today)
    .map((slot) => entryOf(trip, slot))
    .filter((entry) => needsMe(trip, entry, personId))
    .sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
}

const put = (slot: Slot): Change => ({ collection: 'slots', id: slot.id, item: slot });
const ballot = (slotId: string, personId: string, at: number): Change => {
  const id = slotPersonId(slotId, personId);
  return { collection: 'ballots', id, item: { id, slotId, personId, at } };
};

/** Suggests a place, saving it first if it's new. Whoever suggests it is taken to love it, unless they've said otherwise. */
export function suggestPlace(trip: Trip, slot: Slot, idea: Idea, personId: string, at = Date.now(), choice: 'love' | 'ok' = 'love'): Change[] {
  const id = `${slot.id}:${idea.id}`;
  const voteId = `${idea.id}:${personId}`;
  return [
    ...(trip.ideas.some((saved) => saved.id === idea.id) ? [] : [{ collection: 'ideas', id: idea.id, item: idea } satisfies Change]),
    // Saves a slot that was only there by default. A new suggestion also opens the vote again.
    put({ ...slot, choice: undefined }),
    { collection: 'options', id, item: { id, slotId: slot.id, ideaId: idea.id, addedBy: personId, at } },
    ...(choiceOf(trip, idea.id, personId) ? [] : [{ collection: 'votes', id: voteId, item: { id: voteId, ideaId: idea.id, personId, choice } } satisfies Change]),
  ];
}

const pick = (slotId: string, personId: string, time: string, at: number): Change => {
  const id = slotPersonId(slotId, personId);
  return { collection: 'timeVotes', id, item: { id, slotId, personId, time, at } };
};
export const pickTime = (slot: Slot, personId: string, time: string, at = Date.now()): Change[] => [pick(slot.id, personId, time, at)];

/** Suggests another time, and picks it. The first one puts the time we had up for the vote too. */
export function suggestTime(trip: Trip, slot: Slot, personId: string, time: string, at = Date.now()): Change[] {
  const known = timesOf(trip, slot.id).map((option) => option.time);
  const added = (known.length || !slot.time ? [time] : [slot.time, time]).filter((item) => !known.includes(item));
  return [
    put(slot),
    ...added.map((item): Change => ({ collection: 'times', id: `${slot.id}:${item}`, item: { id: `${slot.id}:${item}`, slotId: slot.id, time: item, at } })),
    pick(slot.id, personId, time, at),
  ];
}

/** Votes again on something that was settled. Everyone's answers stay, but each of us has to confirm or change them. */
export const reopen = (slot: Slot, at = Date.now()): Change[] => [put({ ...slot, choice: undefined, reopenedAt: at })];
export const keepAnswers = (slot: Slot, personId: string, at = Date.now()): Change[] => [ballot(slot.id, personId, at)];

/** True while nobody else has a say in a slot: we're alone, or it isn't settled and no one else has suggested or voted on anything for it. */
export function isFree(trip: Trip, slot: Slot, personId = '') {
  if (trip.people.length < 2 || isFixed(slot)) return true;
  if (slot.choice || trip.times.some(({ slotId }) => slotId === slot.id)) return false;
  const isOther = (id: string) => id !== personId;
  return !trip.ballots.some((item) => item.slotId === slot.id && isOther(item.personId))
    && !trip.options.some((option) => option.slotId === slot.id && isOther(option.addedBy))
    && !optionsOf(trip, slot.id).some(({ lovers, happy }) => [...lovers, ...happy].some(({ id }) => isOther(id)));
}

export interface PlanChange {
  date: string;
  time: string;
  /** In minutes. Missing means it lasts as long as before. */
  length?: number;
  /** Something else to do then. */
  idea?: Idea;
  /** True to put the idea up against what's there, even if nobody else has voted yet. */
  isRival?: boolean;
  /** A new name for something fixed. */
  title?: string;
}

/**
 * Changes something on the calendar. If others already have a say in it, a new time goes up for the vote instead of
 * replacing the one we had, and a new place joins the others. `vote` says what everyone is now asked about.
 */
export function changeEntry(trip: Trip, { slot, time, length }: Entry, to: PlanChange, personId: string, at = Date.now()): { changes: Change[]; vote?: 'time' | 'place' } {
  const isFreeNow = isFree(trip, slot, personId);
  const asksTime = !isFreeNow && time !== '' && to.time !== '' && to.time !== time;
  const changed: Slot = {
    ...slot,
    date: to.date,
    time: asksTime ? time : to.time,
    title: to.title ?? slot.title,
    ...(to.length !== undefined && to.length !== length && { length: to.length }),
    ...(to.idea && { choice: undefined }),
  };
  const replaced = to.idea && isFreeNow && !to.isRival ? trip.options.filter((option) => option.slotId === slot.id && option.ideaId !== to.idea!.id) : [];
  return {
    changes: [
      ...replaced.map(({ id }): Change => ({ collection: 'options', id, item: null })),
      ...(to.idea ? suggestPlace(trip, changed, to.idea, personId, at) : [put(changed)]),
      ...(asksTime ? suggestTime(trip, changed, personId, to.time, at) : []),
    ],
    vote: asksTime ? 'time' : to.idea && trip.people.length > 1 ? 'place' : undefined,
  };
}

/**
 * Drags something to another time or day. If others already have a say in it, another time goes up for the vote
 * instead. A vote is only ever about the time, so then it can't change day: that gives undefined.
 */
export function moveEntry(trip: Trip, entry: Entry, { date, time }: { date: string; time: string }, personId: string, at = Date.now()): { changes: Change[]; isVote: boolean } | undefined {
  if (date !== entry.date && !isFree(trip, entry.slot, personId)) return undefined;
  const { changes, vote } = changeEntry(trip, entry, { date, time }, personId, at);
  return { changes, isVote: vote === 'time' };
}

/** When something ends. */
export const endOf = ({ time, length }: Pick<Entry, 'time' | 'length'>) => timeOf(Math.min(minutesOf(time) + length, DAY_ENDS));
/** How long something lasts doesn't need a vote. */
export const resize = (slot: Slot, length: number): Change[] => [put({ ...slot, length })];

/** Puts a place straight on the calendar, for something that's already been decided. */
export const decidePlace = (trip: Trip, slot: Slot, idea: Idea, personId: string, at = Date.now()): Change[] =>
  [...suggestPlace(trip, slot, idea, personId, at), put({ ...slot, choice: { ideaId: idea.id } })];

/** Takes a slot off the calendar, with its suggestions. Everyone's own votes are theirs, and are ignored without it. */
export function removeSlot(trip: Trip, slot: Slot): Change[] {
  const gone = (collection: 'options' | 'times') => trip[collection].filter(({ slotId }) => slotId === slot.id).map(({ id }): Change => ({ collection, id, item: null }));
  const { id, date, time, kind } = slot;
  // Without a note of it, one that's there by default would come straight back.
  const self: Change = isMeal(kind) || id.startsWith(`${date}:`) ? put({ id, date, time, kind, title: '', off: true }) : { collection: 'slots', id, item: null };
  return [self, ...gone('options'), ...gone('times')];
}

/**
 * What the calendar does by itself: notes when this person has answered for a whole slot, sets a time
 * once that vote is over, and settles a slot once its vote is over. Every phone works out the same thing.
 */
export function upkeep(trip: Trip, today: string, personId?: string, at = Date.now()): Change[] {
  return trip.slots.filter((slot) => !slot.off && !slot.choice).flatMap((slot): Change[] => {
    // Something suggested today stays open today, however close it is, so everyone gets a chance.
    const isClosed = (daysBefore: number, lastAt: number) => today >= addDays(slot.date, -daysBefore) && localNow(new Date(lastAt)).date < today;
    const times = timesOf(trip, slot.id);
    if (times.length) {
      const [winner] = [...times].sort((a, b) => b.voters.length - a.voters.length || Number(b.time === slot.time) - Number(a.time === slot.time));
      if (!isAllIn(trip, slot) && !(isClosed(TIME_CLOSES, newest(trip.times.filter(({ slotId }) => slotId === slot.id))) && winner.voters.length)) return [];
      return [put({ ...slot, time: winner.time }), ...trip.times.filter(({ slotId }) => slotId === slot.id).map(({ id }): Change => ({ collection: 'times', id, item: null }))];
    }
    const options = optionsOf(trip, slot.id);
    if (!options.length) return [];
    const since = newest(trip.options.filter((option) => option.slotId === slot.id));
    const isReopened = (slot.reopenedAt ?? 0) > since;
    if (personId && !isReopened && !hasBallot(trip, slot, personId) && options.every((idea) => choiceOf(trip, idea.id, personId))) return [ballot(slot.id, personId, Math.max(at, since))];
    // Reopening it after it would have closed means it stays open until everyone has answered.
    const closes = isClosed(PLACE_CLOSES, since) && !slot.reopenedAt;
    return options[0].score && (isAllIn(trip, slot) || closes) ? [put({ ...slot, choice: { ideaId: options[0].id } })] : [];
  });
}
