import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import { calendarFile, googleCalendarLink, wholeTrip } from './calendarFile';
import { inLanes, tripWeeks } from './calendarGrid';

const sail = { id: 'd1', title: 'Dhow sail; bring hats, water', date: '2027-06-04', time: '16:30', place: 'Zanzibar, Tanzania' };

test('times are Tanzania time, and special letters are escaped', () => {
  const file = calendarFile([sail], new Date(0));
  expect(file).toContain('DTSTART:20270604T133000Z\r\nDTEND:20270604T143000Z');
  expect(file).toContain('SUMMARY:Dhow sail\\; bring hats\\, water');
  expect(file.endsWith('END:VCALENDAR\r\n')).toBe(true);
  expect(googleCalendarLink(sail)).toContain('dates=20270604T133000Z%2F20270604T143000Z');
});

test('no line is longer than 75 bytes, even with accents', () => {
  const file = calendarFile([{ ...sail, title: 'Café '.repeat(40) }]);
  expect(Math.max(...file.split('\r\n').map((line) => new TextEncoder().encode(line).length))).toBeLessThanOrEqual(75);
  expect(file.replaceAll('\r\n ', '')).toContain('Café '.repeat(40));
});

test("the whole trip has every stay, without overlapping, and only what's settled", () => {
  const slots = [{ id: 'd', date: '2027-06-04', time: '19:00', kind: 'dinner' as const, title: 'Lukmaan', choice: { ideaId: '' } }];
  expect(wholeTrip({ ...sampleTrip, slots }).map(({ title, date, until }) => [title, date, until])).toEqual([
    ['Arusha', '2027-05-28', '2027-05-30'], ['Serengeti', '2027-05-30', '2027-06-03'], ['Zanzibar', '2027-06-03', '2027-06-10'], ['Dinner: Lukmaan', '2027-06-04', undefined],
  ]);
});

test('the calendar shows whole weeks from Monday', () => {
  const weeks = tripWeeks(sampleTrip);
  expect([weeks[0][0], weeks.at(-1)!.at(-1), weeks.length]).toEqual(['2027-05-24', '2027-06-13', 3]);
});

test('things at the same time sit side by side', () => {
  const lanes = inLanes([{ time: '12:30', length: 60 }, { time: '12:00', length: 60 }, { time: '19:00', length: 60 }]).map(({ lane, lanes: total }) => [lane, total]);
  expect(lanes).toEqual([[0, 2], [1, 2], [0, 1]]);
});
