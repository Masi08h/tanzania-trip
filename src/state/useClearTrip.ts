import { useToast } from './ToastContext';
import { useTripStore } from './TripContext';

/** Empties the whole trip, with Undo. */
export function useClearTrip() {
  const store = useTripStore();
  const toast = useToast();
  return () => toast('Trip cleared', store.clear());
}
