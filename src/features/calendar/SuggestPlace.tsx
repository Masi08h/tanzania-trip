import { useState, type FormEvent } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Suggestion } from '../../data/suggestions';
import type { Idea, Person } from '../../data/types';
import { ideaFrom, rankedIdeas } from '../../lib/ideas';
import { stopOn } from '../../lib/itinerary';
import { putIdeaOnMap } from '../../lib/locate';
import { newId } from '../../lib/newId';
import { optionsOf, type Entry } from '../../lib/slots';
import { newSuggestions } from '../../lib/suggestions';
import { useTrip, useTripStore } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { SuggestionRow } from '../ideas/SuggestionRow';
import { useMe } from '../people/MeProvider';

interface SuggestPlaceProps {
  entry: Entry;
  /** `isNew` is true for a place we haven't saved yet. */
  onSuggest: (idea: Idea, by: Person, isNew: boolean) => void;
  onClose: () => void;
}

/** Finds something for a slot: our own places first, then the researched ones, or anything typed in. */
export function SuggestPlace({ entry, onSuggest, onClose }: SuggestPlaceProps) {
  const trip = useTrip();
  const store = useTripStore();
  const { asMe } = useMe();
  const [name, setName] = useState('');
  const [error, setError] = useState('');

  const kind = entry.kind === 'activity' ? 'todo' : 'food';
  const stop = stopOn(trip, entry.date);
  const taken = new Set(optionsOf(trip, entry.id).map(({ id }) => id));
  const ours = stop ? rankedIdeas(trip, stop.id, kind).filter((idea) => !taken.has(idea.id) && !idea.atStay) : [];
  const places: (Idea | Suggestion)[] = [...ours, ...(stop ? newSuggestions(trip, stop, kind) : [])];
  const stayId = `${stop?.id}:stay`;

  function suggest(place: Idea | Suggestion) {
    if ('id' in place) asMe((me) => onSuggest(place, me, false));
    else asMe((me) => suggestNew(ideaFrom(place, stop!.id, me.id), me));
    onClose();
  }

  function suggestNew(idea: Idea, me: Person) {
    onSuggest(idea, me, true);
    void putIdeaOnMap(store, idea, stop);
  }

  function suggestStay() {
    const saved = trip.ideas.find(({ id }) => id === stayId);
    asMe((me) => onSuggest(saved ?? { id: stayId, stopId: stop!.id, kind: 'food', name: "Eat where we're staying", note: '', price: '', link: '', addedBy: me.id, atStay: true }, me, !saved));
    onClose();
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const typed = name.trim();
    if (!typed) return setError('Type a place first.');
    const known = places.find((place) => place.name.toLowerCase() === typed.toLowerCase());
    if (known) return suggest(known);
    asMe((me) => suggestNew({ id: newId(), stopId: stop?.id ?? '', kind, name: typed, note: '', price: '', link: '', addedBy: me.id }, me));
    onClose();
  }

  const renderList = (shown: typeof places) => (
    <ul className="rows">
      {shown.map((place) => (
        <SuggestionRow key={'id' in place ? place.id : place.name} suggestion={place} stop={stop}>
          <button className="btn" aria-label={`Suggest ${place.name}`} onClick={() => suggest(place)}>Suggest</button>
        </SuggestionRow>
      ))}
    </ul>
  );

  return (
    <Dialog title={`Suggest a place for ${entry.label.toLowerCase()}`} onClose={onClose}>
      <form className="form" onSubmit={submit} noValidate>
        <label className="form-label">
          Your own idea
          <span className="with-button">
            <input className="field" name="place" autoComplete="off" value={name} onChange={(event) => { setName(event.target.value); setError(''); }} />
            <button className="btn">Suggest</button>
          </span>
        </label>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
      {places.length > 0 && <h3>Ideas for {stop!.name}</h3>}
      {kind === 'food' ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
      {kind === 'food' && stop && !taken.has(stayId) && <button className="btn" onClick={suggestStay}>Eat where we're staying</button>}
      <button className="btn quiet" onClick={onClose}>Back</button>
    </Dialog>
  );
}
