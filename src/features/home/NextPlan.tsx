import { photoForPlace, type Photo } from '../../data/photos';
import type { Stop } from '../../data/types';
import { directionsLink } from '../../lib/googleMaps';
import { placeOf, type DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { Going } from '../plan/Going';
import { MealWarning } from '../plan/MealWarning';

interface NextPlanProps {
  event: DayEvent;
  date: string;
  /** Where we are that day. */
  stop?: Stop;
  /** Already at the top of the page, so it isn't shown again here. */
  pagePhoto: Photo;
  onOpen: () => void;
}

/** The next thing we're doing, with the way there. Tapping anywhere else on it shows the details. */
export function NextPlan({ event, date, stop, pagePhoto, onOpen }: NextPlanProps) {
  const photo = photoForPlace(event.title);
  return (
    <article className="glass next-plan">
      {photo && photo !== pagePhoto && <img src={photo.large} alt="" />}
      <div className="next-text">
        <div className="section">
          <span className="time">{event.label ?? (event.time || 'Any time')}</span>
          <Going event={event} />
        </div>
        <h2 className="name"><button className="cover" onClick={onOpen}>{event.title}</button></h2>
        <MealWarning event={event} date={date} />
        <a className="btn primary" href={directionsLink(placeOf(useTrip(), event, stop), stop)} target="_blank" rel="noreferrer" aria-label={`Directions to ${event.title}, in Google Maps`}>Directions</a>
      </div>
    </article>
  );
}
