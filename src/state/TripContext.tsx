import { createContext, useContext, useSyncExternalStore, type ReactNode } from 'react';
import type { TripStore } from './tripStore';

const TripContext = createContext<TripStore | null>(null);

export function TripProvider({ store, children }: { store: TripStore; children: ReactNode }) {
  return <TripContext value={store}>{children}</TripContext>;
}

export function useTripStore() {
  const store = useContext(TripContext);
  if (!store) throw new Error('useTripStore needs a TripProvider above it');
  return store;
}

export function useTrip() {
  const store = useTripStore();
  return useSyncExternalStore(store.subscribe, store.get);
}
