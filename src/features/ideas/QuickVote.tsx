import { useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import { photoForPlace } from '../../data/photos';
import type { Idea, Person } from '../../data/types';
import { count } from '../../lib/dates';
import { choiceOf, choose, mapsLink, type Choice } from '../../lib/ideas';
import { useTrip, useTripStore } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { Answers } from './Answers';

interface QuickVoteProps {
  me: Person;
  /** What to go through. It stays the same while the dialog is open. */
  ideas: Idea[];
  onClose: () => void;
}

/** One place at a time, with three answers. */
export function QuickVote({ me, ideas, onClose }: QuickVoteProps) {
  const trip = useTrip();
  const store = useTripStore();
  const [queue] = useState(ideas);
  const [index, setIndex] = useState(0);
  const idea = queue[index];

  if (!idea) {
    return (
      <Dialog title="That's all of them" onClose={onClose}>
        <p>You've answered for {count(queue.length, 'place')}. You can change an answer by opening the place.</p>
        <button className="btn primary" onClick={onClose}>Done</button>
        <button className="btn quiet" onClick={() => setIndex(index - 1)}>Back</button>
      </Dialog>
    );
  }

  const stop = trip.stops.find((item) => item.id === idea.stopId);
  const photo = photoForPlace(stop?.name);
  const mine = choiceOf(trip, idea.id, me.id);

  function answer(choice: Choice) {
    store.change(choose(idea.id, me.id, choice));
    setIndex(index + 1);
  }

  return (
    <Dialog title={`Do you want to go? ${index + 1} of ${queue.length}`} className="quick-vote" onClose={onClose}>
      <div className="vote-card" key={idea.id}>
        <div className="vote-photo" style={photo && { backgroundImage: `url(${photo.large})` }}>
          {!photo && <Icon name={idea.kind === 'food' ? 'food' : 'mountain'} />}
        </div>
        <p className="name">{idea.name}</p>
        <p className="sub">{[stop?.name, idea.price].filter(Boolean).join(' · ')}</p>
        {idea.note && <p>{idea.note}</p>}
        {idea.kind === 'food' && <GlutenLabel place={idea} />}
        <a className="plain-link" href={mapsLink(idea, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews</a>
      </div>
      <Answers mine={mine} onAnswer={answer} />
      <p className="sub">Only you can see what you skip.</p>
      <div className="form-end">
        {index > 0 && <button className="btn quiet" onClick={() => setIndex(index - 1)}>Back</button>}
        <button className="btn quiet" onClick={onClose}>Finish later</button>
      </div>
    </Dialog>
  );
}
