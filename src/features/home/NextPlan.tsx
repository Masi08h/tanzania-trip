import { pictureFor } from '../../data/photos';
import type { Stop } from '../../data/types';
import { clock, dayName, minutesOf } from '../../lib/dates';
import { directionsLink } from '../../lib/googleMaps';
import { placeOf, type Entry } from '../../lib/slots';
import { FoodWarning } from '../calendar/FoodWarning';
import { Going } from '../calendar/Going';
import { PlacePicture } from '../guide/PlacePicture';
import { usePicture } from '../guide/usePicture';

interface NextPlanProps {
  /** Missing while nothing is decided yet. */
  entry?: Entry;
  now: { date: string; time: string };
  /** Where we are for it. */
  stop?: Stop;
  hasDates: boolean;
  onOpen: () => void;
}

/** What we're doing now or next, with its photo and the way there. Tapping anywhere else on it shows the details. */
export function NextPlan({ entry, now, stop, hasDates, onOpen }: NextPlanProps) {
  const picture = <PlacePicture picture={usePicture(entry && (entry.idea ?? { name: entry.title }))} area={pictureFor(stop?.name)} />;

  if (!entry) {
    return (
      <article className="glass next-plan">
        {picture}
        <div className="next-text">
          <h2 className="name">{hasDates ? 'Nothing decided yet' : 'No dates yet'}</h2>
          <p>{hasDates ? 'Suggest something on the calendar, and what wins shows up here.' : "Add the places you'll stay and when to get started."}</p>
          <a className="btn primary" href={hasDates ? '#calendar' : '#trip'}>{hasDates ? 'Open the calendar' : 'Add places and dates'}</a>
        </div>
      </article>
    );
  }

  const { date, time, label, title, phase, id } = entry;
  const isOn = date === now.date && time !== '' && minutesOf(time) <= minutesOf(now.time);
  const when = isOn ? 'Now' : [dayName(date, now.date), clock(time)].filter(Boolean).join(', ');

  return (
    <article className="glass next-plan">
      {picture}
      <div className="next-text">
        <div className="section">
          <span className="when">{when}</span>
          <Going slotId={id} />
        </div>
        <div className="section">
          <div>
            <h2 className="name"><button className="cover" onClick={onOpen}>{title}</button></h2>
            {(label !== title || phase === 'leading') && <p className="sub">{[label !== title && label, phase === 'leading' && 'still being voted on'].filter(Boolean).join(', ')}</p>}
            <FoodWarning entry={entry} />
          </div>
          <a className="btn" href={directionsLink(placeOf(entry, stop), stop)} target="_blank" rel="noreferrer" aria-label={`Directions to ${title}, in Google Maps`}>Directions</a>
        </div>
      </div>
    </article>
  );
}
