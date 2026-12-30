import { useState } from 'react';
import type { Idea, MealSlot } from '../../data/types';
import type { DayEvent } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { AddToDayForm } from '../ideas/AddToDayForm';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { DayPlanForm } from './DayPlanForm';
import { MealDialog } from './MealDialog';

/** Everything people can do to a day, and the dialogs that go with it. Any page showing a day uses this. */
export function usePlanActions() {
  const trip = useTrip();
  const plans = useEditor('dayPlans', 'Plan');
  const [meal, setMeal] = useState<{ date: string; slot: MealSlot } | null>(null);
  const [ideaId, setIdeaId] = useState('');
  const [adding, setAdding] = useState<{ date: string; idea: Idea } | null>(null);

  return {
    /** Edits a plan, or picks a meal. */
    openEvent(date: string, event: DayEvent) {
      if (event.slot) return setMeal({ date, slot: event.slot });
      const plan = trip.dayPlans.find((item) => item.id === event.id);
      if (plan) plans.edit(plan);
    },
    openIdea: setIdeaId,
    addIdea: (date: string, idea: Idea) => setAdding({ date, idea }),
    addPlan: (date: string, time = '') => plans.add({ date, time }),
    dialogs: (
      <>
        {meal && <MealDialog date={meal.date} slot={meal.slot} onClose={() => setMeal(null)} />}
        {plans.isOpen && <DayPlanForm editor={plans} day="" />}
        {ideaId && <IdeaSheet ideaId={ideaId} onClose={() => setIdeaId('')} />}
        {adding && <AddToDayForm idea={adding.idea} stop={trip.stops.find((stop) => stop.id === adding.idea.stopId)} day={adding.date} onClose={() => setAdding(null)} />}
      </>
    ),
  };
}

export type PlanActions = ReturnType<typeof usePlanActions>;
