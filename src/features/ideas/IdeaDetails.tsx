import { Dialog } from '../../components/Dialog';
import type { Idea, Stop } from '../../data/types';
import { directionsLink } from '../../lib/family';
import { mapsLink, nameOf, plannedFor, webLink } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface IdeaDetailsProps {
  idea: Idea;
  stop?: Stop;
  onPlan: () => void;
  onToggleDone: () => void;
  onEdit: () => void;
  /** Moves our map to it. */
  onShow?: () => void;
  /** Starts choosing its spot on our map. */
  onPlace?: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, onPlan, onToggleDone, onEdit, onShow, onPlace, onClose }: IdeaDetailsProps) {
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
      <div className="choices roomy">
        {isPlaced && <a className="btn" href={directionsLink({ lat, lng })} target="_blank" rel="noreferrer">Directions</a>}
        <a className="btn" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Google Maps</a>
        {link && <a className="btn" href={link} target="_blank" rel="noreferrer">Open link</a>}
        {isPlaced && onShow && <button className="btn" onClick={onShow}>Show on our map</button>}
        {onPlace && <button className="btn" onClick={onPlace}>{isPlaced ? 'Move on our map' : 'Put on our map'}</button>}
        <button className="btn" onClick={onEdit}>Edit idea</button>
        <button className="btn" onClick={onToggleDone}>{idea.done ? "We haven't been" : "We've been here"}</button>
      </div>
      {!idea.done && <button className="btn primary" onClick={onPlan}>{idea.kind === 'food' ? 'Choose for a meal' : 'Add to a day'}</button>}
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
