import { emptyTrip } from '../data/sampleTrip';
import type { Trip } from '../data/types';

/** Keeps a copy of the trip on this device. When the trip is shared, it's what shows without signal. */
export interface TripStorage {
  load(): Trip | null;
  save(trip: Trip): void;
}

/** Brings a trip saved by an older version up to date. */
function upgrade(saved: Partial<Trip> | null): Trip | null {
  if (!saved) return null;
  // Drops lists the app no longer has, and adds the ones it didn't have yet.
  const lists = Object.keys(emptyTrip).map((key) => [key, saved[key as keyof Trip] ?? []]);
  const trip = Object.fromEntries(lists) as Trip;
  // Ideas used to be a line of text without a stop. Put those under the first stop.
  const ideas = trip.ideas.map((idea) =>
    'text' in idea
      ? { id: idea.id, stopId: trip.stops[0]?.id ?? '', kind: 'todo' as const, name: String(idea.text), note: '', price: '', link: '', addedBy: '' }
      : idea,
  );
  return { ...trip, ideas };
}

export const createDeviceStorage = (key: string): TripStorage => ({
  load() {
    try {
      return upgrade(JSON.parse(localStorage.getItem(key) ?? 'null'));
    } catch {
      return null;
    }
  },
  save(trip) {
    try {
      localStorage.setItem(key, JSON.stringify(trip));
    } catch {
      console.warn('This browser would not save the trip.');
    }
  },
});

/** Used when the app isn't connected to a shared database, as in the preview. */
export const deviceStorage = createDeviceStorage('tanzania-trip/v1');
