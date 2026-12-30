import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { App } from '../app/App';
import { emptyTrip } from '../data/sampleTrip';
import { AccountContext } from '../state/AccountContext';
import { TripProvider } from '../state/TripContext';
import { createDeviceStorage } from '../state/tripStorage';
import { createTripStore, type Change } from '../state/tripStore';
import { SignIn } from './SignIn';
import { createSupabaseRemote } from './supabaseRemote';
import { createSync, type OutboxStorage } from './sync';
import { AUTH_KEY, useUser } from './useUser';

const TRIP_KEY = 'tanzania-trip/shared/v1';
const OUTBOX_KEY = 'tanzania-trip/outbox/v1';

const outboxStorage: OutboxStorage = {
  load: () => JSON.parse(localStorage.getItem(OUTBOX_KEY) ?? '[]') as Change[],
  save: (changes) => localStorage.setItem(OUTBOX_KEY, JSON.stringify(changes)),
};

/** The app connected to the family's database: sign in first, then everyone sees the same trip. */
export function SharedApp({ url, databaseKey }: { url: string; databaseKey: string }) {
  const [client] = useState(() => createClient(url, databaseKey, { auth: { storageKey: AUTH_KEY, detectSessionInUrl: false } }));
  const userId = useUser(client);
  return userId ? <FamilyTrip key={userId} client={client} userId={userId} /> : <SignIn client={client} />;
}

function FamilyTrip({ client, userId }: { client: SupabaseClient; userId: string }) {
  const [{ sync, store }] = useState(() => {
    const newSync = createSync(createSupabaseRemote(client), outboxStorage);
    return { sync: newSync, store: createTripStore({ storage: createDeviceStorage(TRIP_KEY), start: emptyTrip, onChange: newSync.queue }) };
  });
  useEffect(() => sync.start(store), [sync, store]);
  const { status, loaded } = useSyncExternalStore(sync.subscribe, sync.getState);

  const account = useMemo(() => ({
    id: userId,
    status,
    loaded,
    async signOut() {
      await client.auth.signOut({ scope: 'local' });
      localStorage.removeItem(TRIP_KEY);
      localStorage.removeItem(OUTBOX_KEY);
    },
  }), [client, userId, status, loaded]);

  return (
    <AccountContext value={account}>
      <TripProvider store={store}><App /></TripProvider>
    </AccountContext>
  );
}
