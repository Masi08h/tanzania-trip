import { useCallback, useSyncExternalStore } from 'react';

/** Whether the screen is at least this wide. In `em`, so larger text counts as a smaller screen. */
export function useMinWidth(em: number) {
  const query = `(min-width: ${em}em)`;
  const subscribe = useCallback((listener: () => void) => {
    const media = globalThis.matchMedia?.(query);
    media?.addEventListener('change', listener);
    return () => media?.removeEventListener('change', listener);
  }, [query]);
  return useSyncExternalStore(subscribe, () => globalThis.matchMedia?.(query).matches ?? true);
}
