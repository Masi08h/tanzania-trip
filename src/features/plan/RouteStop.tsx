import { useId } from 'react';
import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import type { Idea, IdeaKind, Stop } from '../../data/types';
import { count, dateRange, daysBetween, localNow } from '../../lib/dates';
import { ideaKinds } from '../ideas/ideaKinds';
import { IdeaList } from '../ideas/IdeaList';

interface RouteStopProps {
  stop: Stop;
  open: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onAddIdea: (kind: IdeaKind) => void;
  onOpenIdea: (idea: Idea) => void;
}

/** A place on the route. Opens to show its notes and its lists of ideas. */
export function RouteStop({ stop, open, onToggle, onEdit, onAddIdea, onOpenIdea }: RouteStopProps) {
  const detailId = useId();
  const photo = photoForPlace(stop.name);
  const today = localNow().date;
  const here = stop.arrive !== '' && stop.arrive <= today && today < stop.leave;

  return (
    <li className="stop">
      <button className="stop-toggle" aria-expanded={open} aria-controls={detailId} onClick={onToggle}>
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
          <div className="section">
            <p>{stop.note || 'No notes yet.'}</p>
            <button className="btn quiet" onClick={onEdit}>Edit {stop.name}</button>
          </div>
          <div className="idea-lists">
            {ideaKinds.map(({ value }) => <IdeaList key={value} stop={stop} kind={value} onAdd={() => onAddIdea(value)} onOpen={onOpenIdea} />)}
          </div>
        </div>
      </div>
    </li>
  );
}
