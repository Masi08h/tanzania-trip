import { expect, test } from 'vitest';
import { iconPath } from '../components/Icon';
import { photoAt } from '../data/photos';
import { sampleTrip } from '../data/sampleTrip';
import { suggestions } from '../data/suggestions';
import type { Idea, Stop, Trip } from '../data/types';
import { directionsLink } from './googleMaps';
import { ideaFrom, webLink } from './ideas';
import { slugOf } from './slug';
import { aboutPlace, howFar, keyOf, researchOn, spotOf, suggestionsFor } from './suggestions';

const all = suggestions.flatMap(({ items }) => items);
const stop = (name: string, more: Partial<Stop> = {}): Stop => ({ id: name, name, arrive: '', leave: '', note: '', ...more });
const tripWith = (...stops: Stop[]): Trip => ({ ...sampleTrip, stops });
const offeredAt = (trip: Trip, at: Stop) => suggestionsFor(trip, at).map(({ name }) => name);

test('every suggestion is complete, with a link that works in the app', () => {
  for (const { name, note, link, at, icon, website = '' } of all) {
    expect(name && note, name).toBeTruthy();
    expect(webLink(link), name).not.toBeNull();
    expect(webLink(website), name).not.toBeNull();
    expect(iconPath(icon), name).toBeTruthy();
    // Tanzania, roughly. Catches a swapped latitude and longitude.
    expect(at[0] > -12 && at[0] < -0.9 && at[1] > 29 && at[1] < 41, name).toBe(true);
  }
});

test('no two places share a name, even in different towns', () => {
  expect(new Set(all.map(({ name }) => slugOf(name))).size).toBe(all.length);
});

test('research never claims a kitchen is confirmed, and always says why', () => {
  for (const { gluten } of all) if (gluten) expect([gluten.level !== ('kitchen' as string), Boolean(gluten.note)]).toEqual([true, true]);
});

test('a photo says who took it, and comes in a size for cards', () => {
  for (const { name, photo } of all) {
    if (!photo) continue;
    expect(photo.shows && photo.credit, name).toBeTruthy();
    expect(webLink(photo.page), name).toBe(photo.page);
    expect(photoAt(photo, 500), name).toContain('/500px-');
  }
});

test('a rough spot shows on the map, but directions go by name', () => {
  const khans = all.find(({ name }) => name === "Khan's Barbeque")!;
  const idea = ideaFrom(khans, 's1', 'a');
  expect(spotOf(idea)).toEqual({ at: khans.at, isRough: true });
  expect(directionsLink(idea)).toContain('destination=Khan');
  expect(spotOf({ ...idea, lat: -3.36, lng: 36.68 })).toEqual({ at: [-3.36, 36.68], isRough: false });
});

test('a saved place keeps its details when its name changes, or when we stop suggesting it', () => {
  const saved = (name: string): Idea => ({ id: 'x', stopId: 's1', kind: 'todo', name, note: '', price: '', link: '', addedBy: 'a' });
  expect(researchOn(saved('Arusha National Park'))?.name).toBe('Arusha National Park walk and canoeing');
  expect(spotOf(saved('Seronera Visitor Centre'))).toMatchObject({ isRough: true });
  expect(all.map(({ name }) => name)).not.toContain('Seronera Visitor Centre');
  // One of us renamed it.
  const [khans] = all.filter(({ name }) => name === "Khan's Barbeque");
  const renamed = { ...ideaFrom(khans, 's1', 'a'), name: 'Barbecue by the station' };
  expect(researchOn(renamed)).toBe(khans);
  expect(keyOf(renamed)).toBe(keyOf(khans));
  expect(offeredAt({ ...sampleTrip, ideas: [renamed] }, sampleTrip.stops[0])).not.toContain("Khan's Barbeque");
});

test('a stop offers what is a day trip away, but not across the sea', () => {
  const [arusha] = sampleTrip.stops;
  expect(offeredAt(sampleTrip, arusha)).toEqual(expect.arrayContaining(['Tarangire game drive', 'Materuni waterfall and coffee', 'Mandara Hut day walk']));
  const [karatu, stoneTown] = [stop('Karatu'), stop('Stone Town')];
  expect(offeredAt(tripWith(karatu), karatu)).toEqual(expect.arrayContaining(['Lilac Cafe', 'Ngorongoro Crater floor game drive']));
  const zanzibar = offeredAt(tripWith(stoneTown), stoneTown);
  expect(zanzibar).toEqual(expect.arrayContaining(['Nungwi Beach', 'Kuza Cave']));
  expect(zanzibar).not.toContain('Kaole Ruins');
  expect(offeredAt(tripWith(stop('Dodoma')), stop('Dodoma'))).toEqual([]);
});

test('each place goes with the closest stop, and stops in the same town share theirs', () => {
  const [town, beach] = [stop('Stone Town'), stop('Nungwi')];
  const trip = tripWith(town, beach);
  expect(offeredAt(trip, beach)).toContain('Kendwa Beach');
  expect(offeredAt(trip, town)).not.toContain('Kendwa Beach');
  const [first, last] = [stop('Arusha', { id: 'first' }), stop('Arusha', { id: 'last' })];
  expect(offeredAt(tripWith(first, last), last)).toEqual(offeredAt(tripWith(first, last), first));
});

test('it says how far a place is only when that matters', () => {
  const place = (name: string) => all.find((item) => item.name === name)!;
  const stoneTown = stop('Stone Town');
  expect(howFar(stoneTown, place('Darajani Market'))).toBe('');
  expect(howFar(stoneTown, place('Paje Beach'))).toBe('Paje and Michamvi, about 40 km away');
  expect(howFar(stop('Serengeti'), place('Western Corridor game drive'))).toBe('About 70 km away');
});

test('what to know about a place comes from its name, or else from what is closest', () => {
  expect(aboutPlace(stop('Matemwe, Zanzibar'))?.name).toBe('Matemwe and Mnemba');
  expect(aboutPlace(stop('Zanzibar'))?.name).toBe('Stone Town');
  expect(aboutPlace(stop('Our lodge', { lat: -3.35, lng: 35.66 }))?.name).toBe('Karatu and Lake Manyara');
  expect(aboutPlace(stop('Our lodge'))).toBeUndefined();
});
