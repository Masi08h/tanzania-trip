import { positionOf } from '../data/places';
import type { Stop, Trip } from '../data/types';
import { minutesOf } from './dates';
import { stopOn } from './itinerary';
import { entriesOn, hasPlan, type Entry } from './slots';
import { spotOf } from './suggestions';

/** Where our own calendar says we are, so there's an answer without signal and without anyone sharing. */
export interface Expected {
  at: [lat: number, lng: number];
  stop: Stop;
  /** What we're doing there, if something is on right now. */
  plan?: Entry;
}

/** The plan that's on now, or else the destination for the day. Nothing outside the trip. */
export function whereWeShouldBe(trip: Trip, now: { date: string; time: string }): Expected | undefined {
  const stop = stopOn(trip, now.date);
  if (!stop) return undefined;
  const time = minutesOf(now.time);
  const plan = entriesOn(trip, now.date).filter(hasPlan).findLast((entry) => entry.time && minutesOf(entry.time) <= time && time < minutesOf(entry.time) + entry.length);
  const spot = plan?.idea && !plan.idea.atStay ? spotOf(plan.idea)?.at : undefined;
  const at = spot ?? positionOf(stop);
  return at && { at, stop, plan };
}
