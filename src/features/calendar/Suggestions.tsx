import type { IdeaKind } from '../../data/types';
import { addedIdeas, generalIdeasAt, isSaved, kindsFor, placesFor, stayIdea, type Place } from '../../lib/guide';
import { stopOn } from '../../lib/itinerary';
import { optionsOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { PlaceRow } from '../guide/PlaceRow';
import { useGuide } from '../guide/useGuide';

const headings: Record<IdeaKind, string> = { todo: 'Things to do', food: 'Places to eat' };

interface SuggestionsProps {
  /** What it's for. Its day decides the place, and its time the order. */
  entry: Entry;
  onChoose: (place: Place) => void;
  /** Shows everything we know about a place. */
  onOpen: (place: Place) => void;
}

/** Everything we could do at a time and place, best first. Where nothing is researched, a few ideas that work anywhere. */
export function Suggestions({ entry, onChoose, onOpen }: SuggestionsProps) {
  const trip = useTrip();
  const gaps = useGuide().flatMap((day) => day.gaps);
  const stop = stopOn(trip, entry.date);
  const picks = gaps.find((gap) => gap.entry.id === entry.id)?.picks ?? [];
  /** Already the guide's idea for some other slot. */
  const promised = new Set(gaps.filter((gap) => gap.entry.id !== entry.id).map((gap) => gap.picks[0]?.name));
  const taken = new Set(optionsOf(trip, entry.id).map(({ id }) => id));
  const added = addedIdeas(trip);
  const isNew = (place: Place) => !(isSaved(place) && taken.has(place.id));
  const statusOf = (place: Place) => (isSaved(place) ? added.get(place.id) : undefined);
  const spokenFor = (place: Place) => (statusOf(place) ? 2 : promised.has(place.name) ? 1 : 0);
  const rank = (place: Place) => { const index = picks.findIndex((pick) => pick.name === place.name); return index < 0 ? picks.length : index; };

  // The guide's picks, then places that aren't spoken for, then what's already on the calendar.
  const placesOf = (kind: IdeaKind) => (stop ? placesFor(trip, stop, { kind: kind === 'food' ? 'dinner' : 'activity', time: entry.slot.time }) : [])
    .filter(isNew)
    .sort((a, b) => rank(a) - rank(b) || spokenFor(a) - spokenFor(b));

  const renderList = (places: Place[]) => (
    <ul className="places">
      {places.map((place) => (
        <PlaceRow key={isSaved(place) ? place.id : place.name} place={place} status={statusOf(place)} onOpen={() => onOpen(place)}>
          <button type="button" className="btn" aria-label={`Choose ${place.name}`} onClick={() => onChoose(place)}>Choose</button>
        </PlaceRow>
      ))}
    </ul>
  );

  return (
    <div className="suggested">
      {kindsFor(entry.slot).map((kind) => {
        const places = placesOf(kind);
        const others = (kind === 'food' ? (stop ? [stayIdea(trip, stop)] : []) : places.length ? [] : generalIdeasAt(stop?.id ?? '')).filter(isNew);
        if (!places.length && !others.length) return null;
        return (
          <section key={kind}>
            <h3>{headings[kind]}{stop && places.length > 0 && ` in ${stop.name}`}</h3>
            {kind === 'todo' && !places.length && <p className="sub">{stop ? `Nothing is researched for ${stop.name} yet. These work anywhere.` : 'These work anywhere.'}</p>}
            {kind === 'food' ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
            {others.length > 0 && renderList(others)}
          </section>
        );
      })}
    </div>
  );
}
