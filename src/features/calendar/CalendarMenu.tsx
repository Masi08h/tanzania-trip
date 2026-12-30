import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { More } from '../../components/More';
import type { Photo } from '../../data/photos';
import { wholeTrip } from '../../lib/calendarFile';
import { useTrip } from '../../state/TripContext';
import { AddToCalendar } from './AddToCalendar';

/** What people rarely need from the calendar, out of its way. */
export function CalendarMenu({ photo, onClose }: { photo: Photo; onClose: () => void }) {
  const trip = useTrip();
  return (
    <Dialog title="Calendar" onClose={onClose}>
      <ul className="menu">
        <li><a className="menu-row" href="#ideas">All ideas for a place<Icon name="right" /></a></li>
        <li><a className="menu-row" href="#trip">Places and dates<Icon name="right" /></a></li>
      </ul>
      <More label="Copy to my own calendar"><AddToCalendar items={wholeTrip(trip)} name="Tanzania trip" /></More>
      <p className="sub">Tap a blank space to add something. Drag to move it, or drag its bottom edge to make it longer. On a phone, hold it first.</p>
      <p className="sub">Photo: {photo.alt}. {photo.credit}</p>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
