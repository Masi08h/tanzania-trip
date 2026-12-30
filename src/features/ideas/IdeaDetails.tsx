import { Dialog } from '../../components/Dialog';
import type { Idea, Stop } from '../../data/types';
import { mapsLink, nameOf, plannedFor } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

interface IdeaDetailsProps {
  idea: Idea;
  stop?: Stop;
  onAddToDay: () => void;
  onEdit: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, onAddToDay, onEdit, onClose }: IdeaDetailsProps) {
  const trip = useTrip();
  const planned = plannedFor(trip, idea.id);
  const addedBy = nameOf(trip, idea.addedBy);

  return (
    <Dialog title={idea.name} onClose={onClose}>
      {idea.note && <p>{idea.note}</p>}
      <p className="sub">{[stop?.name, idea.price, addedBy && `Added by ${addedBy}`].filter(Boolean).join(' · ')}</p>
      {planned.length > 0 && <p>Planned: {planned.join('; ')}</p>}
      <div className="choices">
        <a className="btn" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Open in Maps</a>
        {idea.link && <a className="btn" href={idea.link} target="_blank" rel="noreferrer">Open link</a>}
        <button className="btn" onClick={onEdit}>Edit idea</button>
      </div>
      {idea.kind === 'todo' ? (
        <button className="btn primary" onClick={onAddToDay}>Add to a day</button>
      ) : (
        <p className="sub">To eat here, choose it for Lunch or Dinner on the Today page.</p>
      )}
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
