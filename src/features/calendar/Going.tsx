import { whoComes } from '../../lib/coming';
import { useTrip } from '../../state/TripContext';
import { Faces } from '../people/Faces';

export const namesOf = (people: { name: string }[]) => {
  const names = people.map(({ name }) => name);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] ?? '';
};

/** Who's going to something on the calendar, as small initials. */
export function Going({ slotId }: { slotId: string }) {
  const { coming, away } = whoComes(useTrip(), slotId);
  if (!coming.length) return away.length ? <span className="sub">Nobody</span> : null;
  return <Faces people={coming} label={`Going: ${namesOf(coming)}`} />;
}
