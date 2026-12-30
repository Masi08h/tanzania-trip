import { whoComes } from '../../lib/coming';
import type { DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { Faces } from '../people/Faces';

export const namesOf = (people: { name: string }[]) => {
  const names = people.map(({ name }) => name);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names[0] ?? '';
};

/** Who's going to a plan or meal, as small initials. */
export function Going({ event }: { event: DayEvent }) {
  const { coming, away } = whoComes(useTrip(), event.id);
  if (!coming.length) return away.length ? <span className="sub">Nobody</span> : null;
  return <Faces people={coming} label={`Going: ${namesOf(coming)}`} />;
}
