import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import type { Stop } from '../../data/types';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { count, dateRange, daysBetween } from '../../lib/dates';

/** The place a group of days belongs to. Without a stop, these days have nowhere to stay yet. */
export function StopHeader({ stop, onEdit, onGluten }: { stop?: Stop; onEdit: () => void; onGluten: () => void }) {
  if (!stop) return <h2 className="name">Nowhere to stay yet</h2>;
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
