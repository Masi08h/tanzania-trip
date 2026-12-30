import { useMemo } from 'react';
import { localNow } from '../../lib/dates';
import { guide } from '../../lib/guide';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';

/** What the guide suggests from now on, a day at a time. */
export function useGuide() {
  const trip = useTrip();
  const { date, time } = localNow(new Date(useNow()));
  return useMemo(() => guide(trip, { date, time }), [trip, date, time]);
}
