import type { Stop, Trip } from '../data/types';
import { addDays } from './dates';
import { groupDays, routeOf, stopOn } from './itinerary';
import { entriesOn, type Entry } from './slots';

export interface CalendarItem {
  id: string;
  title: string;
  /** Tanzania dates and times. No time means all day. */
  date: string;
  time?: string;
  /** In minutes. An hour if it isn't given. */
  length?: number;
  /** For all-day items: the day after the last one. */
  until?: string;
  place?: string;
}

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
/** Tanzania is three hours ahead of UTC all year. */
const toUtc = (date: string, time: string) => new Date(Date.parse(`${date}T${time}:00Z`) - 3 * HOUR);
const stamp = (when: Date) => when.toISOString().replace(/[-:]|\.\d+/g, '');
const day = (date: string) => date.replaceAll('-', '');
const escape = (text: string) => text.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');

/** Calendar files allow 75 bytes a line. Longer ones carry on after a space. */
function fold(line: string) {
  const encoder = new TextEncoder();
  let size = 0;
  return [...line].reduce((text, letter) => {
    size += encoder.encode(letter).length;
    if (size <= 74) return text + letter;
    size = encoder.encode(letter).length + 1;
    return `${text}\r\n ${letter}`;
  }, '');
}

/** An .ics file, which Apple, Google and Outlook calendars can all read. */
export function calendarFile(items: CalendarItem[], now = new Date()) {
  const events = items.flatMap(({ id, title, date, time, length = 60, until, place }) => {
    const start = time ? toUtc(date, time) : undefined;
    return [
      'BEGIN:VEVENT',
      `UID:${escape(id)}@tanzania-trip`,
      `DTSTAMP:${stamp(now)}`,
      ...(start
        ? [`DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + length * MINUTE))}`]
        : [`DTSTART;VALUE=DATE:${day(date)}`, `DTEND;VALUE=DATE:${day(until ?? addDays(date, 1))}`]),
      `SUMMARY:${escape(title)}`,
      ...(place ? [`LOCATION:${escape(place)}`] : []),
      'END:VEVENT',
    ];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tanzania Trip//EN', ...events, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}

/** A link that opens Google Calendar with one item filled in. */
export function googleCalendarLink({ title, date, time, length = 60, until, place = '' }: CalendarItem) {
  const start = time ? toUtc(date, time) : undefined;
  const dates = start ? `${stamp(start)}/${stamp(new Date(start.getTime() + length * MINUTE))}` : `${day(date)}/${day(until ?? addDays(date, 1))}`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates, location: place })}`;
}

/** One settled plan. */
export function itemFor({ id, date, time, length, kind, label, title }: Entry, stop?: Stop): CalendarItem {
  return { id, title: kind === 'activity' || label === title ? title : `${label}: ${title}`, date, time, length, place: stop && `${stop.name}, Tanzania` };
}

/** Everything settled for a day. */
export const itemsOn = (trip: Trip, date: string) =>
  entriesOn(trip, date).filter(({ phase }) => phase === 'settled').map((entry) => itemFor(entry, stopOn(trip, date)));

/** Every destination as an all-day item, then everything settled. */
export function wholeTrip(trip: Trip): CalendarItem[] {
  const route = routeOf(trip.stops).filter((stop) => stop.arrive);
  // Each stay ends as the next begins, so only the last one shows its leaving day.
  const stays = route.map((stop, index) => ({ id: stop.id, title: stop.name, date: stop.arrive, until: index === route.length - 1 || stop.leave === stop.arrive ? addDays(stop.leave, 1) : stop.leave }));
  return [...stays, ...groupDays(trip).flatMap(({ days }) => days).flatMap((date) => itemsOn(trip, date))];
}
