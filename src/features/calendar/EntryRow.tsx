import { clock, count } from '../../lib/dates';
import { hasPlan, needsMe, optionsOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { FoodWarning } from './FoodWarning';
import { Going } from './Going';

/** One slot on the calendar: when, what, and how far along it is. */
export function EntryRow({ entry, onOpen }: { entry: Entry; onOpen: () => void }) {
  const trip = useTrip();
  const { me } = useMe();
  const { phase, label, title, id } = entry;
  const isMyTurn = needsMe(trip, entry, me?.id);
  const status = {
    time: 'Pick a time first',
    empty: 'Suggest a place',
    voting: `${count(optionsOf(trip, id).length, 'suggestion')} so far`,
    leading: `${label}, leading`,
    settled: label === title ? '' : label,
  }[phase];

  return (
    <button className={`entry ${phase}`} onClick={onOpen}>
      <span className="time">{clock(entry.time) || 'Any time'}</span>
      <span className="entry-text">
        <span className="entry-title">{title}</span>
        {status && <span className="sub">{status}</span>}
        <FoodWarning entry={entry} />
      </span>
      {isMyTurn ? <span className="tag">Vote</span> : hasPlan(entry) && <Going slotId={id} />}
    </button>
  );
}
