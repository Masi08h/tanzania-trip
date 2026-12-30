import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import type { Idea, Stop } from '../../data/types';
import { Icon } from '../../components/Icon';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import { shortDate } from '../../lib/dates';
import { choiceOf, nameOf, plannedFor, voteSummary, webLink, withVotes, type Choice } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { checkedPlace } from '../../lib/gluten';
import { spotOf } from '../../lib/suggestions';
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

  // Checked again here, because it may have come from someone else's device.
  const link = webLink(idea.link);

  return (
    <Dialog title={idea.name} onClose={onClose}>
      {idea.note && <p>{idea.note}</p>}
      <p className="sub">{[stop?.name, idea.price, addedBy && `Added by ${addedBy}`].filter(Boolean).join(' · ')}</p>
      {idea.kind === 'food' && (
        <div className="section">
          <div>
            <GlutenLabel place={checkedPlace(trip, idea)} />
            {idea.gluten?.note && <p>{idea.gluten.note}</p>}
            {idea.gluten && <p className="sub">{idea.gluten.by ? `${nameOf(trip, idea.gluten.by) || 'Someone'} checked on ${shortDate(idea.gluten.date)}` : `From research on ${shortDate(idea.gluten.date)}`}</p>}
          </div>
          {!idea.atStay && <button className="btn" aria-label="Update the gluten check" onClick={onGluten}>Update</button>}
        </div>
      )}
      <Answers about={idea.name} mine={mine} onAnswer={(choice) => onVote(choice === mine ? undefined : choice)} />
      <p className="sub">{voteSummary(withVotes(trip, idea))}</p>
      {planned.length > 0 && <p>On the calendar: {planned.join('; ')}</p>}
      {!been && <button className="btn primary" onClick={onPlan}>Suggest it for a day</button>}
      <ul className="menu">
        <li><a className="menu-row" href={directionsLink(idea, stop)} target="_blank" rel="noreferrer">Directions in Google Maps<Icon name="out" /></a></li>
        <li><a className="menu-row" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews<Icon name="out" /></a></li>
      </ul>
      <More label="More">
        <div className="choices roomy">
          <button className="btn" onClick={onToggleBeen}>{been ? 'Not visited yet' : 'Mark as visited'}</button>
          {link && <a className="btn" href={link} target="_blank" rel="noreferrer">More info</a>}
          {spotOf(idea) && <button className="btn" onClick={onShow}>Show on our map</button>}
          {onPlace && <button className="btn" onClick={onPlace}>{isPlaced ? 'Move on our map' : 'Put on our map'}</button>}
          <button className="btn" onClick={onEdit}>Edit place</button>
        </div>
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
