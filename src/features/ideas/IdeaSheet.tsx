import { useState } from 'react';
import type { Idea } from '../../data/types';
import { checkOf } from '../../lib/gluten';
import { choose, hasBeen } from '../../lib/ideas';
import { routeOf } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaDetails } from './IdeaDetails';
import { IdeaForm } from './IdeaForm';
import { GlutenForm } from '../gluten/GlutenForm';
import { useMe } from '../people/MeProvider';
import { AddToDayForm } from './AddToDayForm';

interface IdeaSheetProps {
  ideaId: string;
  onClose: () => void;
  /** The Map page passes these two. From anywhere else, the place opens on the Map page. */
  onShow?: (idea: Idea) => void;
  onPlace?: (idea: Idea) => void;
}

/** Everything you can do with one idea, from any page: its details, and the forms they lead to. */
export function IdeaSheet({ ideaId, onClose, onShow, onPlace }: IdeaSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const ideas = useEditor('ideas', 'Place');
  const { asMe } = useMe();
  const [planning, setPlanning] = useState(false);
  const [checking, setChecking] = useState(false);

  const idea = trip.ideas.find((item) => item.id === ideaId);
  if (!idea) return null;
  const stop = trip.stops.find((item) => item.id === idea.stopId);

  if (ideas.isOpen) return <IdeaForm editor={{ ...ideas, close: onClose }} stops={routeOf(trip.stops)} />;
  if (planning) return <AddToDayForm place={idea} stop={stop} onClose={onClose} />;

  if (checking) return <GlutenForm name={idea.name} current={checkOf(idea)} onClose={() => setChecking(false)} onSave={(gluten) => store.put('ideas', { ...idea, gluten })} />;

  const openMap = () => { window.location.hash = `#map/${idea.id}`; };
  const been = hasBeen(trip, idea);
  function toggleBeen() {
    toast(been ? 'Back on the list' : 'Marked as visited', store.put('ideas', { ...idea!, done: !been }));
    onClose();
  }

  return (
    <IdeaDetails
      idea={idea}
      stop={stop}
      onClose={onClose}
      been={been}
      onVote={(choice) => asMe((me) => store.change(choose(idea.id, me.id, choice)))}
      onGluten={() => setChecking(true)}
      onPlan={() => setPlanning(true)}
      onToggleBeen={toggleBeen}
      onEdit={() => ideas.edit(idea)}
      onShow={() => (onShow ? onShow(idea) : openMap())}
      onPlace={onPlace ? () => onPlace(idea) : idea.lat === undefined ? openMap : undefined}
    />
  );
}
