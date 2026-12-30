import { useSyncExternalStore } from 'react';

const KEY = 'tanzania-trip/gluten-free';
const listeners = new Set<() => void>();
let on = (() => {
  try { return localStorage.getItem(KEY) === 'yes'; } catch { return false; }
})();

function set(value: boolean) {
  on = value;
  try { localStorage.setItem(KEY, value ? 'yes' : 'no'); } catch { /* it lasts until the app closes */ }
  listeners.forEach((listener) => listener());
}
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Whether this device only shows places with gluten-free food. Every food list shares it. */
export const useGlutenFilter = () => [useSyncExternalStore(subscribe, () => on), set] as const;

export function GlutenFilter() {
  const [value, setValue] = useGlutenFilter();
  return (
    <label className="tick-row filter">
      <input type="checkbox" checked={value} onChange={(event) => setValue(event.target.checked)} />
      <span>Gluten-free only</span>
    </label>
  );
}
