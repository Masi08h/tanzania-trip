import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Idea, Trip } from '../data/types';
import { beenTo, mapsLink, plannedFor, rankedIdeas, webLink } from './ideas';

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
  expect(ranked[0].voters.map((person) => person.name)).toEqual(['Ana', 'Ben']);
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
