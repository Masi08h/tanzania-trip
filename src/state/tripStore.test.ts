import { expect, test } from 'vitest';
import { hasSample } from '../data/sampleTrip';
import type { Idea, Trip } from '../data/types';
import { createTripStore } from './tripStore';

const balloon: Idea = { id: 'i1', stopId: 's2', kind: 'todo', name: 'Balloon ride', note: '', price: '', link: '', addedBy: '' };

function setup(saved: Partial<Trip> | null = null) {
  let kept = saved as Trip | null;
  const store = createTripStore({ load: () => kept, save: (trip) => { kept = trip; } });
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
  store.put('packing', { id: 'p2', name: 'Hat', packed: true })();
  expect(store.get()).toEqual(before);
  store.remove('packing', 'p2')();
  expect(store.get()).toEqual(before);
});

test('undo leaves later changes alone', () => {
  const { store } = setup();
  const undo = store.remove('packing', 'p1');
  store.put('packing', { id: 'p9', name: 'Hat', packed: false });
  undo();
  expect(store.get().packing.map((item) => item.id)).toEqual(['p1', 'p2', 'p3', 'p4', 'p9']);
});

test('a trip saved by an older version still opens', () => {
  const { store } = setup({ stops: [] });
  expect(store.get().packing).toEqual([]);
});

test('removing the sample keeps a sample stop that has ideas', () => {
  const { store } = setup();
  store.put('ideas', balloon);
  store.removeSample();
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Serengeti']);
  expect(hasSample(store.get())).toBe(false);
});
