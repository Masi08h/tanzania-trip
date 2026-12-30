import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import type { SlotKind } from '../../data/types';
import { addedIdeas, isSaved, placesFor, type Place } from '../../lib/guide';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { AddToDayForm } from '../ideas/AddToDayForm';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { useHere } from '../where/HereProvider';
import { AboutPlace } from './AboutPlace';
import { PlaceDetails } from './PlaceDetails';
import { PlaceList } from './PlaceList';
import { PlaceRow } from './PlaceRow';

const sections: { kind: SlotKind; title: string; empty: string }[] = [
  { kind: 'activity', title: 'Things to do', empty: 'Nothing here yet. Suggest something on the calendar and it shows up here.' },
  { kind: 'dinner', title: 'Places to eat', empty: "No restaurants here yet. You'll mostly eat where you're staying." },
];

/** The guide to where we are: what it's like, what to do and where to eat. */
export function IdeasPage() {
  const trip = useTrip();
  const { stop } = useHere();
  const [open, setOpen] = useState<Place>();
  const [isSuggesting, setIsSuggesting] = useState(false);
  const where = addedIdeas(trip);
  const close = () => { setOpen(undefined); setIsSuggesting(false); };

  const renderList = (places: Place[]) => (
    <PlaceList places={places}>
      {(place, key) => <PlaceRow key={key} place={place} stop={stop} status={isSaved(place) ? where.get(place.id) : undefined} onOpen={() => setOpen(place)} />}
    </PlaceList>
  );

  return (
    <>
      <Screen back="#calendar" title={stop?.name ?? 'Ideas'} page={stop && 'Ideas'} titleHref={stop && '#where/ideas'} photo={photoForPlace(stop?.name) ?? photos.sunrise}>
        {!stop && (
          <Card title="No places yet">
            <p>Add where you're staying, and ideas for what to do there show up here.</p>
            <a className="btn primary" href="#trip">Add places and dates</a>
          </Card>
        )}
        <AboutPlace stop={stop} />
        {stop && sections.map(({ kind, title, empty }) => {
          const places = placesFor(trip, stop, { kind, time: '' });
          return (
            <Card key={kind} title={title}>
              {!places.length ? <p>{empty}</p> : kind === 'dinner' ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
            </Card>
          );
        })}
      </Screen>
      {open && (isSuggesting ? <AddToDayForm place={open} stop={stop} onClose={close} />
        : isSaved(open) ? <IdeaSheet ideaId={open.id} onClose={close} />
        : <PlaceDetails place={open} stop={stop} suggestLabel="Suggest it for a day" onSuggest={() => setIsSuggesting(true)} onClose={close} />)}
    </>
  );
}
