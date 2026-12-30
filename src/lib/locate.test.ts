import { afterEach, expect, test, vi } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Idea } from '../data/types';
import { createTripStore } from '../state/tripStore';
import { putIdeaOnMap, putStopOnMap } from './locate';

const idea: Idea = { id: 'i1', stopId: 's3', kind: 'food', name: 'Lukmaan', note: '', price: '', link: '', addedBy: '' };
const setup = () => {
  const store = createTripStore({ storage: { load: () => null, save: () => {} } });
  store.put('ideas', idea);
  return store;
};
const answer = (results: object[]) => vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => results })));
afterEach(() => void vi.unstubAllGlobals());

test('a new idea gets its place on the map', async () => {
  answer([{ lat: '-6.164', lon: '39.192' }]);
  const store = setup();
  await putIdeaOnMap(store, idea, sampleTrip.stops[2]);
  expect(store.get().ideas[0]).toMatchObject({ lat: -6.164, lng: 39.192 });
});

test('an idea undone or placed by hand meanwhile is left alone', async () => {
  answer([{ lat: '-6.164', lon: '39.192' }]);
  const undone = setup();
  const looking = putIdeaOnMap(undone, idea, sampleTrip.stops[2]);
  undone.remove('ideas', 'i1');
  await looking;
  expect(undone.get().ideas).toEqual([]);

  const placed = setup();
  placed.put('ideas', { ...idea, lat: 1, lng: 2 });
  await putIdeaOnMap(placed, idea, sampleTrip.stops[2]);
  expect(placed.get().ideas[0].lat).toBe(1);
});

test('nothing breaks when it is not found, or there is no signal', async () => {
  const store = setup();
  answer([]);
  await putIdeaOnMap(store, idea, sampleTrip.stops[2]);
  vi.stubGlobal('fetch', vi.fn(async () => { throw new Error('offline'); }));
  await putIdeaOnMap(store, idea, sampleTrip.stops[2]);
  expect(store.get().ideas[0].lat).toBeUndefined();
});

test('a stop the app does not know is looked up, and a known one is not', async () => {
  answer([{ lat: '-10.27', lon: '40.18' }]);
  const store = setup();
  const mtwara = { id: 's9', name: 'Mtwara', arrive: '', leave: '', note: '' };
  store.put('stops', mtwara);
  await putStopOnMap(store, mtwara);
  await putStopOnMap(store, sampleTrip.stops[0]);
  expect(store.get().stops.at(-1)).toMatchObject({ lat: -10.27, lng: 40.18 });
  expect(fetch).toHaveBeenCalledTimes(1);
});
