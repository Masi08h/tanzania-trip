import { toVoteOn } from '../../lib/ideas';
import { routeOf } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';

/** Everything this person hasn't voted on yet, starting with the place they're looking at. */
export function useUnvoted() {
  const trip = useTrip();
  const { me } = useMe();
  const { stop } = useHere();
  const route = routeOf(trip.stops);
  return toVoteOn(trip, stop ? [stop, ...route.filter((item) => item.id !== stop.id)] : route, me?.id);
}
