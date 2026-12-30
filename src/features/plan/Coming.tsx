import { absenceId, whoComes } from '../../lib/coming';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Who's going to a plan or meal, and a button to opt out. Everyone is going until they say so. */
export function Coming({ eventId }: { eventId: string }) {
  const trip = useTrip();
  const store = useTripStore();
  const { me, asMe } = useMe();
  const { coming, away } = whoComes(trip, eventId);
  const isAway = away.some((person) => person.id === me?.id);
  const names = (people: typeof away) => people.map((person) => person.name).join(', ');

  const toggle = () => asMe(({ id: personId }) => {
    const id = absenceId(eventId, personId);
    if (isAway) store.remove('absences', id);
    else store.put('absences', { id, eventId, personId });
  });

  return (
    <div className="section">
      <span className="sub">{away.length ? `Going: ${names(coming) || 'nobody'}. Not coming: ${names(away)}.` : 'Everyone is going'}</span>
      <button type="button" className="btn" onClick={toggle}>{isAway ? "I'm coming" : 'Not coming'}</button>
    </div>
  );
}
