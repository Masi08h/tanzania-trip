import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from 'react';

/** Scrolled this many hours from where it opens, there's something to go back to. */
const FAR = 2;
const HOURS = 24;

/** Opens the hours at a sensible time, and says once someone has scrolled well away from it. */
export function useHomeScroll(scroller: RefObject<HTMLElement | null>, homeHour: number) {
  const [isAway, setIsAway] = useState(false);
  const home = useRef(homeHour);
  useLayoutEffect(() => { home.current = homeHour; });

  /** In pixels. Null while the hours aren't showing, as in the month. */
  const target = useCallback(() => {
    const box = scroller.current;
    const hours = box?.querySelector<HTMLElement>('.grid-columns');
    if (!box || !hours) return null;
    const row = hours.offsetHeight / HOURS;
    return { box, row, top: Math.min(Math.max(0, home.current) * row, box.scrollHeight - box.clientHeight) };
  }, [scroller]);

  const goHome = useCallback(() => {
    const to = target();
    if (to) to.box.scrollTop = to.top;
    setIsAway(false);
  }, [target]);
  const onScroll = useCallback(() => {
    const to = target();
    setIsAway(to !== null && Math.abs(to.box.scrollTop - to.top) > FAR * to.row);
  }, [target]);

  return { isAway, goHome, onScroll };
}
