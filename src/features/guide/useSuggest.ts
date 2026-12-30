import type { Stop } from '../../data/types';
import { putIdeaOnMap } from '../../lib/locate';
import type { Change } from '../../state/tripStore';
import { useToast } from '../../state/ToastContext';
import { useTripStore } from '../../state/TripContext';

/** Puts suggestions on the calendar, with one Undo, and finds any new places on the map. */
export function useSuggest() {
  const store = useTripStore();
  const toast = useToast();
  return (changes: Change[], message: string, stop?: Stop) => {
    const known = new Set(store.get().ideas.map(({ id }) => id));
    toast(message, store.change(changes));
    for (const idea of store.get().ideas) if (!known.has(idea.id) && !idea.atStay) void putIdeaOnMap(store, idea, stop);
  };
}
