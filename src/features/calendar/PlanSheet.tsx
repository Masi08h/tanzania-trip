import { useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { More } from '../../components/More';
import { pictureFor } from '../../data/photos';
import { itemFor } from '../../lib/calendarFile';
import { absenceId, whoComes } from '../../lib/coming';
import { dayName, localNow } from '../../lib/dates';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import { stopOn } from '../../lib/itinerary';
import { placeOf, removeSlot, reopen, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { AddToCalendar } from './AddToCalendar';
import { FoodWarning } from './FoodWarning';
import { Going, namesOf } from './Going';
import { NextVote } from './NextVote';
import { TimeForm } from './TimeForm';

interface PlanSheetProps {
  entry: Entry;
  onOpenEntry: (entry: Entry) => void;
  /** Opens the place, for its votes and gluten check. */
  onOpenIdea: (ideaId: string) => void;
  onEdit: () => void;
  onClose: () => void;
}

/** Something settled: when, where, who's going and the way there. */
export function PlanSheet({ entry, onOpenEntry, onOpenIdea, onEdit, onClose }: PlanSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { me, asMe } = useMe();
  const [askingTime, setAskingTime] = useState(false);

  const { slot, idea, title, label, time } = entry;
  const stop = stopOn(trip, slot.date);
  const place = placeOf(entry, stop);
  const { coming, away } = whoComes(trip, slot.id);
  const isAway = away.some((person) => person.id === me?.id);
  const day = dayName(slot.date, localNow().date);

  if (askingTime) return <TimeForm entry={entry} onClose={() => setAskingTime(false)} />;

  const toggleGoing = () => asMe(({ id: personId }) => {
    const id = absenceId(slot.id, personId);
    if (isAway) store.remove('absences', id);
    else store.put('absences', { id, eventId: slot.id, personId });
  });

  return (
    <Dialog title={title} className="plan-sheet" picture={<img className="picture" src={pictureFor(title, stop?.name).large} alt="" />} onClose={onClose}>
      <p className="sub">{[[day, time].filter(Boolean).join(', '), label !== title && label].filter(Boolean).join(' · ')}</p>
      {trip.people.length > 0 && (
        <div className="going">
          <Going slotId={slot.id} />
          <span>{coming.length > 0 && namesOf(coming)}{away.length > 0 && <span className="sub"> Not going: {namesOf(away)}</span>}</span>
        </div>
      )}
      <FoodWarning entry={entry} />
      {idea?.gluten?.note && <p>{idea.gluten.note}</p>}
      {idea?.note && <p>{idea.note}</p>}
      <a className="btn primary" href={directionsLink(place, stop)} target="_blank" rel="noreferrer">Directions in Google Maps</a>
      <NextVote slotId={slot.id} onOpen={onOpenEntry} />
      <ul className="menu">
        <li><button className="menu-row" onClick={toggleGoing}>{isAway ? "I'm going after all" : "I'm not going"}</button></li>
        {idea && <li><a className="menu-row" href={mapsLink(place, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews<Icon name="out" /></a></li>}
        {idea
          ? <li><button className="menu-row" onClick={() => { store.change(reopen(slot)); toast('The vote is open again'); }}>Vote again</button></li>
          : <li><button className="menu-row" onClick={onEdit}>Change it<Icon name="right" /></button></li>}
      </ul>
      <More label="More">
        <div className="choices roomy">
          {idea && <button className="btn" onClick={() => onOpenIdea(idea.id)}>About this place</button>}
          <button className="btn" onClick={() => setAskingTime(true)}>Suggest another time</button>
          {idea && <button className="btn" onClick={onEdit}>Move or change length</button>}
          <button className="btn" onClick={() => { toast(`${title} taken off`, store.change(removeSlot(trip, slot))); onClose(); }}>Take off the calendar</button>
        </div>
        <AddToCalendar items={[itemFor(entry, stop)]} name={title} />
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
