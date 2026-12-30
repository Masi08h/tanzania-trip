import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import type { Idea, Stop } from '../../data/types';
import { directionsLink } from '../../lib/family';
import { shortDate } from '../../lib/dates';
import { choiceOf, mapsLink, nameOf, plannedFor, voteSummary, webLink, withVotes, type Choice } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { useMe } from '../people/MeProvider';
import { Answers } from './Answers';

interface IdeaDetailsProps {
  idea: Idea;
  stop?: Stop;
  been: boolean;
  /** Undefined takes the answer back. */
  onVote: (choice?: Choice) => void;
  onGluten: () => void;
  onPlan: () => void;
  onToggleBeen: () => void;
  onEdit: () => void;
  /** Moves our map to it. */
  onShow?: () => void;
  /** Starts choosing its spot on our map. */
  onPlace?: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, been, onVote, onGluten, onPlan, onToggleBeen, onEdit, onShow, onPlace, onClose }: IdeaDetailsProps) {
  const trip = useTrip();
  const mine = choiceOf(trip, idea.id, useMe().me?.id);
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
      {idea.kind === 'food' && (
        <div className="section">
          <div>
            <GlutenLabel place={idea} />
            {idea.gluten?.note && <p>{idea.gluten.note}</p>}
            {idea.gluten && <p className="sub">{idea.gluten.by ? `${nameOf(trip, idea.gluten.by) || 'Someone'} checked on ${shortDate(idea.gluten.date)}` : `From research on ${shortDate(idea.gluten.date)}`}</p>}
          </div>
          <button className="btn" aria-label="Update the gluten check" onClick={onGluten}>Update</button>
        </div>
      )}
      <Answers mine={mine} onAnswer={(choice) => onVote(choice === mine ? undefined : choice)} />
      <p className="sub">{voteSummary(withVotes(trip, idea))}</p>
      {planned.length > 0 && <p>Planned: {planned.join('; ')}</p>}
      {!been && <button className="btn primary" onClick={onPlan}>Add to the plan</button>}
      <div className="choices roomy">
        <a className="btn" href={isPlaced ? directionsLink({ lat, lng }) : mapsLink(idea, stop)} target="_blank" rel="noreferrer">{isPlaced ? 'Directions' : 'Find on Google Maps'}</a>
        {isPlaced && <a className="btn" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Hours and reviews</a>}
        <button className="btn" onClick={onToggleBeen}>{been ? 'Not visited yet' : 'Mark as visited'}</button>
      </div>
      <More label="More">
        <div className="choices roomy">
          {link && <a className="btn" href={link} target="_blank" rel="noreferrer">More info</a>}
          {isPlaced && onShow && <button className="btn" onClick={onShow}>Show on our map</button>}
          {onPlace && <button className="btn" onClick={onPlace}>{isPlaced ? 'Move on our map' : 'Put on our map'}</button>}
          <button className="btn" onClick={onEdit}>Edit place</button>
        </div>
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
