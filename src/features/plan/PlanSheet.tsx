import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import { absenceId, whoComes } from '../../lib/coming';
import { dayName, localNow } from '../../lib/dates';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import { eventsOn, isPicked, placeOf, stopOn } from '../../lib/itinerary';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { Going, namesOf } from './Going';
import { MealWarning } from './MealWarning';

interface PlanSheetProps {
  date: string;
  /** Id of the plan or meal. */
  eventId: string;
  onChange: () => void;
  /** Opens the place it came from, for its votes and gluten check. */
  onOpenIdea: (ideaId: string) => void;
  onClose: () => void;
}

/** One plan: when, where, who's going and the way there. */
export function PlanSheet({ date, eventId, onChange, onOpenIdea, onClose }: PlanSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const { me, asMe } = useMe();
  // It can disappear while open, if someone else deletes it.
  const event = eventsOn(trip, date).find((item) => item.id === eventId && isPicked(item));
  if (!event) return null;

  const stop = stopOn(trip, date);
  const place = placeOf(trip, event, stop);
  const idea = trip.ideas.find((item) => item.id === event.ideaId);
  const { coming, away } = whoComes(trip, eventId);
  const isAway = away.some((person) => person.id === me?.id);
  const photo = photoForPlace(event.title);
  const day = dayName(date, localNow().date);

  const toggleGoing = () => asMe(({ id: personId }) => {
    const id = absenceId(eventId, personId);
    if (isAway) store.remove('absences', id);
    else store.put('absences', { id, eventId, personId });
  });

  return (
    <Dialog title={event.title} className="plan-sheet" picture={photo && <img className="picture" src={photo.large} alt="" />} onClose={onClose}>
      <p className="sub">{event.label ? `${event.label}, ${day}` : event.time ? `${day} at ${event.time}` : `${day}, any time`}</p>
      {trip.people.length > 0 && (
        <div className="going">
          <Going event={event} />
          <span>{coming.length > 0 && namesOf(coming)}{away.length > 0 && <span className="sub"> Not going: {namesOf(away)}</span>}</span>
        </div>
      )}
      <MealWarning event={event} date={date} />
      {idea?.gluten?.note && <p>{idea.gluten.note}</p>}
      {idea?.note && <p>{idea.note}</p>}
      <a className="btn primary" href={directionsLink(place, stop)} target="_blank" rel="noreferrer">Directions in Google Maps</a>
      <ul className="menu">
        <li><button className="menu-row" onClick={toggleGoing}>{isAway ? "I'm going after all" : "I'm not going"}</button></li>
        <li><button className="menu-row" onClick={onChange}>Change or remove<Icon name="right" /></button></li>
        {(idea || event.meal) && <li><a className="menu-row" href={mapsLink(place, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews<Icon name="out" /></a></li>}
        {idea && <li><button className="menu-row" onClick={() => onOpenIdea(idea.id)}>{idea.kind === 'food' ? 'Votes and gluten check' : 'Votes and more'}<Icon name="right" /></button></li>}
      </ul>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
