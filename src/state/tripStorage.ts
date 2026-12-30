import type { Trip } from '../data/types';

/**
 * Where the trip is kept. For now that's this device only.
 * To share it with the family, write another TripStorage that talks to a shared
 * database, and let the store receive changes made on other phones.
 */
export interface TripStorage {
  load(): Trip | null;
  save(trip: Trip): void;
}

const KEY = 'tanzania-trip/v1';

export const deviceStorage: TripStorage = {
  load() {
    try {
      return JSON.parse(localStorage.getItem(KEY) ?? 'null');
    } catch {
      return null;
    }
  },
  save(trip) {
    try {
      localStorage.setItem(KEY, JSON.stringify(trip));
    } catch {
      console.warn('This browser would not save the trip.');
    }
  },
};
