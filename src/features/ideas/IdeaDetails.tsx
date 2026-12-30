import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import type { Idea, Stop } from '../../data/types';
import { directionsLink } from '../../lib/family';
import { mapsLink, nameOf, plannedFor, webLink } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface IdeaDetailsProps {
  idea: Idea;
  stop?: Stop;
  been: boolean;
  onPlan: () => void;
  onToggleBeen: () => void;
  onEdit: () => void;
  /** Moves our map to it. */
  onShow?: () => void;
  /** Starts choosing its spot on our map. */
  onPlace?: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, been, onPlan, onToggleBeen, onEdit, onShow, onPlace, onClose }: IdeaDetailsProps) {
  const trip = useTrip();
  const planned = plannedFor(trip, idea.id);
  const addedBy = nameOf(trip, idea.addedBy);
  const { lat, lng } = idea;
  const isPlaced = lat !== undefined && lng !== undefined;

  // Checked again here, because it may have come from someone else's device.
  const link = webLink(idea.link);

  return (
    <Dialog title={idea.name} onClose={onClose}>
      {idea.note && <p>{idea.note}</p>}
      <p className="sub">{[stop?.name, idea.price, addedBy && `Added by ${addedBy}`].filter(Boolean).join(' · ')}</p>
      {planned.length > 0 && <p>Planned: {planned.join('; ')}</p>}
      {!been && <button className="btn primary" onClick={onPlan}>Add to a day</button>}
      <div className="choices roomy">
        <a className="btn" href={isPlaced ? directionsLink({ lat, lng }) : mapsLink(idea, stop)} target="_blank" rel="noreferrer">{isPlaced ? 'Directions' : 'Find on Google Maps'}</a>
        <button className="btn" onClick={onToggleBeen}>{been ? "We haven't been" : "We've been here"}</button>
      </div>
      <More label="More">
        <div className="choices roomy">
          {link && <a className="btn" href={link} target="_blank" rel="noreferrer">Open link</a>}
          {isPlaced && <a className="btn" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Google Maps</a>}
          {isPlaced && onShow && <button className="btn" onClick={onShow}>Show on our map</button>}
          {onPlace && <button className="btn" onClick={onPlace}>{isPlaced ? 'Move on our map' : 'Put on our map'}</button>}
          <button className="btn" onClick={onEdit}>Edit idea</button>
        </div>
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
