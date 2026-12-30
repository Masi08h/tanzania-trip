import { useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { count, localNow, mediumDate } from '../../lib/dates';
import { glutenLabels } from '../../lib/gluten';
import { voteSummary } from '../../lib/ideas';
import { mealSlots } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { planDays } from '../../lib/planDays';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Shows a plan made from everyone's votes. Nothing is saved until someone uses it. */
export function PlanDraft({ onClose }: { onClose: () => void }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const [{ activities, meals, leftOut }] = useState(() => planDays(trip, localNow().date));
  const [unwanted, setUnwanted] = useState<string[]>([]);

  const rows = [
    ...activities.map(({ date, idea }) => ({ key: idea.id, date, title: idea.name, why: voteSummary(idea), meal: undefined })),
    ...meals.map((meal) => ({ key: meal.id, date: meal.date, title: `${mealSlots.find(({ slot }) => slot === meal.slot)!.label}: ${meal.title}`, why: `${glutenLabels.kitchen}.`, meal })),
  ].sort((a, b) => a.date.localeCompare(b.date));
  const wanted = rows.filter(({ key }) => !unwanted.includes(key));

  function use() {
    asMe((me) => toast(`${count(wanted.length, 'plan')} added`, store.change(wanted.map(({ key, date, title, meal }) => {
      if (meal) return { collection: 'meals', id: meal.id, item: { ...meal, chosenBy: me.id } };
      const id = newId();
      return { collection: 'dayPlans', id, item: { id, date, time: '', title, ideaId: key } };
    }))));
    onClose();
  }

  if (!rows.length) {
    return (
      <Dialog title="Plan our days" onClose={onClose}>
        <p>{leftOut.length ? 'There are no free days left for the places you voted for.' : "There's nothing to plan from yet. Vote on some things to do on Places, then try again."}</p>
        <button className="btn primary" onClick={onClose}>OK</button>
      </Dialog>
    );
  }

  return (
    <Dialog title="Here's a plan from your votes" onClose={onClose}>
      <p className="sub">Everyone gets something they love first. Untick anything you don't want.</p>
      <ul className="rows">
        {rows.map(({ key, date, title, why }) => (
          <li key={key}>
            <label className="tick-row">
              <input type="checkbox" checked={!unwanted.includes(key)} onChange={(event) => setUnwanted(event.target.checked ? unwanted.filter((item) => item !== key) : [...unwanted, key])} />
              <span><span className="idea-name">{title}</span><br /><span className="sub">{mediumDate(date)}. {why}</span></span>
            </label>
          </li>
        ))}
      </ul>
      {leftOut.length > 0 && <p>Didn't fit: {leftOut.map((idea) => idea.name).join(', ')}.</p>}
      {!meals.length && <p className="sub">Restaurants are only filled in once someone confirms their kitchen for gluten.</p>}
      <button className="btn primary" disabled={!wanted.length} onClick={use}>Use this plan</button>
      <button className="btn quiet" onClick={onClose}>Cancel</button>
    </Dialog>
  );
}
