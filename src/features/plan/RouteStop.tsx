import { useId, useState } from 'react';
import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import type { Stop } from '../../data/types';
import { count, dateRange, daysBetween, localNow } from '../../lib/dates';

export function RouteStop({ stop, onEdit }: { stop: Stop; onEdit: () => void }) {
  const [open, setOpen] = useState(false);
  const detailId = useId();
  const photo = photoForPlace(stop.name);
  const today = localNow().date;
  const here = stop.arrive !== '' && stop.arrive <= today && today < stop.leave;

  return (
    <li className="stop">
      <button className="stop-toggle" aria-expanded={open} aria-controls={detailId} onClick={() => setOpen(!open)}>
        <span className="thumb" style={photo && { backgroundImage: `url(${photo.small})` }}>{!photo && <Icon name="mountain" />}</span>
        <span className="stop-text">
          <span className="row">
            <span className="name">{stop.name}</span>
            {here && <span className="pill">You're here</span>}
          </span>
          {stop.arrive ? (
            <>{dateRange(stop.arrive, stop.leave)}, <span className="sub">{count(daysBetween(stop.arrive, stop.leave), 'night')}</span></>
          ) : (
            <span className="sub">Dates not set</span>
          )}
        </span>
        <Icon name="down" className="chevron" />
      </button>
      <div id={detailId} className={`stop-detail ${open ? 'open' : ''}`} inert={!open}>
        <div>
          <p>{stop.note || 'No notes yet.'}</p>
          <button className="btn" onClick={onEdit}>Edit {stop.name}</button>
        </div>
      </div>
    </li>
  );
}
