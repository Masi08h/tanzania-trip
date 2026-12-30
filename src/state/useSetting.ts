import { useState } from 'react';

/** An on/off choice remembered on this device only. */
export function useSetting(name: string) {
  const key = `tanzania-trip/${name}`;
  const [on, setOn] = useState(() => {
    try { return localStorage.getItem(key) === 'on'; } catch { return false; }
  });
  function change(next: boolean) {
    setOn(next);
    try { localStorage.setItem(key, next ? 'on' : 'off'); } catch { /* still applies until the app closes */ }
  }
  return [on, change] as const;
}
