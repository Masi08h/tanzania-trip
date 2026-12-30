import type { IdeaKind } from '../../data/types';
import { addedIdeas, generalIdeasAt, isSaved, kindsFor, placesFor, stayIdea, type Place } from '../../lib/guide';
import { stopOn } from '../../lib/itinerary';
import { optionsOf, type Entry } from '../../lib/slots';
import { keyOf } from '../../lib/suggestions';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { PlaceList } from '../guide/PlaceList';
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
  const taken = new Set(optionsOf(trip, entry.id).map(({ id }) => id));
  const added = addedIdeas(trip);
  const isNew = (place: Place) => !(isSaved(place) && taken.has(place.id));
  const statusOf = (place: Place) => (isSaved(place) ? added.get(place.id) : undefined);
  /** The guide's picks for this slot come first, then the rest, then what's already on the calendar. */
  const order = new Map(picks.map((place, index) => [keyOf(place), index]));
  const rank = (place: Place) => order.get(keyOf(place)) ?? (statusOf(place) ? Infinity : picks.length);

  const placesOf = (kind: IdeaKind) => (stop ? placesFor(trip, stop, { kind: kind === 'food' ? 'dinner' : 'activity', time: entry.slot.time }) : [])
    .filter(isNew)
    .sort((a, b) => (rank(a) === rank(b) ? 0 : rank(a) - rank(b)));

  const renderList = (places: Place[]) => (
    <PlaceList places={places}>
      {(place, key) => (
        <PlaceRow key={key} place={place} stop={stop} status={statusOf(place)} onOpen={() => onOpen(place)}>
          <button type="button" className="btn" aria-label={`Choose ${place.name}`} onClick={() => onChoose(place)}>Choose</button>
        </PlaceRow>
      )}
    </PlaceList>
  );

  return (
    <div className="suggested">
      {kindsFor(entry.slot).map((kind) => {
        const places = placesOf(kind);
        const others = (kind === 'food' ? (stop ? [stayIdea(trip, stop)] : []) : places.length ? [] : generalIdeasAt(stop?.id ?? '')).filter(isNew);
        if (!places.length && !others.length) return null;
        return (
          <section key={kind}>
            <h3>{headings[kind]}</h3>
            {kind === 'todo' && !places.length && <p className="sub">{stop ? `Nothing is researched for ${stop.name} yet. These work anywhere.` : 'These work anywhere.'}</p>}
            {kind === 'food' ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
            {others.length > 0 && renderList(others)}
          </section>
        );
      })}
    </div>
  );
}
