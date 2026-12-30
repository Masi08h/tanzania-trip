/** Line icons on a 24px grid. */
const paths = {
  plan: 'M4 6h16v14H4zM4 10h16M9 3v5M15 3v5',
  today: 'M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8M12 2v2M12 20v2M2 12h2M20 12h2',
  bookings: 'M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4z',
  packing: 'M4 8h16v12H4zM9 8V5h6v3M9 12v4M15 12v4',
  settings: 'M4 7h10M18 7h2M4 17h2M10 17h10M14 7a2 2 0 1 0 4 0a2 2 0 1 0-4 0M6 17a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  mountain: 'M2 19l7-12 4 7 2-3 7 8z',
  flight: 'M3 13l18-8-5 16-4-6zM12 15l9-10',
  stay: 'M3 19V6M3 15h18v4M21 15v-3a3 3 0 0 0-3-3H9v6',
  tour: 'M3 16h18l-3 4H6zM12 16V3l7 10h-7',
  down: 'M6 9l6 6 6-6',
  left: 'M15 6l-6 6 6 6',
  right: 'M9 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
  edit: 'M4 20l1-5L16 4l4 4L9 19z',
};
export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
