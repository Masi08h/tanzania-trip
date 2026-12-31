import { expect, test } from 'vitest';
import type { Suggestion } from '../../src/data/suggestions';
import type { Entry, Region } from '../types';
import { entriesOf, problemsIn } from './entries';

const item = (name: string, kind: 'food' | 'todo', more: Partial<Suggestion> = {}) => ({ name, kind, note: '', price: '', link: '', icon: 'food', at: [0, 0], ...more }) as Suggestion;
const entry = (place: string, more: Partial<Entry> = {}): Entry => ({ place, text: '', ...more });
const region = (todo: Entry[], food: Entry[]): Region => ({
  id: 'north', title: 'North', photo: { link: '', page: '', shows: '', credit: '' }, intro: '', areas: [{ name: 'Lake', text: '' }], tips: [],
  todo: { top: todo, more: [] }, food: { top: [], groups: [{ type: 'Cafes', entries: food }] },
});
const areas = [{ name: 'Lake', items: [item('Boat', 'todo'), item('Bakery', 'food', { gluten: { level: 'unsafe' } as Suggestion['gluten'] })] }];

test('a region\'s entries come in the order they\'re printed', () => {
  expect(entriesOf(region([entry('Boat')], [entry('Bakery')])).map(({ place }) => place)).toEqual(['Boat', 'Bakery']);
});

test('nothing is wrong when every researched place is in the book once, in the right section', () => {
  expect(problemsIn([region([entry('Boat')], [entry('Bakery', { gluten: 'Flour everywhere.' })])], areas)).toEqual([]);
});

test('it says what doesn\'t match', () => {
  expect(problemsIn([region([entry('Boat'), entry('Boat'), entry('Bakery'), entry('Museum')], [])], areas)).toEqual([
    'Boat is in the book twice.',
    'Bakery is in the wrong section of North.',
    'Bakery has a known gluten problem, and the book doesn\'t say what it is.',
    'Museum isn\'t in the research.',
  ]);
  expect(problemsIn([region([entry('Boat')], [])], [...areas, { name: 'Coast', items: [item('Beach', 'todo')] }])).toEqual(['Bakery isn\'t in the book.', 'Beach isn\'t in the book.']);
});
