import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import type { Idea, Stop } from '../../data/types';
import { shortDate } from '../../lib/dates';
import { choiceOf, nameOf, plannedFor, voteSummary, withVotes, type Choice } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { checkedPlace, checkOf } from '../../lib/gluten';
import { howFar, researchOn, spotOf } from '../../lib/suggestions';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { PlaceCaution, PlaceFacts } from '../guide/PlaceFacts';
import { PlaceLinks } from '../guide/PlaceLinks';
import { PlacePicture } from '../guide/PlacePicture';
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
  onShow: () => void;
  /** Starts choosing its spot on our map. */
  onPlace?: () => void;
  onClose: () => void;
}

export function IdeaDetails({ idea, stop, been, onVote, onGluten, onPlan, onToggleBeen, onEdit, onShow, onPlace, onClose }: IdeaDetailsProps) {
  const trip = useTrip();
  const mine = choiceOf(trip, idea.id, useMe().me?.id);
  const planned = plannedFor(trip, idea.id);
  const addedBy = nameOf(trip, idea.addedBy);
  const isPlaced = idea.lat !== undefined;
  const gluten = checkOf(idea);

  return (
    <Dialog title={idea.name} picture={researchOn(idea)?.photo && <PlacePicture place={idea} />} onClose={onClose}>
      {idea.note && <p>{idea.note}</p>}
      <p className="sub">{[howFar(stop, idea) || stop?.name, idea.price, addedBy && `Added by ${addedBy}`].filter(Boolean).join(' · ')}</p>
      {idea.kind === 'food' && (
        <div className="section">
          <div>
            <GlutenLabel place={checkedPlace(trip, idea)} />
            {gluten?.note && <p>{gluten.note}</p>}
            {gluten && <p className="sub">{gluten.by ? `${nameOf(trip, gluten.by) || 'Someone'} checked on ${shortDate(gluten.date)}` : `From research on ${shortDate(gluten.date)}`}</p>}
          </div>
          {!idea.atStay && <button className="btn" aria-label="Update the gluten check" onClick={onGluten}>Update</button>}
        </div>
      )}
      <PlaceCaution place={idea} />
      <Answers about={idea.name} mine={mine} onAnswer={(choice) => onVote(choice === mine ? undefined : choice)} />
      <p className="sub">{voteSummary(withVotes(trip, idea))}</p>
      {planned.length > 0 && <p>On the calendar: {planned.join('; ')}</p>}
      {!been && <button className="btn primary" onClick={onPlan}>Suggest it for a day</button>}
      <PlaceFacts place={idea} />
      <PlaceLinks place={idea} stop={stop} />
      <More label="More">
        <div className="choices roomy">
          <button className="btn" onClick={onToggleBeen}>{been ? 'Not visited yet' : 'Mark as visited'}</button>
          {spotOf(idea) && <button className="btn" onClick={onShow}>Show on our map</button>}
          {onPlace && <button className="btn" onClick={onPlace}>{isPlaced ? 'Move on our map' : 'Put on our map'}</button>}
          <button className="btn" onClick={onEdit}>Edit place</button>
        </div>
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
