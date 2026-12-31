import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { More } from '../../components/More';
import { pictureFor } from '../../data/photos';
import { itemFor } from '../../lib/calendarFile';
import { absenceId, whoComes } from '../../lib/coming';
import { clock, dayName, localNow } from '../../lib/dates';
import { checkOf } from '../../lib/gluten';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import { stopOn } from '../../lib/itinerary';
import { placeOf, reopen, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { PlaceCaution } from '../guide/PlaceFacts';
import { PlacePicture } from '../guide/PlacePicture';
import { usePicture } from '../guide/usePicture';
import { useMe } from '../people/MeProvider';
import { AddToCalendar } from './AddToCalendar';
import { FoodWarning } from './FoodWarning';
import { Going, namesOf } from './Going';
import { NextVote } from './NextVote';

interface PlanSheetProps {
  entry: Entry;
  onOpenEntry: (entry: Entry) => void;
  /** Opens the place, for its votes and gluten check. */
  onOpenIdea: (ideaId: string) => void;
  onChange: () => void;
  onClose: () => void;
}

/** Something settled: when, where, who's going and the way there. */
export function PlanSheet({ entry, onOpenEntry, onOpenIdea, onChange, onClose }: PlanSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { me, asMe } = useMe();

  const { slot, idea, title, label, time } = entry;
  const stop = stopOn(trip, slot.date);
  const place = placeOf(entry, stop);
  const picture = usePicture(idea ?? { name: title });
  const gluten = idea && checkOf(idea);
  const { coming, away } = whoComes(trip, slot.id);
  const isAway = away.some((person) => person.id === me?.id);
  const day = dayName(slot.date, localNow().date);

  const toggleGoing = () => asMe(({ id: personId }) => {
    const id = absenceId(slot.id, personId);
    if (isAway) store.remove('absences', id);
    else store.put('absences', { id, eventId: slot.id, personId });
  });

  return (
    <Dialog title={title} className="plan-sheet" picture={<PlacePicture picture={picture} area={pictureFor(stop?.name)} />} onClose={onClose}>
      <p className="sub">{[[day, clock(time)].filter(Boolean).join(', '), label !== title && label].filter(Boolean).join(' · ')}</p>
      {trip.people.length > 0 && (
        <div className="going">
          <Going slotId={slot.id} />
          <span>{coming.length > 0 && namesOf(coming)}{away.length > 0 && <span className="sub"> Not going: {namesOf(away)}</span>}</span>
        </div>
      )}
      <FoodWarning entry={entry} />
      {gluten?.note && <p>{gluten.note}</p>}
      {idea?.note && <p>{idea.note}</p>}
      {idea && <PlaceCaution place={idea} />}
      <div className="tools">
        <a className="btn primary" href={directionsLink(place, stop)} target="_blank" rel="noreferrer" aria-label="Directions in Google Maps">Directions</a>
        <button className="btn" onClick={onChange}>Change</button>
      </div>
      <NextVote slotId={slot.id} onOpen={onOpenEntry} />
      <ul className="menu">
        <li><button className="menu-row" onClick={toggleGoing}>{isAway ? "I'm going after all" : "I'm not going"}</button></li>
        {idea && <li><a className="menu-row" href={mapsLink(place, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews<Icon name="out" /></a></li>}
        {idea && <li><button className="menu-row" onClick={() => onOpenIdea(idea.id)}>About this place<Icon name="right" /></button></li>}
        {idea && trip.people.length > 1 && <li><button className="menu-row" onClick={() => { store.change(reopen(slot)); toast('The vote is open again'); }}>Vote again</button></li>}
      </ul>
      <More label="Copy to my own calendar">
        <AddToCalendar items={[itemFor(entry, stop)]} name={title} />
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
