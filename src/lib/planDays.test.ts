import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { GlutenLevel, Idea, Trip, Vote } from '../data/types';
import { planDays } from './planDays';

const TODAY = '2027-01-01';
const idea = (id: string, stopId: string, more: Partial<Idea> = {}): Idea => ({ id, stopId, kind: 'todo', name: id, note: '', price: '', link: '', addedBy: '', ...more });
/** 'a' loves it, 'A' is happy to. */
const votes = (ideaId: string, who: string): Vote[] =>
  [...who].map((letter) => ({ id: `${ideaId}:${letter.toLowerCase()}`, ideaId, personId: letter.toLowerCase(), choice: letter === letter.toLowerCase() ? 'love' : 'ok' }));
const people = [...'abc'].map((id) => ({ id, name: id }));
const make = (more: Partial<Trip>): Trip => ({ ...sampleTrip, people, ...more });
const plan = (trip: Trip) => planDays(trip, TODAY).activities.map(({ date, idea: { name } }) => `${date.slice(5)} ${name}`);

test('everyone gets something they love before the highest score wins', () => {
  // Arusha has one free day. Two love the hike, but the museum is the only thing c loves anywhere.
  const trip = make({ ideas: [idea('hike', 's1'), idea('museum', 's1'), idea('drive', 's2')], votes: [...votes('hike', 'ab'), ...votes('museum', 'c'), ...votes('drive', 'ab')] });
  expect(plan(trip)).toEqual(['05-29 museum', '05-31 drive']);
  expect(planDays(trip, TODAY).leftOut.map(({ name }) => name)).toEqual(['hike']);
});

test('the first day, travel days and busy days stay as they are', () => {
  const ideas = ['1', '2', '3', '4', '5', '6', '7'].map((id) => idea(id, 's3'));
  const trip = make({ ideas, votes: ideas.flatMap(({ id }) => votes(id, 'a')), dayPlans: [{ id: 'd', date: '2027-06-05', time: '', title: 'Rest' }] });
  expect(plan(trip)).toEqual(['06-04 1', '06-06 2', '06-07 3', '06-08 4']);
});

test('nothing is planned that nobody voted for, or that is already planned or visited', () => {
  const trip = make({
    ideas: [idea('no votes', 's3'), idea('planned', 's3'), idea('visited', 's3', { done: true })],
    votes: [...votes('planned', 'a'), ...votes('visited', 'a')],
    dayPlans: [{ id: 'd', date: '2027-06-05', time: '', title: 'planned', ideaId: 'planned' }],
  });
  expect(planDays(trip, TODAY)).toEqual({ activities: [], meals: [], leftOut: [] });
});

test('a second activity joins a day only when it is close by', () => {
  const near = { lat: -3.37, lng: 36.69 };
  const trip = make({
    ideas: [idea('first', 's1', near), idea('close', 's1', { lat: -3.38, lng: 36.7 }), idea('far', 's1', { lat: -3.9, lng: 36.7 }), idea('unknown', 's1')],
    votes: [...votes('first', 'ab'), ...votes('close', 'A'), ...votes('far', 'AB'), ...votes('unknown', 'AB')],
  });
  expect(plan(trip)).toEqual(['05-29 first', '05-29 close']);
});

test('only kitchens confirmed gluten-free are picked for meals', () => {
  const food = (id: string, level?: GlutenLevel) => idea(id, 's3', { kind: 'food', ...(level && { gluten: { level, by: '', date: TODAY } }) });
  const ideas = [food('unchecked'), food('online', 'food'), food('safe', 'kitchen')];
  const trip = make({ ideas, votes: ideas.flatMap(({ id }) => votes(id, 'ab')) });
  expect(planDays(trip, TODAY).meals).toEqual([{ id: '2027-06-03:dinner', date: '2027-06-03', slot: 'dinner', title: 'safe', ideaId: 'safe' }]);
});
