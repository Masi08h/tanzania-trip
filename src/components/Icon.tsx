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
  thumbsDown: 'M7 4v10H3.5V4zM7 13l4 7.5c1.7 0 2.6-1 2.6-2.6V14.500h5a1.9 1.9 0 0 0 1.9-2.200l-1.1-6.500A2 2 0 0 0 17.4 4H7',
  thumbsUp: 'M7 20V10H3.5v10zM7 11l4-7.500c1.7 0 2.6 1 2.6 2.600V9.500h5a1.9 1.9 0 0 1 1.9 2.200l-1.1 6.500a2 2 0 0 1-2 1.800H7',
  twoThumbsUp: 'M4.5 21v-8.200H2V21zM4.5 13.600L7.8 7.500c1.4 0 2.1.8 2.1 2.100v2.800h4a1.5 1.5 0 0 1 1.5 1.800l-.9 5.300A1.7 1.7 0 0 1 12.8 21H4.500M10.5 5.800L12.8 2c1.4 0 2.1.8 2.1 2.100v2.800h4.300a1.5 1.5 0 0 1 1.5 1.800l-.9 5.300a1.7 1.7 0 0 1-1.5 1.4',
  coffee: 'M4 9h12v6a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM16 10.500h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',
  park: 'M12 3l5 7h-3l4 6H6l4-6H7zM12 16v5',
  boat: 'M3 15h18l-3 5H6zM11 12V3l7 9zM8 12l3-6',
  wildlife: 'M12 12c-3 0-5.5 2.8-5.5 5.2 0 1.7 1.2 2.8 2.8 2.8 1.1 0 1.7-.5 2.7-.5s1.6.5 2.7.5c1.6 0 2.8-1.1 2.8-2.800C17.5 14.8 15 12 12 12zM5.5 9.500v2M9.5 5v2.500M14.5 5v2.500M18.5 9.500v2',
  balloon: 'M12 2.500a6.5 6.5 0 0 0-6.5 6.500c0 3.5 3 5.5 4.5 7.500h4c1.5-2 4.5-4 4.5-7.500A6.5 6.5 0 0 0 12 2.500zM10 19h4v2.500h-4z',
  shop: 'M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0',
  view: 'M2.5 12c2.5-4.5 6-6.5 9.5-6.500s7 2 9.5 6.500c-2.5 4.5-6 6.5-9.5 6.500S5 16.5 2.5 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6',
  info: 'M12 11v7M12 6.500v.2',
  leaf: 'M5 19c0-9 5-14 15-14 0 10-5 14-12 14-1.5 0-3-.5-3-2M5 20c2-5 5-8 9-10',
  beach: 'M3 12a8.5 8.5 0 0 1 16-4zM11 8l4 12M4 20h16',
  walk: 'M13 3.500a1.5 1.5 0 1 0 0 3a1.5 1.5 0 1 0 0-3M9 12l1.5-4L13 8l2 3 3 1M12 8.500L11 14l3 3v4M11 14l-2 3-2 4',
  swap: 'M4 9a8 8 0 0 1 14-3l2 2M20 4v4h-4M20 15a8 8 0 0 1-14 3l-2-2M4 20v-4h4',
  more: 'M5 11.200a.8.8 0 1 0 0 1.600a.8.8 0 1 0 0-1.600M12 11.200a.8.8 0 1 0 0 1.600a.8.8 0 1 0 0-1.600M19 11.200a.8.8 0 1 0 0 1.600a.8.8 0 1 0 0-1.600',
  idea: 'M9.5 18h5M10.500 21h3M12 3a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.200 1.100 2.200h5c0-1 .4-1.600 1.100-2.200A6 6 0 0 0 12 3z',
  out: 'M8 16L18 6M10 6h8v8',
};
export type IconName = keyof typeof paths;

/** For the map, which draws its own markers. */
export const iconPath = (name: IconName) => paths[name];

export function Icon({ name, className, size = 18 }: { name: IconName; className?: string; size?: number }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
