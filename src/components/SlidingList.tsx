import { useLayoutEffect, useRef, type ReactNode } from 'react';

/** A list whose rows slide to their new place when the order changes. */
export function SlidingList<Item extends { id: string }>({ items, children }: { items: Item[]; children: (item: Item) => ReactNode }) {
  const rows = useRef(new Map<string, HTMLLIElement>());
  const tops = useRef(new Map<string, number>());
  const order = items.map((item) => item.id).join();

  useLayoutEffect(() => {
    const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    rows.current.forEach((row, id) => {
      const before = tops.current.get(id);
      const moved = before === undefined ? 0 : before - row.offsetTop;
      if (moved && !still) row.animate([{ transform: `translateY(${moved}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      tops.current.set(id, row.offsetTop);
    });
  }, [order]);

  return (
    <ol className="rows">
      {items.map((item) => (
        <li key={item.id} ref={(row) => { if (row) rows.current.set(item.id, row); return () => void rows.current.delete(item.id); }}>
          {children(item)}
        </li>
      ))}
    </ol>
  );
}
