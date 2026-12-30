/** Helpers for 'YYYY-MM-DD' dates. They work in UTC so a day never shifts with the time zone. */
const DAY = 24 * 60 * 60 * 1000;
const toUtc = (date: string) => Date.parse(`${date}T00:00:00Z`);
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { ...options, timeZone: 'UTC' }).format(toUtc(date));

/** Today's date and time on this device. */
export function localNow(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`,
    time: `${pad(now.getHours())}:${pad(now.getMinutes())}`,
  };
}

export const addDays = (date: string, days: number) => new Date(toUtc(date) + days * DAY).toISOString().slice(0, 10);
export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY);

export const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));
/** The other way round: 870 is '14:30'. Midnight at the end of a day is '24:00'. */
export const timeOf = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;

/** Whether this phone or computer writes 3:00 PM rather than 15:00. Its own time boxes do the same. */
const isTwelveHour = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hour12 === true;
/** A time as this device writes it: '15:00' or '3:00 PM'. Times are always stored as '15:00'. */
export function clock(time: string, twelveHour = isTwelveHour) {
  if (!twelveHour || !time) return time;
  const hour = Number(time.slice(0, 2)) % 24;
  return `${hour % 12 || 12}${time.slice(2)} ${hour < 12 ? 'AM' : 'PM'}`;
}
/** Just the hour, for the side of the calendar: '15:00' or '3 PM'. */
export const clockHour = (hour: number, twelveHour = isTwelveHour) => clock(timeOf(hour * 60), twelveHour).replace(twelveHour ? ':00' : '', '');

/** '3 June' */
export const shortDate = (date: string) => format(date, { day: 'numeric', month: 'long' });
/** 'Friday 4 June' */
export const longDate = (date: string) => format(date, { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '');

/** 'Fri 4 June' */
export const mediumDate = (date: string) => format(date, { weekday: 'short', day: 'numeric', month: 'long' }).replace(',', '');

/** 'Fri' */
export const weekdayName = (date: string) => format(date, { weekday: 'short' });

/** '28 to 30 May', or '30 May to 3 June' */
export function dateRange(from: string, to: string) {
  const sameMonth = from.slice(0, 7) === to.slice(0, 7);
  return `${sameMonth ? Number(from.slice(8)) : shortDate(from)} to ${shortDate(to)}`;
}

/** 'Today', 'Tomorrow' or 'Fri 4 June' */
export const dayName = (date: string, today: string) => (date === today ? 'Today' : date === addDays(today, 1) ? 'Tomorrow' : mediumDate(date));

/** The same, for the middle of a sentence: 'today', 'tomorrow' or 'Fri 4 June' */
export const onDay = (date: string, today: string) => dayName(date, today).replace(/^To/, 'to');

/** True for a real 'YYYY-MM-DD' date. */
export const isDate = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(toUtc(text));

export const count = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
