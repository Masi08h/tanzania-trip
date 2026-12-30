import { useSyncExternalStore, type ReactNode } from 'react';
import type { Idea } from '../../data/types';
import { glutenFree } from '../../lib/gluten';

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

/** Whether this device only shows places with a confirmed kitchen. Every food list shares it. */
const useGlutenFilter = () => [useSyncExternalStore(subscribe, () => on), set] as const;

function GlutenFilter() {
  const [value, setValue] = useGlutenFilter();
  return (
    <label className="tick-row filter">
      <input type="checkbox" checked={value} onChange={(event) => setValue(event.target.checked)} />
      <span>Gluten-free only</span>
    </label>
  );
}

interface FilteredFoodProps<T> {
  places: T[];
  /** Draws a list of places. */
  children: (places: T[]) => ReactNode;
}

/** A food list with the filter above it. When it's on, places that still need asking about sit in their own group. */
export function FilteredFood<T extends Pick<Idea, 'gluten'>>({ places, children }: FilteredFoodProps<T>) {
  const [isOn] = useGlutenFilter();
  if (!places.length) return null;
  const { confirmed, askFirst } = glutenFree(places);
  return (
    <>
      <GlutenFilter />
      {!isOn ? children(places) : (
        <>
          {confirmed.length ? children(confirmed) : <p className="sub">No kitchens confirmed yet. Open a place to record what they tell you.</p>}
          {askFirst.length > 0 && (
            <section className="ask-first">
              <h4>Ask first</h4>
              <p className="sub">These have gluten-free food, but nobody has asked about the fryer.</p>
              {children(askFirst)}
            </section>
          )}
        </>
      )}
    </>
  );
}
