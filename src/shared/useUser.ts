import type { SupabaseClient } from '@supabase/supabase-js';
import { useEffect, useState } from 'react';

export const AUTH_KEY = 'tanzania-trip/auth';
const USER_KEY = 'tanzania-trip/user';

/**
 * The signed-in person's id. It's remembered on the device, because without signal
 * an old sign-in can't be renewed, and the saved trip should still open.
 */
export function useUser(client: SupabaseClient) {
  const [userId, setUserId] = useState(() => localStorage.getItem(USER_KEY));

  useEffect(() => {
    const { data } = client.auth.onAuthStateChange((event, session) => {
      if (session) {
        localStorage.setItem(USER_KEY, session.user.id);
        setUserId(session.user.id);
      } else if (event === 'SIGNED_OUT' || !localStorage.getItem(AUTH_KEY)) {
        localStorage.removeItem(USER_KEY);
        setUserId(null);
      }
    });
    return () => data.subscription.unsubscribe();
  }, [client]);

  return userId;
}
