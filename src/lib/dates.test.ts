import { expect, test } from 'vitest';
import { clock, clockHour } from './dates';

test('times are written the way the device writes them', () => {
  expect(['00:00', '09:05', '12:30', '15:00', '24:00'].map((time) => clock(time, true))).toEqual(['12:00 AM', '9:05 AM', '12:30 PM', '3:00 PM', '12:00 AM']);
  expect([clock('15:00', false), clock('', true)]).toEqual(['15:00', '']);
  expect([clockHour(15, true), clockHour(9, false)]).toEqual(['3 PM', '09:00']);
});
