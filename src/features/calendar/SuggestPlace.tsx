import { useState, type FormEvent, type ReactNode } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Idea } from '../../data/types';
import { localNow, onDay } from '../../lib/dates';
import { asIdea, isSaved, kindFor, placesFor, stayIdea, type Place } from '../../lib/guide';
import { stopOn } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { optionsOf, suggestPlace, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { PlaceDetails } from '../guide/PlaceDetails';
import { PlaceRow } from '../guide/PlaceRow';
import { useGuide } from '../guide/useGuide';
import { isAlone, useSuggest } from '../guide/useSuggest';
import { useMe } from '../people/MeProvider';

/** How many ideas to start with. */
const SHORT_LIST = 3;

interface SuggestPlaceProps {
  entry: Entry;
  closeLabel: string;
  onClose: () => void;
  /** After a suggestion. */
  onDone: () => void;
  children?: ReactNode;
}

/** Offers places for a slot, starting with the guide's picks, or takes anything typed in. */
export function SuggestPlace({ entry, closeLabel, onClose, onDone, children }: SuggestPlaceProps) {
  const trip = useTrip();
  const { asMe } = useMe();
  const suggest = useSuggest();
  const picks = useGuide().flatMap(({ gaps }) => gaps).find((gap) => gap.entry.id === entry.id)?.picks ?? [];
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [viewing, setViewing] = useState<Place>();

  const isFood = kindFor(entry) === 'food';
  const stop = stopOn(trip, entry.date);
  const taken = new Set(optionsOf(trip, entry.id).map(({ id }) => id));
  const stay = isFood && stop && !taken.has(`${stop.id}:stay`) ? stayIdea(trip, stop) : undefined;
  const rank = (place: Place) => { const index = picks.findIndex((pick) => pick.name === place.name); return index < 0 ? Infinity : index; };
  const places = (stop ? placesFor(trip, stop, entry.slot) : [])
    .filter((place) => !(isSaved(place) && taken.has(place.id)))
    .map((place, index) => ({ place, index }))
    .sort((a, b) => (rank(a.place) === rank(b.place) ? a.index - b.index : rank(a.place) - rank(b.place)))
    .map(({ place }) => place);

  const add = (toIdea: (by: string) => Idea) => asMe((me) => {
    const idea = toIdea(me.id);
    suggest(suggestPlace(trip, entry.slot, idea, me.id), `${idea.name} suggested`, stop);
    onDone();
  });
  const addPlace = (place: Place) => add((by) => asIdea(place, stop!.id, by));

  function submit(event: FormEvent) {
    event.preventDefault();
    const typed = name.trim();
    if (!typed) return setError('Type a place first.');
    const known = places.find((place) => place.name.toLowerCase() === typed.toLowerCase());
    if (known) return addPlace(known);
    add((addedBy) => ({ id: newId(), stopId: stop?.id ?? '', kind: kindFor(entry), name: typed, note: '', price: '', link: '', addedBy }));
  }

  const renderList = (all: Place[]) => (
    <>
      <ul className="places">
        {(showAll ? all : all.slice(0, SHORT_LIST)).map((place) => (
          <PlaceRow key={isSaved(place) ? place.id : place.name} place={place} onOpen={() => setViewing(place)}>
            <button className="btn" aria-label={`Suggest ${place.name}`} onClick={() => addPlace(place)}>Suggest</button>
          </PlaceRow>
        ))}
      </ul>
      {!showAll && all.length > SHORT_LIST && <button className="btn quiet" onClick={() => setShowAll(true)}>Show {all.length - SHORT_LIST} more</button>}
    </>
  );

  if (viewing) return <PlaceDetails place={viewing} stop={stop} suggestLabel="Suggest it" onSuggest={() => addPlace(viewing)} onClose={() => setViewing(undefined)} />;

  return (
    <Dialog title={`${entry.label}, ${onDay(entry.date, localNow().date)}`} onClose={onClose}>
      {places.length > 0 && <p>Ideas for {stop!.name}. {isAlone(trip) ? 'Pick one to add it.' : 'Suggest one and everyone votes.'}</p>}
      {isFood ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
      {stay && <button className="btn" onClick={() => addPlace(stay)}>{stay.name}</button>}
      <form className="form" onSubmit={submit} noValidate>
        <label className="form-label">
          {places.length > 0 ? 'Or your own idea' : 'Your own idea'}
          <span className="with-button">
            <input className="field" name="place" autoComplete="off" value={name} onChange={(event) => { setName(event.target.value); setError(''); }} />
            <button className="btn">Suggest</button>
          </span>
        </label>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
      {children}
      <button className="btn quiet" onClick={onClose}>{closeLabel}</button>
    </Dialog>
  );
}
