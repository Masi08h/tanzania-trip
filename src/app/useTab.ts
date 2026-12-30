import { useSyncExternalStore } from 'react';
import { localNow } from '../lib/dates';
import { useNow } from '../lib/useNow';
import { useTrip } from '../state/TripContext';
import { tabs } from './tabs';

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/** The tabs to show today, and the open one. That comes from the address (#plan), so links and the back button work. */
export function useTab() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const trip = useTrip();
  const today = localNow(new Date(useNow())).date;
  const shown = tabs.filter((tab) => tab.isShown?.(trip, today) ?? true);
  return { shown, tab: shown.find((tab) => hash === `#${tab.id}`) ?? shown[0] };
}
