import { expect, test } from 'vitest';
import { suggestions } from '../data/suggestions';
import { webLink } from './ideas';

const all = suggestions.flatMap(({ items }) => items);

test('every suggestion is complete, with a link that works in the app', () => {
  for (const { name, note, link, at } of all) {
    expect(name && note, name).toBeTruthy();
    expect(webLink(link), name).not.toBeNull();
    // Tanzania, roughly. Catches a swapped latitude and longitude.
    if (at) expect(at[0] > -12 && at[0] < -0.9 && at[1] > 29 && at[1] < 41, name).toBe(true);
  }
});

test('no destination lists the same place twice', () => {
  for (const { items } of suggestions) expect(new Set(items.map(({ name }) => name.toLowerCase())).size).toBe(items.length);
});

test('research never claims a kitchen is confirmed, and always says why', () => {
  for (const { gluten } of all) if (gluten) expect([gluten.level !== ('kitchen' as string), Boolean(gluten.note)]).toEqual([true, true]);
});
