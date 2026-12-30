import { useSyncExternalStore } from 'react';
import { pages } from './pages';

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener);
  return () => window.removeEventListener('hashchange', listener);
}

/** The open page. It comes from the address (#calendar/2027-06-04), so links and the back button work. */
export function usePage() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  const [id, param = ''] = hash.slice(1).split('/');
  return { page: pages.find((page) => page.id === id) ?? pages[0], param };
}
