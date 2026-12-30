import { expect, test } from 'vitest';
import type { Trip } from '../data/types';
import { createTripStore } from './tripStore';

function setup(saved: Partial<Trip> | null = null) {
  let kept = saved as Trip | null;
  const store = createTripStore({ load: () => kept, save: (trip) => { kept = trip; } });
  return { store, kept: () => kept };
}

test('every change is saved', () => {
  const { store, kept } = setup();
  store.put('ideas', { id: 'i1', text: 'Balloon ride' });
  expect(kept()?.ideas).toEqual([{ id: 'i1', text: 'Balloon ride' }]);
});

test('undo reverses adding, editing and deleting', () => {
  const { store } = setup();
  const before = store.get();
  store.put('ideas', { id: 'i1', text: 'Balloon ride' })();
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
