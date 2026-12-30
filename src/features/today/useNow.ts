import { useEffect, useState } from 'react';
import { localNow } from '../../lib/dates';

/** The date and time on this device, refreshed while the page is open. */
export function useNow() {
  const [now, setNow] = useState(localNow);
  useEffect(() => {
    const timer = setInterval(() => setNow(localNow()), 30_000);
    return () => clearInterval(timer);
  }, []);
  return now;
}
