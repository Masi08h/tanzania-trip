import { expect, test } from 'vitest';
import { deviceStorage } from './tripStorage';

test('a trip from an older version is brought up to date', () => {
  localStorage.setItem('tanzania-trip/v1', JSON.stringify({ stops: [{ id: 's1' }], ideas: [{ id: 'i1', text: 'Balloon ride' }], packing: [{ id: 'p1' }] }));
  const trip = deviceStorage.load();
  expect(trip).not.toHaveProperty('packing');
  expect(trip?.shares).toEqual([]);
  expect(trip?.ideas[0]).toMatchObject({ id: 'i1', stopId: 's1', name: 'Balloon ride' });
  localStorage.clear();
});
