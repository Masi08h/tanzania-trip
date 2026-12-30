import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Idea, Trip } from '../data/types';
import { applyChanges, type Change } from '../state/tripStore';
import { choose, type Choice } from './ideas';
import { changeEntry, endOf, entriesOn, entryOf, keepAnswers, moveEntry, needsMe, optionsOf, pickTime, removeSlot, reopen, suggestPlace, suggestTime, timesOf, turnout, upkeep, votesWaiting } from './slots';

const DAY = '2027-06-04';
const LONG_BEFORE = '2027-01-10';
/** Noon on a day, so it's that date in any time zone the tests run in. */
const at = (date: string, minute = 0) => new Date(`${date}T12:${String(minute).padStart(2, '0')}:00`).getTime();
const idea = (id: string): Idea => ({ id, stopId: 's3', kind: 'food', name: id, note: '', price: '', link: '', addedBy: 'a' });
const start: Trip = { ...sampleTrip, people: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Ben' }, { id: 'c', name: 'Cara' }], ideas: [idea('Grill'), idea('Cafe'), idea('Market')] };

/** A trip with small helpers, where everyone's phone keeps the calendar up to date. */
function family(trip = start, today = LONG_BEFORE) {
  let minute = 0;
  const self = {
    get trip() { return trip; },
    today,
    dinner: () => entriesOn(trip, DAY).find(({ kind }) => kind === 'dinner')!,
    do(changes: Change[]) { trip = applyChanges(trip, changes); return self.keepUp(); },
    keepUp() {
      minute++;
      for (let round = 0; round < 3; round++) for (const { id } of trip.people) trip = applyChanges(trip, upkeep(trip, self.today, id, at(self.today, minute)));
      return self;
    },
    suggest: (person: string, name: string) => self.do(suggestPlace(trip, self.dinner().slot, idea(name), person, at(self.today, ++minute))),
    answer: (person: string, name: string, choice: Choice) => self.do(choose(name, person, choice)),
    time: (person: string, time: string) => self.do(suggestTime(trip, self.dinner().slot, person, time, at(self.today, ++minute))),
    pick: (person: string, time: string) => self.do(pickTime(self.dinner().slot, person, time, at(self.today, ++minute))),
    now: () => at(self.today, ++minute),
  };
  return self;
}

test('every day starts with a lunch and a dinner to fill, and a full day with something to do', () => {
  const usual = (date: string) => entriesOn(start, date).map(({ time, title, phase }) => [time, title, phase]);
  expect(usual(DAY)).toEqual([['10:00', 'Something to do', 'empty'], ['12:30', 'Lunch', 'empty'], ['19:00', 'Dinner', 'empty']]);
  // We arrive in Zanzibar on the 3rd.
  expect(usual('2027-06-03').map(([, title]) => title)).toEqual(['Lunch', 'Dinner']);
  expect(usual('2027-07-01')).toEqual([]);
});

test('the place in front leads, and settles once everyone has answered', () => {
  const us = family().suggest('a', 'Grill');
  expect(us.dinner()).toMatchObject({ title: 'Grill', phase: 'leading' });
  us.suggest('b', 'Cafe').answer('b', 'Grill', 'skip').answer('a', 'Cafe', 'ok');
  expect(turnout(us.trip, us.dinner().slot)).toEqual({ answered: 2, of: 3 });
  expect(us.dinner()).toMatchObject({ title: 'Cafe', phase: 'leading' });
  us.answer('c', 'Grill', 'love').answer('c', 'Cafe', 'skip');
  expect(us.dinner()).toMatchObject({ title: 'Grill', phase: 'settled', slot: { choice: { ideaId: 'Grill' } } });
});

test("on a tie, more 'Love it' wins, then whichever was suggested first", () => {
  const us = family().suggest('a', 'Grill').suggest('b', 'Cafe').answer('b', 'Grill', 'skip');
  expect(us.dinner().title).toBe('Grill');
  us.answer('a', 'Grill', 'ok').answer('c', 'Grill', 'ok');
  expect(optionsOf(us.trip, us.dinner().id).map(({ name, score }) => [name, score])).toEqual([['Cafe', 2], ['Grill', 2]]);
});

test('without everyone, it settles the day before', () => {
  const us = family().suggest('a', 'Grill');
  us.today = '2027-06-02';
  expect(us.keepUp().dinner().phase).toBe('leading');
  us.today = '2027-06-03';
  expect(us.keepUp().dinner().phase).toBe('settled');
});

test('something suggested on the day itself still gives everyone a chance to answer', () => {
  const us = family(start, DAY).suggest('a', 'Grill');
  expect(us.dinner().phase).toBe('leading');
  expect(us.answer('b', 'Grill', 'ok').answer('c', 'Grill', 'ok').dinner().phase).toBe('settled');
});

test('nothing wins if everyone skips it', () => {
  const us = family().suggest('a', 'Grill').answer('a', 'Grill', 'skip').answer('b', 'Grill', 'skip').answer('c', 'Grill', 'skip');
  expect(us.dinner()).toMatchObject({ title: 'Dinner', phase: 'voting' });
  expect(needsMe(us.trip, us.dinner(), 'a')).toBe(false);
});

test('a time nobody questions just stands, and another one is voted on before the place', () => {
  const us = family().suggest('a', 'Grill').time('b', '18:00');
  expect(us.dinner().phase).toBe('time');
  expect(timesOf(us.trip, us.dinner().id).map(({ time, voters }) => [time, voters.map(({ name }) => name)])).toEqual([['18:00', ['Ben']], ['19:00', []]]);
  us.pick('a', '19:00').pick('c', '18:00');
  expect(us.dinner()).toMatchObject({ time: '18:00', phase: 'leading', title: 'Grill' });
  expect(us.trip.times).toEqual([]);
  // An old pick doesn't count when the time comes up again.
  us.time('a', '20:00');
  expect(timesOf(us.trip, us.dinner().id).map(({ time, voters }) => [time, voters.length])).toEqual([['18:00', 0], ['20:00', 1]]);
});

test('if the time is still open two days before, the most picked one stands', () => {
  const us = family().time('a', '18:00');
  us.today = '2027-06-01';
  expect(us.keepUp().dinner().phase).toBe('time');
  us.today = '2027-06-02';
  expect(us.keepUp().dinner()).toMatchObject({ time: '18:00', phase: 'empty' });
});

test('reopening keeps the answers, but waits for each of us to confirm them', () => {
  const us = family().suggest('a', 'Grill').answer('b', 'Grill', 'ok').answer('c', 'Grill', 'ok');
  expect(us.dinner().phase).toBe('settled');
  us.do(reopen(us.dinner().slot, us.now()));
  expect(us.dinner().phase).toBe('leading');
  expect(votesWaiting(us.trip, LONG_BEFORE, 'a')).toHaveLength(1);
  for (const person of ['a', 'b', 'c']) us.do(keepAnswers(us.dinner().slot, person, us.now()));
  expect(us.dinner().phase).toBe('settled');
});

test('a new suggestion opens a settled slot again', () => {
  const us = family().suggest('a', 'Grill').answer('b', 'Grill', 'ok').answer('c', 'Grill', 'ok').suggest('b', 'Cafe');
  expect(us.dinner().phase).toBe('leading');
  expect(votesWaiting(us.trip, LONG_BEFORE, 'a').map(({ label }) => label)).toEqual(['Dinner']);
  expect(votesWaiting(us.trip, LONG_BEFORE, 'b')).toEqual([]);
});

test('an answer for a place counts wherever it is suggested', () => {
  const us = family().suggest('a', 'Grill').answer('b', 'Grill', 'ok');
  const lunch = () => entriesOn(us.trip, DAY).find(({ kind }) => kind === 'lunch')!;
  us.do(suggestPlace(us.trip, lunch().slot, idea('Grill'), 'c', us.now()));
  expect(lunch().phase).toBe('settled');
});

test('one of the usual slots taken off stays off, and one that moved leaves room for another', () => {
  const us = family().suggest('a', 'Grill');
  const moved = { ...us.dinner().slot, date: '2027-06-05' };
  us.do([{ collection: 'slots', id: moved.id, item: moved }]);
  expect(us.dinner()).toMatchObject({ id: `${DAY}:dinner+`, phase: 'empty' });
  expect(entriesOn(us.trip, '2027-06-05').filter(({ kind }) => kind === 'dinner')).toHaveLength(1);
  us.do(removeSlot(us.trip, us.dinner().slot)).do(removeSlot(us.trip, entriesOn(us.trip, DAY)[0].slot));
  expect(entriesOn(us.trip, DAY).map(({ label }) => label)).toEqual(['Lunch']);
});

test('moving something is free until someone else has a say in it, and then goes to a vote', () => {
  const to = { date: '2027-06-05', time: '20:00' };
  const mine = family().suggest('a', 'Grill');
  const moved = moveEntry(mine.trip, mine.dinner(), to, 'a')!;
  expect(moved).toMatchObject({ isVote: false, changes: [{ item: to }] });

  const ours = family().suggest('a', 'Grill').answer('b', 'Grill', 'ok');
  expect(moveEntry(ours.trip, ours.dinner(), to, 'a')).toBeUndefined(); // A vote is about the time, never the day.
  const asked = moveEntry(ours.trip, ours.dinner(), { date: DAY, time: '20:00' }, 'a', ours.now())!;
  expect(asked.isVote).toBe(true);
  expect(timesOf(ours.do(asked.changes).trip, ours.dinner().id).map(({ time }) => time)).toEqual(['19:00', '20:00']);

  // Settled counts as everyone's, but not when there's only one of us.
  const settled = family().suggest('a', 'Grill').answer('b', 'Grill', 'skip').answer('c', 'Grill', 'skip');
  expect(moveEntry(settled.trip, settled.dinner(), to, 'a')).toBeUndefined();
  expect(moveEntry({ ...settled.trip, people: settled.trip.people.slice(0, 1) }, settled.dinner(), to, 'a')?.isVote).toBe(false);
});

test('meals and activities have a usual length, and nothing runs past midnight', () => {
  const [activity, lunch] = entriesOn(start, DAY);
  expect([activity.length, lunch.length]).toEqual([120, 90]);
  expect([endOf(lunch), endOf({ time: '23:00', length: 120 })]).toEqual(['14:00', '24:00']);
});

test('a change replaces the plan while it is only mine, and never what others voted for', () => {
  const idea = (name: string) => ({ id: name, stopId: 's3', kind: 'food' as const, name, note: '', price: '', link: '', addedBy: 'a' });
  const names = (trip: Trip, slotId: string) => optionsOf(trip, slotId).map(({ name }) => name).sort();
  const to = { date: DAY, time: '20:00', idea: idea('Cafe') };

  const mine = family().suggest('a', 'Grill');
  const swapped = changeEntry(mine.trip, mine.dinner(), to, 'a', mine.now());
  expect(swapped.vote).toBe('place');
  expect(names(mine.do(swapped.changes).trip, mine.dinner().id)).toEqual(['Cafe']);

  const ours = family().suggest('a', 'Grill').answer('b', 'Grill', 'ok');
  const asked = changeEntry(ours.trip, ours.dinner(), to, 'a', ours.now());
  expect(asked.vote).toBe('time');
  ours.do(asked.changes);
  expect(names(ours.trip, ours.dinner().id)).toEqual(['Cafe', 'Grill']);
  expect(ours.dinner().slot.time).toBe('19:00');

  // A flight has no votes to protect, so it just moves.
  const flight = entryOf(start, { id: 'f', date: DAY, time: '15:00', kind: 'activity', title: 'Flight', choice: { ideaId: '' } });
  expect(changeEntry(ours.trip, flight, { date: DAY, time: '16:00', title: 'Fly home' }, 'a')).toMatchObject({ vote: undefined, changes: [{ item: { time: '16:00', title: 'Fly home' } }] });
});
