import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import type { MealSlot } from '../../data/types';
import { count, longDate } from '../../lib/dates';
import { rankedIdeas } from '../../lib/ideas';
import { mealId, mealSlots, stopOn } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

interface MealDialogProps {
  date: string;
  slot: MealSlot;
  onClose: () => void;
}

/** Chooses a meal from the stop's food ideas, most votes first, or anything typed in. */
export function MealDialog({ date, slot, onClose }: MealDialogProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const [other, setOther] = useState('');
  const [error, setError] = useState('');

  const id = mealId(date, slot);
  const { label } = mealSlots.find((item) => item.slot === slot)!;
  const chosen = trip.meals.find((meal) => meal.id === id);
  const stop = stopOn(trip, date);
  const ideas = stop ? rankedIdeas(trip, stop.id, 'food') : [];

  function choose(title: string, ideaId = '') {
    asMe((me) => toast(`${label} chosen`, store.put('meals', { id, date, slot, title, ideaId, chosenBy: me.id })));
    onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!other.trim()) return setError('Type a place first.');
    choose(other.trim());
  }

  return (
    <Dialog title={`${label}, ${longDate(date)}`} onClose={onClose}>
      {ideas.map((idea) => (
        <button key={idea.id} className={`btn wide ${chosen?.ideaId === idea.id ? 'on' : ''}`} onClick={() => choose(idea.name, idea.id)}>
          <span>{idea.name}</span><span>{count(idea.voters.length, 'vote')}</span>
        </button>
      ))}
      {!ideas.length && <p className="sub">{stop ? `No food ideas for ${stop.name} yet. You can add some on Plan.` : 'No stop on this day.'}</p>}
      <button className="btn wide" onClick={() => choose('At our stay')}>At our stay</button>
      <form className="form" onSubmit={submit} noValidate>
        <label className="form-label">
          Somewhere else
          <input className="field" name="other" autoComplete="off" value={other} onChange={(event) => { setOther(event.target.value); setError(''); }} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn primary">Choose this place</button>
      </form>
      <div className="form-end">
        <button className="btn quiet" onClick={onClose}>Cancel</button>
        {chosen && <button className="btn quiet" onClick={() => { toast(`${label} cleared`, store.remove('meals', id)); onClose(); }}>Clear {label.toLowerCase()}</button>}
      </div>
    </Dialog>
  );
}
