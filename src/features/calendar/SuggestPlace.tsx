import { useState, type FormEvent, type ReactNode } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Idea } from '../../data/types';
import { localNow, onDay } from '../../lib/dates';
import { addedIdeas, asIdea, isSaved, kindFor, placesFor, stayIdea, type Place } from '../../lib/guide';
import { stopOn } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { decidePlace, optionsOf, suggestPlace, type Entry } from '../../lib/slots';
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
  /** If it isn't the slot's own name and date. */
  title?: string;
  /** Whether to offer food, when that isn't clear from the slot. */
  isFood?: boolean;
  /** True to put it straight on the calendar, without a vote. */
  isDecided?: boolean;
  /** A last check before anything is suggested. Returns what's wrong, if something is. */
  check?: () => string | undefined;
  /** Shown above the ideas. */
  intro?: ReactNode;
  children?: ReactNode;
}

/** Offers places for a slot, starting with the guide's picks, or takes anything typed in. */
export function SuggestPlace({ entry, closeLabel, onClose, onDone, title, isFood = kindFor(entry) === 'food', isDecided, check, intro, children }: SuggestPlaceProps) {
  const trip = useTrip();
  const { asMe } = useMe();
  const suggest = useSuggest();
  const gaps = useGuide().flatMap((day) => day.gaps);
  const picks = gaps.find((gap) => gap.entry.id === entry.id)?.picks ?? [];
  /** Already the guide's idea for some other slot. */
  const promised = new Set(gaps.filter((gap) => gap.entry.id !== entry.id).map((gap) => gap.picks[0]?.name));
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);
  const [viewing, setViewing] = useState<Place>();

  const stop = stopOn(trip, entry.date);
  const taken = new Set(optionsOf(trip, entry.id).map(({ id }) => id));
  const stay = isFood && stop && !taken.has(`${stop.id}:stay`) ? stayIdea(trip, stop) : undefined;
  const added = addedIdeas(trip);
  const statusOf = (place: Place) => (isSaved(place) ? added.get(place.id) : undefined);
  const spokenFor = (place: Place) => (statusOf(place) ? 2 : promised.has(place.name) ? 1 : 0);
  const rank = (place: Place) => { const index = picks.findIndex((pick) => pick.name === place.name); return index < 0 ? Infinity : index; };
  const places = (stop ? placesFor(trip, stop, { kind: isFood ? 'dinner' : 'activity', time: entry.slot.time }) : [])
    .filter((place) => !(isSaved(place) && taken.has(place.id)))
    .map((place, index) => ({ place, index }))
    // The guide's picks, then places that aren't spoken for, then what's already on the calendar.
    .sort((a, b) => (rank(a.place) === rank(b.place) ? spokenFor(a.place) - spokenFor(b.place) || a.index - b.index : rank(a.place) - rank(b.place)))
    .map(({ place }) => place);

  function add(toIdea: (by: string) => Idea) {
    const problem = check?.();
    if (problem) return setError(problem);
    asMe((me) => {
      const idea = toIdea(me.id);
      suggest((isDecided ? decidePlace : suggestPlace)(trip, entry.slot, idea, me.id), isDecided ? 'Added to the calendar' : `${idea.name} suggested`, stop);
      onDone();
    });
  }
  const addPlace = (place: Place) => add((by) => asIdea(place, stop!.id, by));

  function submit(event: FormEvent) {
    event.preventDefault();
    const typed = name.trim();
    if (!typed) return setError('Type a place first.');
    const known = places.find((place) => place.name.toLowerCase() === typed.toLowerCase());
    if (known) return addPlace(known);
    // Something fixed, such as a flight, isn't a place anyone could suggest again.
    if (isDecided) {
      const problem = check?.();
      if (problem) return setError(problem);
      suggest([{ collection: 'slots', id: entry.slot.id, item: { ...entry.slot, title: typed, choice: { ideaId: '' } } }], 'Added to the calendar');
      return onDone();
    }
    add((addedBy) => ({ id: newId(), stopId: stop?.id ?? '', kind: isFood ? 'food' : 'todo', name: typed, note: '', price: '', link: '', addedBy }));
  }

  const verb = isDecided || isAlone(trip) ? 'Add' : 'Suggest';

  const renderList = (all: Place[]) => (
    <>
      <ul className="places">
        {(showAll ? all : all.slice(0, SHORT_LIST)).map((place) => (
          <PlaceRow key={isSaved(place) ? place.id : place.name} place={place} status={statusOf(place)} onOpen={() => setViewing(place)}>
            <button className="btn" aria-label={`${verb} ${place.name}`} onClick={() => addPlace(place)}>{verb}</button>
          </PlaceRow>
        ))}
      </ul>
      {!showAll && all.length > SHORT_LIST && <button className="btn quiet" onClick={() => setShowAll(true)}>Show {all.length - SHORT_LIST} more</button>}
    </>
  );

  if (viewing) return <PlaceDetails place={viewing} stop={stop} suggestLabel={`${verb} it`} onSuggest={() => addPlace(viewing)} onClose={() => setViewing(undefined)} />;

  return (
    <Dialog title={title ?? `${entry.label}, ${onDay(entry.date, localNow().date)}`} startAtTitle={intro !== undefined} onClose={onClose}>
      {intro}
      {places.length > 0 && <p>Ideas for {stop!.name}. {verb === 'Add' ? 'Pick one to add it.' : 'Suggest one and everyone votes.'}</p>}
      {isFood ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
      {stay && <button className="btn" onClick={() => addPlace(stay)}>{stay.name}</button>}
      <form className="form" onSubmit={submit} noValidate>
        <label className="form-label">
          {places.length > 0 ? 'Or your own idea' : 'Your own idea'}
          <span className="with-button">
            <input className="field" name="place" autoComplete="off" value={name} onChange={(event) => { setName(event.target.value); setError(''); }} />
            <button className="btn">{verb}</button>
          </span>
        </label>
        {error && <p role="alert" className="error">{error}</p>}
      </form>
      {children}
      <button className="btn quiet" onClick={onClose}>{closeLabel}</button>
    </Dialog>
  );
}
