import { isSampleItem, sampleTrip } from '../data/sampleTrip';
import type { Collection, ItemOf, Trip } from '../data/types';
import type { TripStorage } from './tripStorage';

/** Reverses one change. */
export type Undo = () => void;

/** One item added, replaced or, when `item` is null, removed. */
export interface Change {
  collection: Collection;
  id: string;
  item: ItemOf<Collection> | null;
  /** Where in the list to put it back. Otherwise new items go last. */
  at?: number;
}

export function applyChanges(trip: Trip, changes: Change[]): Trip {
  const next = { ...trip } as Record<Collection, ItemOf<Collection>[]>;
  for (const { collection, id, item, at } of changes) {
    if (!next[collection]) continue; // From a newer or older version of the app.
    const list = [...next[collection]];
    const index = list.findIndex((other) => other.id === id);
    if (index >= 0) list.splice(index, 1, ...(item ? [item] : []));
    else if (item) list.splice(at ?? list.length, 0, item);
    next[collection] = list;
  }
  return next as Trip;
}

interface StoreOptions {
  storage: TripStorage;
  /** Shown when nothing is saved yet. */
  start?: Trip;
  /** Told about changes made on this device, but not ones received from others. */
  onChange?: (changes: Change[]) => void;
}

/** Holds the trip, saves every change and tells the pages about it. */
export function createTripStore({ storage, start = sampleTrip, onChange }: StoreOptions) {
  let trip = storage.load() ?? start;
  const listeners = new Set<() => void>();

  function set(next: Trip) {
    trip = next;
    storage.save(trip);
    listeners.forEach((listener) => listener());
  }

  /** Makes the changes here and returns the changes that would reverse them. */
  function make(changes: Change[]): Undo {
    const reverse = changes.map(({ collection, id }): Change => {
      const at = trip[collection].findIndex((other) => other.id === id);
      return { collection, id, item: trip[collection][at] ?? null, at: at < 0 ? undefined : at };
    });
    set(applyChanges(trip, changes));
    onChange?.(changes);
    return () => void make(reverse);
  }

  return {
    get: () => trip,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Adds the item, or replaces the one with the same id. */
    put: <C extends Collection>(collection: C, item: ItemOf<C>) => make([{ collection, id: item.id, item }]),
    /** Makes several changes at once, with one Undo for all of them. */
    change: make,
    remove: (collection: Collection, id: string) => make([{ collection, id, item: null }]),
    /** Removes the sample items nobody has changed, and keeps everything else. */
    removeSample() {
      const lists = Object.entries(trip) as [Collection, ItemOf<Collection>[]][];
      return make(lists.flatMap(([collection, list]) => list.filter((item) => isSampleItem(trip, item)).map(({ id }) => ({ collection, id, item: null }))));
    },
    /** Takes in changes made on another device. */
    receive: (changes: Change[]) => set(applyChanges(trip, changes)),
    replace: set,
  };
}

export type TripStore = ReturnType<typeof createTripStore>;
