/** Line icons on a 24px grid. */
const paths = {
  days: 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',
  todo: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2',
  map: 'M12 21c5-5 7-8 7-11a7 7 0 1 0-14 0c0 3 2 6 7 11zM12 7.5a2.5 2.5 0 1 0 0 5a2.5 2.5 0 1 0 0-5',
  family: 'M9 5a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7M2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 5.3a3.5 3.5 0 0 1 0 6.4M18 14.4c2.2.9 3.5 2.8 3.5 5.6',
  love: 'M12 20c-6-4.5-9-7.5-9-11.2a4.8 4.8 0 0 1 9-2.3a4.8 4.8 0 0 1 9 2.3c0 3.7-3 6.7-9 11.2z',
  ok: 'M5 12.5l4.5 4.5L19 7.5',
  skip: 'M6 6l12 12M18 6L6 18',
  now: 'M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18M12 7.5V12l3 2',
  warn: 'M12 4L2.5 20h19zM12 10v4M12 16.8v.2',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  food: 'M7 3v7a2 2 0 0 1-4 0V3M5 12v9M17 21v-7M17 14c-3 0-4-2-4-5s2-6 4-6v11',
  mountain: 'M2 19l7-12 4 7 2-3 7 8z',
  down: 'M6 9l6 6 6-6',
  add: 'M12 5v14M5 12h14',
  swap: 'M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4',
  out: 'M8 16L18 6M10 6h8v8',
};
export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
