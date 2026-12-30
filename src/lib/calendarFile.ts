import type { Stop, Trip } from '../data/types';
import { addDays } from './dates';
import { eventsOn, groupDays, routeOf, stopOn, type DayEvent } from './itinerary';

export interface CalendarItem {
  id: string;
  title: string;
  /** Tanzania dates and times. No time means all day. */
  date: string;
  time?: string;
  /** For all-day items: the day after the last one. */
  until?: string;
  place?: string;
}

const HOUR = 3_600_000;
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
  const events = items.flatMap(({ id, title, date, time, until, place }) => {
    const start = time ? toUtc(date, time) : undefined;
    return [
      'BEGIN:VEVENT',
      `UID:${escape(id)}@tanzania-trip`,
      `DTSTAMP:${stamp(now)}`,
      ...(start
        ? [`DTSTART:${stamp(start)}`, `DTEND:${stamp(new Date(start.getTime() + HOUR))}`]
        : [`DTSTART;VALUE=DATE:${day(date)}`, `DTEND;VALUE=DATE:${day(until ?? addDays(date, 1))}`]),
      `SUMMARY:${escape(title)}`,
      ...(place ? [`LOCATION:${escape(place)}`] : []),
      'END:VEVENT',
    ];
  });
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tanzania Trip//EN', ...events, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}

/** A link that opens Google Calendar with one item filled in. */
export function googleCalendarLink({ title, date, time, until, place = '' }: CalendarItem) {
  const start = time ? toUtc(date, time) : undefined;
  const dates = start ? `${stamp(start)}/${stamp(new Date(start.getTime() + HOUR))}` : `${day(date)}/${day(until ?? addDays(date, 1))}`;
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: title, dates, location: place })}`;
}

/** One plan or picked meal. */
export function itemFor(event: DayEvent, date: string, stop?: Stop): CalendarItem {
  const title = event.label ? `${event.label}: ${event.title}` : event.title;
  return { id: event.id, title, date, time: event.time, place: stop && `${stop.name}, Tanzania` };
}

/** Everything picked for a day. */
export const itemsOn = (trip: Trip, date: string) =>
  eventsOn(trip, date).filter((event) => event.kind === 'plan' || event.meal).map((event) => itemFor(event, date, stopOn(trip, date)));

/** Every destination as an all-day item, then everything picked. */
export function wholeTrip(trip: Trip): CalendarItem[] {
  const route = routeOf(trip.stops).filter((stop) => stop.arrive);
  // Each stay ends as the next begins, so only the last one shows its leaving day.
  const stays = route.map((stop, index) => ({ id: stop.id, title: stop.name, date: stop.arrive, until: index === route.length - 1 || stop.leave === stop.arrive ? addDays(stop.leave, 1) : stop.leave }));
  return [...stays, ...groupDays(trip).flatMap(({ days }) => days).flatMap((date) => itemsOn(trip, date))];
}
