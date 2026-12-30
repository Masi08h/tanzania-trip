import { expect, test } from 'vitest';
import { deviceStorage } from './tripStorage';

test('a trip from an older version is brought up to date', () => {
  localStorage.setItem('tanzania-trip/v1', JSON.stringify({ stops: [{ id: 's1' }], ideas: [{ id: 'i1', text: 'Balloon ride' }], packing: [{ id: 'p1' }], meals: [{ id: 'm1', date: '2027-06-04', slot: 'dinner', title: 'Lukmaan', ideaId: 'i1', chosenBy: '' }], dayPlans: [{ id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail' }] }));
  const trip = deviceStorage.load();
  expect(trip).not.toHaveProperty('packing');
  expect(trip?.shares).toEqual([]);
  expect(trip?.ideas[0]).toMatchObject({ id: 'i1', stopId: 's1', name: 'Balloon ride' });
  expect(trip?.slots).toEqual([
    { id: 'm1', date: '2027-06-04', time: '19:00', kind: 'dinner', title: 'Lukmaan', choice: { ideaId: 'i1' } },
    { id: 'd1', date: '2027-06-04', time: '16:30', kind: 'activity', title: 'Dhow sail', choice: { ideaId: '' } },
  ]);
  localStorage.clear();
});
