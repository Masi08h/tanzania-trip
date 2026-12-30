import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import { suggestions } from '../data/suggestions';
import type { Idea, Trip } from '../data/types';
import { applyChanges } from '../state/tripStore';
import { guide, placesFor, suggestDay, tipFor } from './guide';
import { entriesOn } from './slots';

const NOW = { date: '2027-01-10', time: '12:00' };
const trip: Trip = { ...sampleTrip, people: [{ id: 'a', name: 'Ana' }, { id: 'b', name: 'Ben' }], ideas: [], votes: [], slots: [], options: [] };
const zanzibar = trip.stops.find(({ name }) => name === 'Zanzibar')!;
const idea = (name: string, more: Partial<Idea> = {}): Idea => ({ id: name, stopId: zanzibar.id, kind: 'food', name, note: '', price: '', link: '', addedBy: 'a', ...more });
const firstPicks = (from: Trip = trip, now = NOW) => guide(from, now).flatMap(({ gaps }) => gaps.flatMap(({ entry, picks }) => (picks[0] ? [{ entry, pick: picks[0] }] : [])));

test('every place is put forward once, at a time of day that suits it', () => {
  const places = firstPicks().filter(({ pick }) => !('atStay' in pick));
  const names = places.map(({ pick }) => pick.name);
  expect(new Set(names).size).toBe(names.length);
  for (const { entry, pick } of places) if (['Forodhani night market', "Khan's Barbeque", 'Emerson on Hurumzi Tea House'].includes(pick.name)) expect(entry.kind).toBe('dinner');
  expect(names).not.toContain('Sunset dhow cruise'); // The open slots for things to do are in the morning.
});

test('nowhere with a known gluten problem is put forward, but it can still be found', () => {
  const picks = guide(trip, NOW).flatMap(({ gaps }) => gaps.flatMap((gap) => gap.picks));
  expect(picks.some(({ gluten }) => gluten?.level === 'unsafe')).toBe(false);
  expect(placesFor(trip, zanzibar, { kind: 'dinner', time: '19:00' }).map(({ name }) => name)).toContain('Forodhani night market');
});

test('with no restaurants left, or none at all, it says to eat where we stay', () => {
  const serengeti = guide(trip, NOW).filter(({ stop }) => stop.name === 'Serengeti').flatMap(({ gaps }) => gaps).filter(({ entry }) => entry.kind === 'dinner');
  expect(serengeti.length).toBeGreaterThan(0);
  expect(serengeti.map(({ picks }) => tipFor(picks[0]))).toEqual(serengeti.map(() => "Eat where we're staying?"));
});

test('a place we voted for comes before the research', () => {
  const ours: Trip = { ...trip, ideas: [idea('Grill')], votes: [{ id: 'Grill:b', ideaId: 'Grill', personId: 'b', choice: 'love' }] };
  expect(placesFor(ours, zanzibar, { kind: 'dinner', time: '19:00' })[0].name).toBe('Grill');
  const onIt = { ...ours, slots: [{ id: 'x', date: '2027-06-04', time: '19:00', kind: 'dinner' as const, title: '', choice: { ideaId: 'Grill' } }] };
  expect(firstPicks(onIt).map(({ pick }) => pick.name)).not.toContain('Grill');
});

test('today it only plans what is still to come', () => {
  const [today] = guide(trip, { date: '2027-06-04', time: '15:00' });
  expect(today).toMatchObject({ date: '2027-06-04' });
  expect(today.gaps.map(({ entry }) => entry.kind)).toEqual(['dinner']);
});

test('putting a day to the vote fills each slot, as someone happy to go', () => {
  const day = guide(trip, NOW).find(({ date }) => date === '2027-06-04')!;
  const after = applyChanges(trip, suggestDay(trip, day.stop, day.gaps.map(({ entry, picks }) => ({ slot: entry.slot, place: picks[0] })), 'a'));
  expect(entriesOn(after, '2027-06-04').map(({ phase }) => phase)).toEqual(['leading', 'leading', 'leading']);
  expect(after.votes.map(({ choice }) => choice)).toEqual(['ok', 'ok', 'ok']);
});

test('each destination has something to say for itself', () => {
  for (const { about, tips, items } of suggestions) expect([about.length > 0, tips.length > 0, items.length > 0]).toEqual([true, true, true]);
});
