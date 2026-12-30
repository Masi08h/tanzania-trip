const views = [
  { id: 'week', label: 'Week', href: '#calendar' },
  { id: 'month', label: 'Month', href: '#calendar/month' },
  { id: 'ideas', label: 'Ideas', href: '#ideas' },
] as const;

interface CalendarTabsProps {
  view: (typeof views)[number]['id'];
  /** Tapping the view that's already open, to go back to its start. */
  onReset?: () => void;
}

/** What we're doing, by week or by month, and what we could be doing. */
export function CalendarTabs({ view, onReset }: CalendarTabsProps) {
  return (
    <nav className="day-tabs" aria-label="View">
      {views.map(({ id, label, href }) => (
        <a key={id} className={`btn ${id === view ? 'on' : ''}`} href={href} aria-current={id === view ? 'true' : undefined} onClick={id === view ? onReset : undefined}>{label}</a>
      ))}
    </nav>
  );
}
