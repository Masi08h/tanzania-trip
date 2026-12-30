import type { Stop, Trip } from '../../data/types';
import { putIdeaOnMap } from '../../lib/locate';
import type { Change } from '../../state/tripStore';
import { useToast } from '../../state/ToastContext';
import { useTripStore } from '../../state/TripContext';

/** With nobody else to vote, a suggestion goes straight on the calendar. */
export const isAlone = ({ people }: Trip) => people.length < 2;

/** Puts suggestions on the calendar, with one Undo, and finds any new places on the map. `message` is for when others get to vote, and `alone` for when nobody else does. */
export function useSuggest() {
  const store = useTripStore();
  const toast = useToast();
  return (changes: Change[], message: string, stop?: Stop, alone = 'Added to the calendar') => {
    const known = new Set(store.get().ideas.map(({ id }) => id));
    toast(isAlone(store.get()) ? alone : message, store.change(changes));
    for (const idea of store.get().ideas) if (!known.has(idea.id) && !idea.atStay) void putIdeaOnMap(store, idea, stop);
  };
}
