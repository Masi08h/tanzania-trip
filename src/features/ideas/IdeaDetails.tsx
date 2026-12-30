import { Dialog } from '../../components/Dialog';
import type { Idea, Stop } from '../../data/types';
import { mapsLink, nameOf, plannedFor, webLink } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface IdeaDetailsProps {
  idea: Idea;
  stop?: Stop;
  onAddToDay: () => void;
  onEdit: () => void;
  /** Starts choosing its spot on the map. */
  onPlace: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, onAddToDay, onEdit, onPlace, onClose }: IdeaDetailsProps) {
  const trip = useTrip();
  const planned = plannedFor(trip, idea.id);
  const addedBy = nameOf(trip, idea.addedBy);

  // Checked again here, because it may have come from someone else's device.
  const link = webLink(idea.link);

  return (
    <Dialog title={idea.name} onClose={onClose}>
      {idea.note && <p>{idea.note}</p>}
      <p className="sub">{[stop?.name, idea.price, addedBy && `Added by ${addedBy}`].filter(Boolean).join(' · ')}</p>
      {planned.length > 0 && <p>Planned: {planned.join('; ')}</p>}
      <div className="choices">
        <a className="btn" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Google Maps</a>
        {link && <a className="btn" href={link} target="_blank" rel="noreferrer">Open link</a>}
        <button className="btn" onClick={onPlace}>{idea.lat === undefined ? 'Put on our map' : 'Move on our map'}</button>
        <button className="btn" onClick={onEdit}>Edit idea</button>
      </div>
      {idea.kind === 'todo' ? (
        <button className="btn primary" onClick={onAddToDay}>Add to a day</button>
      ) : (
        <p className="sub">To eat here, choose it for Lunch or Dinner on Days.</p>
      )}
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
