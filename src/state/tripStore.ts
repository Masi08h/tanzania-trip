import { emptyTrip, isSampleItem, sampleTrip } from '../data/sampleTrip';
import type { Collection, ItemOf, Trip } from '../data/types';
import type { TripStorage } from './tripStorage';

/** Reverses one change. */
export type Undo = () => void;

/** Holds the trip, saves every change and tells the pages about it. */
export function createTripStore(storage: TripStorage) {
  // Spreading over the empty trip fills in lists that an older saved trip didn't have.
  const saved = storage.load();
  let trip: Trip = saved ? { ...emptyTrip, ...saved } : sampleTrip;
  const listeners = new Set<() => void>();

  function set(next: Trip) {
    trip = next;
    storage.save(trip);
    listeners.forEach((listener) => listener());
  }

  function remove<C extends Collection>(collection: C, id: string): Undo {
    const list = trip[collection] as ItemOf<C>[];
    const index = list.findIndex((item) => item.id === id);
    if (index < 0) return () => {};
    const item = list[index];
    set({ ...trip, [collection]: list.filter((other) => other.id !== id) });
    return () => {
      const now = trip[collection] as ItemOf<C>[];
      set({ ...trip, [collection]: [...now.slice(0, index), item, ...now.slice(index)] });
    };
  }

  /** Adds the item, or replaces the one with the same id. */
  function put<C extends Collection>(collection: C, item: ItemOf<C>): Undo {
    const list = trip[collection] as ItemOf<C>[];
    const before = list.find((other) => other.id === item.id);
    set({ ...trip, [collection]: before ? list.map((other) => (other === before ? item : other)) : [...list, item] });
    return () => (before ? put(collection, before) : remove(collection, item.id));
  }

  /** Removes the sample items nobody has changed, and keeps everything else. */
  function removeSample(): Undo {
    const before = trip;
    const kept = Object.entries(trip).map(([collection, list]) => [collection, list.filter((item: { id: string }) => !isSampleItem(before, item))]);
    set(Object.fromEntries(kept) as Trip);
    return () => set(before);
  }

  return {
    get: () => trip,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    put,
    remove,
    removeSample,
  };
}

export type TripStore = ReturnType<typeof createTripStore>;
