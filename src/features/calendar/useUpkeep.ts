import { useEffect } from 'react';
import { localNow } from '../../lib/dates';
import { upkeep } from '../../lib/slots';
import { useNow } from '../../lib/useNow';
import { useAccount } from '../../state/AccountContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Settles votes as they finish. A phone that isn't up to date waits, so it can't settle something on old answers. */
export function useUpkeep() {
  const store = useTripStore();
  const trip = useTrip();
  const account = useAccount();
  const { me } = useMe();
  const today = localNow(new Date(useNow())).date;
  const isUpToDate = !account || (account.loaded && account.status === 'ok');
  const id = me?.id;

  useEffect(() => {
    if (!isUpToDate) return;
    const changes = upkeep(store.get(), today, id);
    if (changes.length) store.change(changes);
  }, [trip, store, isUpToDate, today, id]);
}
