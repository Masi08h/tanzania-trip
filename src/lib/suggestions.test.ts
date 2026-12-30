import { expect, test } from 'vitest';
import { suggestions } from '../data/suggestions';
import { directionsLink } from './googleMaps';
import { ideaFrom, webLink } from './ideas';
import { spotOf } from './suggestions';

const all = suggestions.flatMap(({ items }) => items);

test('every suggestion is complete, with a link that works in the app', () => {
  for (const { name, note, link, at } of all) {
    expect(name && note, name).toBeTruthy();
    expect(webLink(link), name).not.toBeNull();
    // Tanzania, roughly. Catches a swapped latitude and longitude.
    expect(at[0] > -12 && at[0] < -0.9 && at[1] > 29 && at[1] < 41, name).toBe(true);
  }
});

test('no destination lists the same place twice', () => {
  for (const { items } of suggestions) expect(new Set(items.map(({ name }) => name.toLowerCase())).size).toBe(items.length);
});

test('research never claims a kitchen is confirmed, and always says why', () => {
  for (const { gluten } of all) if (gluten) expect([gluten.level !== ('kitchen' as string), Boolean(gluten.note)]).toEqual([true, true]);
});

test('a rough spot shows on the map, but directions go by name', () => {
  const khans = all.find(({ name }) => name === "Khan's Barbeque")!;
  const idea = ideaFrom(khans, 's1', 'a');
  expect(spotOf(idea)).toEqual({ at: khans.at, isRough: true });
  expect(directionsLink(idea)).toContain('destination=Khan');
  expect(spotOf({ ...idea, lat: -3.36, lng: 36.68 })).toEqual({ at: [-3.36, 36.68], isRough: false });
});
