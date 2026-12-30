import { expect, test } from 'vitest';
import { suggestions } from '../data/suggestions';
import type { GlutenCheck, Idea } from '../data/types';
import { checkOf, levelOf } from './gluten';

const saved = (name: string, gluten?: GlutenCheck): Idea => ({ id: 'x', stopId: 's1', kind: 'food', name, note: '', price: '', link: '', addedBy: 'a', gluten });
const old: GlutenCheck = { level: 'food', by: '', date: '2026-12-01', note: 'What we read before.' };

test('a warning found since a place was saved replaces what its saved copy says', () => {
  expect(levelOf(saved("George's Tavern", old))).toBe('unsafe');
  expect(checkOf(saved("George's Tavern", old))?.note).not.toBe(old.note);
  // Nothing found now means it isn't checked, whatever we read before.
  const unchecked = suggestions.flatMap(({ items }) => items).find(({ kind, gluten }) => kind === 'food' && !gluten)!;
  expect(levelOf(saved(unchecked.name, old))).toBe('none');
});

test('what one of us was told counts before the research', () => {
  const ours: GlutenCheck = { level: 'kitchen', by: 'a', date: '2027-04-02' };
  expect(checkOf(saved("George's Tavern", ours))).toBe(ours);
});

test('a place we added ourselves goes by its own check', () => {
  expect(levelOf(saved('Spice cafe'))).toBe('none');
  expect(levelOf(saved('Spice cafe', old))).toBe('food');
  expect(levelOf()).toBe('none');
});
