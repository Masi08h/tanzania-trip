import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Idea, Trip } from '../data/types';
import { applyChanges } from '../state/tripStore';
import { beenTo, choiceOf, choose, hasBeen, mapsLink, plannedFor, rankedIdeas, voteSummary, webLink, withVotes } from './ideas';

const idea = (id: string, stopId = 's3'): Idea => ({ id, stopId, kind: 'food', name: id, note: '', price: '', link: '', addedBy: 'a' });
const vote = (ideaId: string, personId: string) => ({ id: `${ideaId}:${personId}`, ideaId, personId });
const trip: Trip = {
  ...sampleTrip,
  people: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Ben' }],
  ideas: [idea('Market'), idea('Cafe'), idea('Grill'), idea('Lodge', 's2')],
  votes: [vote('Cafe', 'a'), vote('Grill', 'a'), vote('Grill', 'b')],
};

test('most votes come first, and only for that stop', () => {
  const ranked = rankedIdeas(trip, 's3', 'food');
  expect(ranked.map((item) => item.name)).toEqual(['Grill', 'Cafe', 'Market']);
  expect(ranked[0].lovers.map((person) => person.name)).toEqual(['Ana', 'Ben']);
});

test('shows when an idea is planned', () => {
  const meals = [{ id: 'm', date: '2027-06-04', slot: 'dinner' as const, title: 'Grill', ideaId: 'Grill', chosenBy: 'a' }];
  expect(plannedFor({ ...trip, meals }, 'Grill')).toEqual(['Dinner, 4 June']);
});

test('web links are tidied, and unsafe ones refused', () => {
  expect(webLink('example.com/menu')).toBe('https://example.com/menu');
  expect(webLink('')).toBe('');
  expect(webLink('javascript:alert(1)')).toBeNull();
  expect(webLink('not a link')).toBeNull();
});

test('maps link searches near the stop', () => {
  expect(mapsLink(idea('Café & Bar'), sampleTrip.stops[2])).toContain('Caf%C3%A9%20%26%20Bar%2C%20Zanzibar%2C%20Tanzania');
});

test('places we have been leave the list to vote on', () => {
  const after = { ...trip, ideas: trip.ideas.map((item) => item.id === 'Grill' ? { ...item, done: true } : item) };
  expect(rankedIdeas(after, 's3', 'food').map((item) => item.name)).toEqual(['Cafe', 'Market']);
  expect(beenTo(after, 's3', 'food').map((item) => item.name)).toEqual(['Grill']);
});

test('a planned place counts as visited once its last day has passed, unless we say otherwise', () => {
  const plan = (date: string) => ({ id: date, date, time: '', title: 'Grill', ideaId: 'Grill' });
  const planned = { ...trip, dayPlans: [plan('2027-06-04'), plan('2027-06-06')] };
  const grill = trip.ideas[2];
  expect(hasBeen(trip, grill, '2027-07-01')).toBe(false);
  expect(hasBeen(planned, grill, '2027-06-05')).toBe(false);
  expect(hasBeen(planned, grill, '2027-06-06')).toBe(false);
  expect(hasBeen(planned, grill, '2027-06-07')).toBe(true);
  expect(hasBeen(planned, { ...grill, done: false }, '2027-06-07')).toBe(false);
});

test("'Love it' counts double, and old votes count as love", () => {
  const votes = [{ ...vote('Market', 'a'), choice: 'ok' as const }, { ...vote('Market', 'b'), choice: 'ok' as const }, vote('Cafe', 'a')];
  const [first, second] = rankedIdeas({ ...trip, votes }, 's3', 'food');
  expect([first.name, first.score, second.name, second.score]).toEqual(['Market', 2, 'Cafe', 2]);
  expect(voteSummary(withVotes({ ...trip, votes: [votes[0], vote('Market', 'b')] }, trip.ideas[0]))).toBe('Ben loves it. Ana is happy to go.');
});

test('changing an answer leaves only the new one', () => {
  const skipped = applyChanges(trip, choose('Cafe', 'a', 'skip'));
  expect(choiceOf(skipped, 'Cafe', 'a')).toBe('skip');
  expect(skipped.votes.some((item) => item.id === 'Cafe:a')).toBe(false);
  expect(choiceOf(applyChanges(skipped, choose('Cafe', 'a', 'ok')), 'Cafe', 'a')).toBe('ok');
  expect(choiceOf(applyChanges(skipped, choose('Cafe', 'a')), 'Cafe', 'a')).toBeUndefined();
});
