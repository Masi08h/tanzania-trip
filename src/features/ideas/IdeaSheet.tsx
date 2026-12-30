import { useState } from 'react';
import type { Idea } from '../../data/types';
import { localNow } from '../../lib/dates';
import { daysAt, routeOf } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { DayPlanForm } from '../days/DayPlanForm';
import { EatHereForm } from './EatHereForm';
import { IdeaDetails } from './IdeaDetails';
import { IdeaForm } from './IdeaForm';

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
  const plans = useEditor('dayPlans', 'Plan');
  const [eating, setEating] = useState(false);

  const idea = trip.ideas.find((item) => item.id === ideaId);
  if (!idea) return null;
  const stop = trip.stops.find((item) => item.id === idea.stopId);

  if (ideas.isOpen) return <IdeaForm editor={{ ...ideas, close: onClose }} stops={routeOf(trip.stops)} />;
  if (plans.isOpen) return <DayPlanForm editor={{ ...plans, close: onClose }} day="" />;
  if (eating) return <EatHereForm idea={idea} stop={stop} onClose={onClose} />;

  function plan() {
    if (idea!.kind === 'food') return setEating(true);
    const days = stop ? daysAt(trip, stop) : [];
    const today = localNow().date;
    plans.add({ title: idea!.name, ideaId, date: days.find((day) => day >= today) ?? days[0] ?? '' });
  }

  function toggleDone() {
    const done = !idea!.done;
    toast(done ? 'Marked as been there' : 'Back on the list', store.put('ideas', { ...idea!, done }));
    onClose();
  }

  return (
    <IdeaDetails
      idea={idea}
      stop={stop}
      onClose={onClose}
      onPlan={plan}
      onToggleDone={toggleDone}
      onEdit={() => ideas.edit(idea)}
      onShow={onShow && (() => onShow(idea))}
      onPlace={onPlace && (() => onPlace(idea))}
    />
  );
}
