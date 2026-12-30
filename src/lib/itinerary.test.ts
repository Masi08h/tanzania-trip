import { expect, test } from 'vitest';
import { emptyTrip, sampleTrip } from '../data/sampleTrip';
import type { Meal } from '../data/types';
import { addDays, dateRange, daysBetween, longDate } from './dates';
import { eventsOn, stayOn, stopOn, tripDates } from './itinerary';

test('dates read naturally', () => {
  expect(dateRange('2027-05-28', '2027-05-30')).toBe('28 to 30 May');
  expect(dateRange('2027-05-30', '2027-06-03')).toBe('30 May to 3 June');
  expect(longDate('2027-06-04')).toBe('Friday 4 June');
});

test('days are counted across months and clock changes', () => {
  expect(daysBetween('2027-05-30', '2027-06-03')).toBe(4);
  expect(addDays('2027-05-31', 1)).toBe('2027-06-01');
  expect(daysBetween('2027-03-01', '2027-04-01')).toBe(31);
});

test('trip runs from the first arrival to the last departure', () => {
  expect(tripDates(sampleTrip)).toEqual({ start: '2027-05-28', end: '2027-06-09' });
  expect(tripDates(emptyTrip)).toBeNull();
});

test('a travel day belongs to the place we arrive in', () => {
  expect(stopOn(sampleTrip, '2027-06-03')?.name).toBe('Zanzibar');
  expect(stopOn(sampleTrip, '2027-06-09')?.name).toBe('Zanzibar');
  expect(stopOn(sampleTrip, '2027-07-01')).toBeUndefined();
});

test('a stay covers its nights but not the check-out day', () => {
  expect(stayOn(sampleTrip, '2027-06-08')?.title).toBe('Sample beach lodge');
  expect(stayOn(sampleTrip, '2027-06-09')).toBeUndefined();
});

test('a day mixes bookings, plans and meals in time order', () => {
  expect(eventsOn(sampleTrip, '2027-06-04').map((event) => event.title)).toEqual([
    'Morning swim', 'Not chosen yet', 'Sunset dhow sail', 'Not chosen yet',
  ]);
});

test('meal slots only show on trip days, unless something was chosen', () => {
  expect(eventsOn(sampleTrip, '2027-07-01')).toEqual([]);
  const meal: Meal = { id: '2027-07-01:lunch', date: '2027-07-01', slot: 'lunch', title: 'Airport', ideaId: '', chosenBy: '' };
  expect(eventsOn({ ...sampleTrip, meals: [meal] }, '2027-07-01').map((event) => event.title)).toEqual(['Airport']);
});
