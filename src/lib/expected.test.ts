import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Trip } from '../data/types';
import { whereWeShouldBe } from './expected';

const trip: Trip = {
  ...sampleTrip,
  ideas: [{ id: 'i1', stopId: 's3', kind: 'todo', name: 'Spice farm', note: '', price: '', link: '', addedBy: '', lat: -6.1, lng: 39.3 }],
  slots: [{ id: 'x', date: '2027-06-04', time: '10:00', kind: 'activity', title: '', length: 60, choice: { ideaId: 'i1' } }],
};
const at = (date: string, time: string) => whereWeShouldBe(trip, { date, time });

test('the plan that is on now, then the destination for the day', () => {
  expect(at('2027-06-04', '10:30')).toMatchObject({ at: [-6.1, 39.3], plan: { title: 'Spice farm' } });
  expect(at('2027-06-04', '11:00')).toMatchObject({ stop: { name: 'Zanzibar' }, plan: undefined });
  expect(at('2027-05-31', '10:30')).toMatchObject({ stop: { name: 'Serengeti' }, at: [-2.33, 34.83] });
});

test('nothing outside the trip', () => expect(at('2027-01-05', '10:30')).toBeUndefined());
