import { expect, test } from 'vitest';
import { emptyTrip } from '../data/sampleTrip';
import { ago, whereEveryoneIs } from './family';

const MINUTE = 60_000;

test('old locations and yesterday\'s outings are hidden', () => {
  const share = { lat: 0, lng: 0, live: true, updatedAt: 0 };
  const trip = {
    ...emptyTrip,
    people: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Ben' }],
    shares: [{ ...share, id: 'a', expiresAt: 100 }, { ...share, id: 'b', expiresAt: 300 }],
    outings: [{ id: 'a', place: 'Market', backBy: '', date: '2027-06-04' }, { id: 'b', place: 'Beach', backBy: '', date: '2027-06-03' }],
  };
  const [ana, ben] = whereEveryoneIs(trip, 200, '2027-06-04');
  expect([ana.share, ana.outing?.place]).toEqual([undefined, 'Market']);
  expect([ben.share?.id, ben.outing]).toEqual(['b', undefined]);
});

test('says how long ago in plain words', () => {
  expect(ago(0, 20_000)).toBe('just now');
  expect(ago(0, MINUTE)).toBe('1 minute ago');
  expect(ago(0, 130 * MINUTE)).toBe('2 hours ago');
});
