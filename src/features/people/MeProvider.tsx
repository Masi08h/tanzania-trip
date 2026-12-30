import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Person } from '../../data/types';
import { useAccount, type Account } from '../../state/AccountContext';
import { useTrip } from '../../state/TripContext';
import { NameDialog } from './NameDialog';
import { WhoDialog } from './WhoDialog';

const KEY = 'tanzania-trip/me';

interface MeValue {
  me?: Person;
  /** Runs the action as this person. Asks who they are first if we don't know yet. */
  asMe: (action: (me: Person) => void) => void;
  /** Opens the dialog for changing who you are, or your name when signed in. */
  editMe: () => void;
}
const MeContext = createContext<MeValue>({ asMe: () => {}, editMe: () => {} });
export const useMe = () => useContext(MeContext);

/** Signed in, you're yourself. Otherwise the app asks who is using this device. */
export function MeProvider({ children }: { children: ReactNode }) {
  const account = useAccount();
  return account ? <SignedInMe account={account}>{children}</SignedInMe> : <DeviceMe>{children}</DeviceMe>;
}

function SignedInMe({ account, children }: { account: Account; children: ReactNode }) {
  const me = useTrip().people.find((person) => person.id === account.id);
  const [asking, setAsking] = useState<{ then?: (me: Person) => void } | null>(null);
  // Someone new is asked for their name as soon as the family's trip has loaded.
  const isNew = account.loaded && !me;
  useEffect(() => { if (isNew) setAsking({}); }, [isNew]);

  return (
    <MeContext value={{ me, asMe: (action) => (me ? action(me) : setAsking({ then: action })), editMe: () => setAsking({}) }}>
      {children}
      {asking && <NameDialog account={account} me={me} onSaved={(person) => asking.then?.(person)} onClose={() => setAsking(null)} />}
    </MeContext>
  );
}

function DeviceMe({ children }: { children: ReactNode }) {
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
    <MeContext value={{ me, asMe: (action) => (me ? action(me) : setAsking({ then: action })), editMe: () => setAsking({}) }}>
      {children}
      {asking && <WhoDialog people={people} onChoose={choose} onClose={() => setAsking(null)} />}
    </MeContext>
  );
}
