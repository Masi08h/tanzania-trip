import type { Trip } from '../data/types';
import { addDays } from './dates';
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

export const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

/** Places things an hour long side by side when they overlap. */
export function inLanes<T extends { time: string }>(events: T[]) {
  const placed: { event: T; start: number; lane: number; lanes: number }[] = [];
  let group: typeof placed = [];
  for (const event of [...events].sort((a, b) => a.time.localeCompare(b.time))) {
    const start = minutesOf(event.time);
    if (group.length && group.every((item) => item.start + 60 <= start)) group = [];
    let lane = 0;
    while (group.some((item) => item.lane === lane && item.start + 60 > start)) lane++;
    const item = { event, start, lane, lanes: 1 };
    group.push(item);
    placed.push(item);
    const lanes = Math.max(...group.map((other) => other.lane)) + 1;
    group.forEach((other) => { other.lanes = lanes; });
  }
  return placed;
}
