import { useSyncExternalStore } from 'react';
import { tabs } from './tabs';

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/** The open tab comes from the address (#bookings), so links and the back button work. */
export function useTab() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return tabs.find((tab) => hash === `#${tab.id}`) ?? tabs[0];
}
