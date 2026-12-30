import { localNow } from '../../lib/dates';
import { votesWaiting } from '../../lib/slots';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Every vote waiting for this person, soonest first. */
export function useVotesWaiting() {
  const { me } = useMe();
  return votesWaiting(useTrip(), localNow(new Date(useNow())).date, me?.id);
}
