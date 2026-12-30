import { expect, test } from 'vitest';
import { hasSample } from '../data/sampleTrip';
import type { Idea, Trip } from '../data/types';
import { createTripStore } from './tripStore';

const balloon: Idea = { id: 'i1', stopId: 's2', kind: 'todo', name: 'Balloon ride', note: '', price: '', link: '', addedBy: '' };

function setup(saved: Partial<Trip> | null = null) {
  let kept = saved as Trip | null;
  const store = createTripStore({ storage: { load: () => kept, save: (trip) => { kept = trip; } } });
  return { store, kept: () => kept };
}

test('every change is saved', () => {
  const { store, kept } = setup();
  store.put('ideas', balloon);
  expect(kept()?.ideas).toEqual([balloon]);
});

test('undo reverses adding, editing and deleting', () => {
  const { store } = setup();
  const before = store.get();
  store.put('ideas', balloon)();
  expect(store.get()).toEqual(before);
  store.put('stops', { ...before.stops[1], note: 'Balloon ride' })();
  expect(store.get()).toEqual(before);
  store.remove('stops', 's2')();
  expect(store.get()).toEqual(before);
});

test('undo leaves later changes alone', () => {
  const { store } = setup();
  const undo = store.remove('stops', 's1');
  store.put('stops', { id: 's9', name: 'Moshi', arrive: '', leave: '', note: '' });
  undo();
  expect(store.get().stops.map((stop) => stop.id)).toEqual(['s1', 's2', 's3', 's9']);
});

test('removing the sample keeps a sample stop that has ideas', () => {
  const { store } = setup();
  store.put('ideas', balloon);
  store.removeSample();
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Serengeti']);
  expect(hasSample(store.get())).toBe(false);
});

test("changes to a list this version doesn't know are ignored", () => {
  const store = createTripStore({ storage: { load: () => null, save: () => {} } });
  const before = store.get();
  store.receive([{ collection: 'meals' as never, id: 'm1', item: { id: 'm1' } as never }]);
  expect(store.get()).toEqual(before);
});
