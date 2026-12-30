import type { CSSProperties } from 'react';
import type { Person } from '../../data/types';
import { colourOf, initial } from '../../lib/family';
import { useTrip } from '../../state/TripContext';

const MOST = 5;

/** Small overlapping initials. `label` says in words what they mean. */
export function Faces({ people, label }: { people: Person[]; label: string }) {
  const everyone = useTrip().people;
  if (!people.length) return null;
  const shown = people.length > MOST ? people.slice(0, MOST - 1) : people;
  return (
    <span className="faces" role="img" aria-label={label}>
      {shown.map(({ id, name }) => <span key={id} className="face" style={{ '--colour': colourOf(everyone, id) } as CSSProperties}>{initial(name)}</span>)}
      {people.length > shown.length && <span className="face more-faces">+{people.length - shown.length}</span>}
    </span>
  );
}
