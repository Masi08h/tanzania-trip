import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import type { Stop } from '../../data/types';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { count, dateRange, daysBetween } from '../../lib/dates';

/** Somewhere we stay: when, and what its kitchen said about gluten. */
export function StopHeader({ stop, onEdit, onGluten }: { stop: Stop; onEdit: () => void; onGluten: () => void }) {
  const photo = photoForPlace(stop.name);
  return (
    <>
      <div className="stop">
        <span className="thumb" style={photo && { backgroundImage: `url(${photo.small})` }}>{!photo && <Icon name="mountain" />}</span>
        <div className="stop-text">
          <h2 className="name">{stop.name}</h2>
          <div className="sub">
            {stop.arrive ? `${dateRange(stop.arrive, stop.leave)}, ${count(daysBetween(stop.arrive, stop.leave), 'night')}` : 'Dates not set'}
          </div>
          {stop.note && <p>{stop.note}</p>}
        </div>
        <button className="btn quiet" aria-label={`Edit ${stop.name}`} onClick={onEdit}>Edit</button>
      </div>
      <div className="section">
        <span className="stay"><span className="sub">Our stay</span><GlutenLabel place={stop} /></span>
        <button className="btn" aria-label={`Update the gluten check for our stay in ${stop.name}`} onClick={onGluten}>Update</button>
      </div>
    </>
  );
}
