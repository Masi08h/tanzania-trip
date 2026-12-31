import { expect, test } from 'vitest';
import type { Suggestion, Suggestions } from '../src/data/suggestions';
import { closedIn, fromResearch, known, problemsIn, worthSaying, type ResearchPlace, type Section } from './fromResearch';

const place = (name: string, more: Partial<ResearchPlace> = {}): ResearchPlace => ({
  name, area: 'Town', kind: 'food', icon: 'food', what: 'A cafe.', why: 'People like it.', mayJune: 'No May or June closure found.',
  price: 'Not found', at: [-3.3, 36.6], rough: true, sources: [{ url: 'https://wanderlog.com/list/1' }, { url: 'https://example.com/cafe' }], checked: '2026-12-30', ...more,
});
const section = (...places: ResearchPlace[]): Section => ({ areas: [{ name: 'Town', words: ['town'], about: 'A town.' }], places });
const nothing: Suggestions = { areas: [], retired: [] };
const only = (item: ResearchPlace) => fromResearch([section(item)], nothing).areas[0].items[0];

test('a price or opening time only shows if it was found', () => {
  expect(known('Not found')).toBe('');
  expect(known('Cheap; no figures found')).toBe('Cheap');
  expect(known('Not found; expect hotel prices')).toBe('Expect hotel prices');
  expect(known('Budget; one visitor paid about US$12')).toBe('Budget; one visitor paid about US$12');
  expect(known()).toBe('');
});

test('a note about May and June leaves out that nothing was found, but never a warning', () => {
  for (const text of ['No May or June closure found.', 'No May closure found, but not confirmed open through the rains.', 'Nothing seen suggests a seasonal closure.', 'Listed as open in late 2026; May opening not confirmed.', 'We found no closure.']) expect(worthSaying(text), text).toBe('');
  expect(worthSaying('No closure found. It is a rooftop, so ask what happens in rain.')).toBe('It is a rooftop, so ask what happens in rain.');
  expect(worthSaying('June is drier than May; no June wind report found.')).toBe('June is drier than May.');
  for (const text of ['Closed in May: it shuts from April. Go in June.', 'No boats run when it is rough, as seen in 2026.']) expect(worthSaying(text)).toBe(text);
});

test('a place that closes in May says so in a few words', () => {
  expect(closedIn('Expect it closed until mid-May: a guide says so.')).toBe('Expect it closed until mid-May');
  expect(closedIn('May can be rainy. It closed early once in May.')).toBeUndefined();
});

test('gluten and links stay strict', () => {
  expect(only(place('A', { gluten: { level: 'none', note: 'Nothing found.' } })).gluten).toBeUndefined();
  expect(only(place('A', { gluten: { level: 'food', note: 'Has a menu.' } })).gluten).toEqual({ level: 'food', by: '', date: '2026-12-30', note: 'Has a menu.' });
  expect(only(place('A', { gluten: { level: 'food', degree: 'menu', note: 'Has a menu.' } })).gluten?.degree).toBe('menu');
  expect(problemsIn([section(place('A', { gluten: { level: 'none', degree: 'risk' } }))])).toHaveLength(1);
  expect(problemsIn([section(place('A', { gluten: { level: 'kitchen' as 'food' } }))])).toHaveLength(1);
  // Its own website first, then a page that's about it. Never a list.
  expect(only(place('A')).link).toBe('https://example.com/cafe');
  expect(only(place('A', { website: 'https://a.co.tz' })).link).toBe('https://a.co.tz');
  expect(only(place('A', { sources: [{ url: 'https://wanderlog.com/list/1' }] })).link).toBe('');
});

test('a photo has to come from Wikimedia, with its credit, and a place can do without one', () => {
  const photo = { link: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/A.jpg/960px-A.jpg', page: 'https://commons.wikimedia.org/wiki/File:A.jpg', shows: 'A', credit: 'Someone, CC BY 4.0', isPlace: true };
  expect(only(place('A', { photo })).photo).toEqual(photo);
  expect(only(place('A')).photo).toBeUndefined();
  expect(problemsIn([section(place('A', { photo }), place('B'))])).toEqual([]);
  expect(problemsIn([section(place('A', { photo: { ...photo, link: 'https://example.com/a.jpg' } }), place('B', { photo: { ...photo, credit: '' } }))])).toHaveLength(2);
});

test('two places with one name are refused, wherever they are', () => {
  expect(problemsIn([section(place('Poa Poa')), section(place('poa-poa'))])).toEqual(['poa-poa: two places have this name']);
  expect(problemsIn([section(place('Poa Poa'), place('Poa Poa Restaurant'))])).toEqual([]);
});

test('what the research drops is kept to one side, and a new name keeps the old one', () => {
  const before = fromResearch([section(place('Old cafe'), place('Lost cafe'), place('Cafe'))], nothing);
  const after = fromResearch([section(place('Cafe'), place('New cafe', { formerly: ['Old cafe'] }))], before);
  const names = (items: Suggestion[]) => items.map(({ name }) => name);
  expect(names(after.areas[0].items)).toEqual(['Cafe', 'New cafe']);
  expect(names(after.retired)).toEqual(['Lost cafe']);
  // It stays there the next time too, and comes back if the research has it again.
  expect(names(fromResearch([section()], after).retired)).toEqual(['Cafe', 'New cafe', 'Lost cafe']);
  expect(names(fromResearch([section(place('Lost cafe'), place('Cafe'), place('New cafe'))], after).retired)).toEqual([]);
});
