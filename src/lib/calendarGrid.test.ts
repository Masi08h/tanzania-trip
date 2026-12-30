import { expect, test } from 'vitest';
import { inLanes, windowStart } from './calendarGrid';

test('only things that overlap share the width', () => {
  const at = (time: string, length: number) => ({ time, length });
  expect(inLanes([at('09:00', 120), at('10:00', 60), at('11:00', 60)]).map(({ lane, lanes }) => [lane, lanes])).toEqual([[0, 2], [1, 2], [0, 1]]);
});

test('near the end of the trip it still shows as many days as it can', () => {
  const dates = { start: '2027-05-28', end: '2027-06-09' };
  expect(windowStart('2027-06-08', 3, dates)).toBe('2027-06-07');
  expect(windowStart('2027-05-29', 3, dates)).toBe('2027-05-29');
  expect(windowStart('2027-06-08', 30, dates)).toBe('2027-05-28');
});
