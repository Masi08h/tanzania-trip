import type { Trip } from '../data/types';
import { addDays, minutesOf } from './dates';
import { groupDays } from './itinerary';

/** 0 for Monday to 6 for Sunday. */
const weekday = (date: string) => (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;

/** Whole weeks, Monday first, covering every day with something on it. */
export function tripWeeks(trip: Trip): string[][] {
  const days = groupDays(trip).flatMap((group) => group.days);
  if (!days.length) return [];
  const weeks: string[][] = [];
  for (let monday = addDays(days[0], -weekday(days[0])); monday <= days.at(-1)!; monday = addDays(monday, 7)) {
    weeks.push(Array.from({ length: 7 }, (_, index) => addDays(monday, index)));
  }
  return weeks;
}

/** Places things side by side when they overlap. */
export function inLanes<T extends { time: string; length: number }>(events: T[]) {
  const placed: { event: T; start: number; end: number; lane: number; lanes: number }[] = [];
  let group: typeof placed = [];
  for (const event of [...events].sort((a, b) => a.time.localeCompare(b.time))) {
    const start = minutesOf(event.time);
    if (group.every((item) => item.end <= start)) group = [];
    let lane = 0;
    while (group.some((item) => item.lane === lane && item.end > start)) lane++;
    const item = { event, start, end: start + event.length, lane, lanes: 1 };
    group.push(item);
    placed.push(item);
    const lanes = Math.max(...group.map((other) => other.lane)) + 1;
    group.forEach((other) => { other.lanes = lanes; });
  }
  return placed;
}

/** The hours to show, from the first to the one it ends on. Anything outside the usual ones stretches them. */
export function hoursFor(events: { time: string; length: number }[], usual: { from: number; to: number }) {
  return {
    from: Math.min(usual.from, ...events.map(({ time }) => Math.floor(minutesOf(time) / 60))),
    to: Math.min(24, Math.max(usual.to, ...events.map(({ time, length }) => Math.ceil((minutesOf(time) + length) / 60)))),
  };
}

/** The first day to show so that as many days as asked for fit inside the trip. */
export function windowStart(start: string, length: number, dates: { start: string; end: string } | null) {
  if (!dates) return start;
  const latest = addDays(dates.end, 1 - length);
  return start > latest ? [latest, dates.start].sort().at(-1)! : start;
}
