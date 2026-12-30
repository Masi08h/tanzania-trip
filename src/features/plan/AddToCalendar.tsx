import { calendarFile, googleCalendarLink, type CalendarItem } from '../../lib/calendarFile';

function download(items: CalendarItem[], name: string) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([calendarFile(items)], { type: 'text/calendar' }));
  link.download = `${name}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

/** Copies plans to a phone's or computer's own calendar. Later changes here don't reach the copy. */
export function AddToCalendar({ items, name }: { items: CalendarItem[]; name: string }) {
  return (
    <>
      <div className="choices roomy">
        {items.length === 1 && <a className="btn" href={googleCalendarLink(items[0])} target="_blank" rel="noreferrer">Google Calendar</a>}
        <button type="button" className="btn" onClick={() => download(items, name)}>{items.length === 1 ? 'Apple or Outlook' : 'Download calendar file'}</button>
      </div>
      <p className="sub">
        This is a copy, so it won't change if our plan does.
        {items.length > 1 && ' On an iPhone, open the file to add it. For Google Calendar, import it on a computer at calendar.google.com.'}
      </p>
    </>
  );
}
