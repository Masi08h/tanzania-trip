import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import { daysFrom, startDay, stopNear, stopToShow } from './here';

const [arusha, serengeti] = sampleTrip.stops;
const nameOf = (today: string, saved?: Parameters<typeof stopToShow>[2]) => stopToShow(sampleTrip, today, saved)?.name;

test('before the trip it shows the place picked, or the first one', () => {
  expect(nameOf('2027-01-10')).toBe('Arusha');
  expect(nameOf('2027-01-10', { stopId: 's3', date: '2026-12-30', follow: false })).toBe('Zanzibar');
});

test('during the trip a choice lasts for the day, then it follows our dates', () => {
  const picked = { stopId: 's3', date: '2027-05-29', follow: false };
  expect(nameOf('2027-05-29', picked)).toBe('Zanzibar');
  expect(nameOf('2027-05-31', picked)).toBe('Serengeti');
});

test('finds the destination someone is at, and nothing from far away', () => {
  expect(stopNear(sampleTrip, { lat: -2.6, lng: 34.9 })?.name).toBe('Serengeti');
  expect(stopNear(sampleTrip, { lat: -5.73, lng: 39.3 })?.name).toBe('Zanzibar');
  expect(stopNear(sampleTrip, { lat: 53.5, lng: -113.5 })).toBeUndefined();
});

test('starts from today when we are there, and runs on into the next place', () => {
  expect(startDay(sampleTrip, arusha, '2027-05-29')).toBe('2027-05-29');
  expect(startDay(sampleTrip, serengeti, '2027-01-01')).toBe('2027-05-30');
  expect(startDay(sampleTrip, { ...arusha, arrive: '', leave: '' }, '2027-01-01')).toBe('');
  expect(daysFrom(sampleTrip, '2027-05-29', 3)).toEqual(['2027-05-29', '2027-05-30', '2027-05-31']);
  expect(daysFrom(sampleTrip, '2027-06-08', 3)).toEqual(['2027-06-08', '2027-06-09']);
});
