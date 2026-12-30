import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Suggestion } from '../../data/suggestions';
import type { MealSlot } from '../../data/types';
import { count, longDate } from '../../lib/dates';
import { rankedIdeas } from '../../lib/ideas';
import { suggestionsFor } from '../../lib/suggestions';
import { putIdeaOnMap } from '../../lib/locate';
import { mealId, mealSlots, stopOn } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { newId } from '../../lib/newId';
import { SuggestionList } from '../ideas/SuggestionList';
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

  /** Adds the suggestion to the stop's food ideas too, so it keeps its link and can be voted on. */
  function chooseSuggestion({ name, note, price, link, at }: Suggestion) {
    asMe((me) => {
      const idea = { id: newId(), stopId: stop!.id, kind: 'food' as const, name, note, price, link, addedBy: me.id, ...(at && { lat: at[0], lng: at[1] }) };
      const undoIdea = store.put('ideas', idea);
      const undoMeal = store.put('meals', { id, date, slot, title: name, ideaId: idea.id, chosenBy: me.id });
      toast(`${label} chosen`, () => { undoMeal(); undoIdea(); });
      void putIdeaOnMap(store, idea, stop);
    });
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
      {!ideas.length && <p className="sub">{stop ? `No food ideas for ${stop.name} yet.` : 'No stop on this day.'}</p>}
      <button className="btn wide" onClick={() => choose('At our stay')}>At our stay</button>
      {stop && <SuggestionList stopName={stop.name} suggestions={suggestionsFor(trip, stop, 'food')} action="Choose" onPick={chooseSuggestion} />}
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
