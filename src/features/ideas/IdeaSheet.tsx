import { useState } from 'react';
import type { Idea } from '../../data/types';
import { hasBeen } from '../../lib/ideas';
import { routeOf } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaDetails } from './IdeaDetails';
import { IdeaForm } from './IdeaForm';
import { PlanIdeaForm } from './PlanIdeaForm';

interface IdeaSheetProps {
  ideaId: string;
  onClose: () => void;
  /** Pages with a map pass these two. */
  onShow?: (idea: Idea) => void;
  onPlace?: (idea: Idea) => void;
}

/** Everything you can do with one idea, from any page: its details, and the forms they lead to. */
export function IdeaSheet({ ideaId, onClose, onShow, onPlace }: IdeaSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const ideas = useEditor('ideas', 'Idea');
  const [planning, setPlanning] = useState(false);

  const idea = trip.ideas.find((item) => item.id === ideaId);
  if (!idea) return null;
  const stop = trip.stops.find((item) => item.id === idea.stopId);

  if (ideas.isOpen) return <IdeaForm editor={{ ...ideas, close: onClose }} stops={routeOf(trip.stops)} />;
  if (planning) return <PlanIdeaForm idea={idea} stop={stop} onClose={onClose} />;

  const been = hasBeen(trip, idea);
  function toggleBeen() {
    toast(been ? 'Back on the list' : 'Marked as been there', store.put('ideas', { ...idea!, done: !been }));
    onClose();
  }

  return (
    <IdeaDetails
      idea={idea}
      stop={stop}
      onClose={onClose}
      been={been}
      onPlan={() => setPlanning(true)}
      onToggleBeen={toggleBeen}
      onEdit={() => ideas.edit(idea)}
      onShow={onShow && (() => onShow(idea))}
      onPlace={onPlace && (() => onPlace(idea))}
    />
  );
}
