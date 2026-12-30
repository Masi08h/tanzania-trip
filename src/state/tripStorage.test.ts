import { expect, test } from 'vitest';
import { deviceStorage } from './tripStorage';

test('ideas saved before they belonged to a stop move under the first stop', () => {
  localStorage.setItem('tanzania-trip/v1', JSON.stringify({ stops: [{ id: 's1' }], ideas: [{ id: 'i1', text: 'Balloon ride' }] }));
  expect(deviceStorage.load()?.ideas[0]).toMatchObject({ id: 'i1', stopId: 's1', name: 'Balloon ride' });
  localStorage.clear();
});
