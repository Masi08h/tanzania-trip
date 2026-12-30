import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Person } from '../../data/types';
import { useTrip } from '../../state/TripContext';
import { WhoDialog } from './WhoDialog';

const KEY = 'tanzania-trip/me';

interface MeValue {
  me?: Person;
  /** Runs the action as this person. Asks who they are first if we don't know yet. */
  asMe: (action: (me: Person) => void) => void;
  switchPerson: () => void;
}
const MeContext = createContext<MeValue>({ asMe: () => {}, switchPerson: () => {} });
export const useMe = () => useContext(MeContext);

/** Remembers who is using this device. Signing in will replace this once the trip is shared. */
export function MeProvider({ children }: { children: ReactNode }) {
  const { people } = useTrip();
  const [id, setId] = useState(() => {
    try { return localStorage.getItem(KEY) ?? ''; } catch { return ''; }
  });
  const [asking, setAsking] = useState<{ then?: (me: Person) => void } | null>(null);
  const me = people.find((person) => person.id === id);

  function choose(person: Person) {
    setId(person.id);
    try { localStorage.setItem(KEY, person.id); } catch { /* we'll ask again next time */ }
    setAsking(null);
    asking?.then?.(person);
  }

  return (
    <MeContext value={{ me, asMe: (action) => (me ? action(me) : setAsking({ then: action })), switchPerson: () => setAsking({}) }}>
      {children}
      {asking && <WhoDialog people={people} onChoose={choose} onClose={() => setAsking(null)} />}
    </MeContext>
  );
}
