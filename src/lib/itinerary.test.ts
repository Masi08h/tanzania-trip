import { expect, test } from 'vitest';
import { emptyTrip, sampleTrip } from '../data/sampleTrip';
import type { Meal } from '../data/types';
import { addDays, dateRange, daysBetween, longDate } from './dates';
import { daySummary, eventsOn, groupDays, stopOn, tripDates } from './itinerary';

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

test('a day mixes plans and meals in time order', () => {
  const dayPlans = [
    { id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail' },
    { id: 'd2', date: '2027-06-04', time: '', title: 'Buy postcards' },
    { id: 'd3', date: '2027-06-04', time: '09:00', title: 'Swim' },
  ];
  expect(eventsOn({ ...sampleTrip, dayPlans }, '2027-06-04').map((event) => event.label ?? event.title)).toEqual([
    'Swim', 'Lunch', 'Dhow sail', 'Dinner', 'Buy postcards',
  ]);
});

test('meal slots only show on trip days, unless something was chosen', () => {
  expect(eventsOn(sampleTrip, '2027-07-01')).toEqual([]);
  const meal: Meal = { id: '2027-07-01:lunch', date: '2027-07-01', slot: 'lunch', title: 'Airport', ideaId: '', chosenBy: '' };
  expect(eventsOn({ ...sampleTrip, meals: [meal] }, '2027-07-01').map((event) => event.title)).toEqual(['Airport']);
});

test('days are grouped by stop, with travel days under the place we arrive in', () => {
  const moshi = { id: 's9', name: 'Moshi', arrive: '', leave: '', note: '' };
  const late = { id: 's4', name: 'Pemba', arrive: '2027-06-11', leave: '2027-06-12', note: '' };
  const groups = groupDays({ ...sampleTrip, stops: [...sampleTrip.stops, moshi, late] });
  expect(groups.map(({ stop, days }) => [stop?.name, days.length])).toEqual([
    ['Arusha', 2], ['Serengeti', 4], ['Zanzibar', 7], [undefined, 1], ['Pemba', 2], ['Moshi', 0],
  ]);
  expect(groupDays(emptyTrip)).toEqual([]);
});

test('a closed day says what is planned and what is missing', () => {
  expect(daySummary(eventsOn(sampleTrip, '2027-06-04'))).toEqual({ planned: '', missing: 'Lunch and dinner to choose' });
  const meals: Meal[] = [{ id: '2027-06-04:lunch', date: '2027-06-04', slot: 'lunch', title: 'Lukmaan', ideaId: '', chosenBy: '' }];
  const dayPlans = [{ id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail' }];
  expect(daySummary(eventsOn({ ...sampleTrip, meals, dayPlans }, '2027-06-04'))).toEqual({ planned: 'Lukmaan, Dhow sail', missing: 'Dinner to choose' });
});

test('a plan outside the trip dates still shows', () => {
  const dayPlans = [{ id: 'd1', date: '2027-06-11', time: '', title: 'Fly home' }];
  expect(groupDays({ ...sampleTrip, dayPlans }).at(-1)).toEqual({ stop: undefined, days: ['2027-06-11'] });
});
