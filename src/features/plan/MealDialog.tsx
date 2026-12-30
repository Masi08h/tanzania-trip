import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import type { Suggestion } from '../../data/suggestions';
import type { Meal, MealSlot, Stop } from '../../data/types';
import { count, longDate } from '../../lib/dates';
import { itemFor } from '../../lib/calendarFile';
import { glutenFree } from '../../lib/gluten';
import { ideaFrom, rankedIdeas } from '../../lib/ideas';
import { newSuggestions } from '../../lib/suggestions';
import { putIdeaOnMap } from '../../lib/locate';
import { eventsOn, mealId, mealSlots, stopOn } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { GlutenFilter, useGlutenFilter } from '../gluten/GlutenFilter';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { SuggestionRow } from '../ideas/SuggestionRow';
import { useMe } from '../people/MeProvider';
import { AddToCalendar } from './AddToCalendar';
import { Coming } from './Coming';

interface MealDialogProps {
  date: string;
  slot: MealSlot;
  onClose: () => void;
}

/** Picks a meal from the destination's restaurants, most loved first, or anything typed in. */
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
  const [onlyGlutenFree] = useGlutenFilter();
  const filter = <T extends { gluten?: Suggestion['gluten'] | Stop['gluten'] }>(places: T[]) => (onlyGlutenFree ? glutenFree(places) : places);
  const all = stop ? rankedIdeas(trip, stop.id, 'food') : [];
  const ideas = filter(all);
  const suggestions = stop ? filter(newSuggestions(trip, stop, 'food')) : [];
  const event = chosen && eventsOn(trip, date).find((item) => item.meal?.id === id);

  function pick(title: string, from: Partial<Pick<Meal, 'ideaId' | 'atStay'>> = {}) {
    asMe((me) => toast(`${label} picked`, store.put('meals', { id, date, slot, title, ideaId: '', ...from, chosenBy: me.id })));
    onClose();
  }

  /** Adds the suggestion to our places too, so it keeps its link and can be voted on. */
  function pickSuggestion(suggestion: Suggestion) {
    asMe((me) => {
      const idea = ideaFrom(suggestion, stop!.id, me.id);
      const undo = store.change([
        { collection: 'ideas', id: idea.id, item: idea },
        { collection: 'meals', id, item: { id, date, slot, title: idea.name, ideaId: idea.id, chosenBy: me.id } },
      ]);
      toast(`${label} picked`, undo);
      void putIdeaOnMap(store, idea, stop);
    });
    onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (!other.trim()) return setError('Type a place first.');
    pick(other.trim());
  }

  return (
    <Dialog title={`${label}, ${longDate(date)}`} onClose={onClose}>
      {event && <Coming eventId={id} />}
      {stop && <GlutenFilter />}
      {ideas.map((idea) => (
        <button key={idea.id} className={`btn wide ${chosen?.ideaId === idea.id ? 'on' : ''}`} onClick={() => pick(idea.name, { ideaId: idea.id })}>
          <span className="meal-option">{idea.name}<GlutenLabel place={idea} /></span>
          <span>{count(idea.lovers.length + idea.happy.length, 'vote')}</span>
        </button>
      ))}
      {!ideas.length && <p className="sub">{!stop ? 'No destination on this day.' : all.length ? 'None of our places are known to have gluten-free food.' : `No places to eat in ${stop.name} yet.`}</p>}
      {stop && (
        <button className={`btn wide ${chosen?.atStay ? 'on' : ''}`} onClick={() => pick("Eat where we're staying", { atStay: true })}>
          <span className="meal-option">Eat where we're staying<GlutenLabel place={stop} /></span>
        </button>
      )}
      {stop && suggestions.length > 0 && (
        <More label={`Suggestions for ${stop.name} (${suggestions.length})`}>
          <ul className="rows">
            {suggestions.map((item) => (
              <SuggestionRow key={item.name} suggestion={item} stop={stop}>
                <button className="btn" aria-label={`Pick ${item.name}`} onClick={() => pickSuggestion(item)}>Pick</button>
              </SuggestionRow>
            ))}
          </ul>
        </More>
      )}
      <form className="form" onSubmit={submit} noValidate>
        <label className="form-label">
          Somewhere else
          <input className="field" name="other" autoComplete="off" value={other} onChange={(event) => { setOther(event.target.value); setError(''); }} />
        </label>
        {error && <p role="alert" className="error">{error}</p>}
        <button className="btn primary">Pick this place</button>
      </form>
      {event && <More label="Add to calendar"><AddToCalendar items={[itemFor(event, date, stop)]} name={event.title} /></More>}
      <div className="form-end">
        <button className="btn quiet" onClick={onClose}>Cancel</button>
        {chosen && <button className="btn quiet" onClick={() => { toast(`${label} cleared`, store.remove('meals', id)); onClose(); }}>Clear {label.toLowerCase()}</button>}
      </div>
    </Dialog>
  );
}
