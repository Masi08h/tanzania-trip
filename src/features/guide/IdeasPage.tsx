import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import type { SlotKind } from '../../data/types';
import { addedIdeas, bestTimes, isSaved, placesFor, type Place } from '../../lib/guide';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { AddToDayForm } from '../ideas/AddToDayForm';
import { SuggestionRow } from '../ideas/SuggestionRow';
import { useHere } from '../where/HereProvider';
import { AboutPlace } from './AboutPlace';

const sections: { kind: SlotKind; title: string }[] = [{ kind: 'activity', title: 'Things to do' }, { kind: 'dinner', title: 'Places to eat' }];

/** The guide to where we are: what it's like, what to do and where to eat. */
export function IdeasPage() {
  const trip = useTrip();
  const { stop } = useHere();
  const [suggesting, setSuggesting] = useState<Place>();
  const where = addedIdeas(trip);

  const renderList = (places: Place[]) => (
    <ul className="rows">
      {places.map((place) => {
        const status = isSaved(place) ? where.get(place.id) : undefined;
        return (
          <SuggestionRow key={isSaved(place) ? place.id : place.name} suggestion={place} stop={stop} best={bestTimes(place)} status={status}>
            <button className="btn" aria-label={`Suggest ${place.name} for a day`} onClick={() => setSuggesting(place)}>Suggest</button>
          </SuggestionRow>
        );
      })}
    </ul>
  );

  return (
    <>
      <Screen title={stop?.name ?? 'Ideas'} page="Ideas" titleHref={stop && '#where/ideas'} photo={photoForPlace(stop?.name) ?? photos.sunrise} back="#home">
        <AboutPlace stop={stop} />
        {stop && sections.map(({ kind, title }) => {
          const places = placesFor(trip, stop, { kind, time: '' });
          return (
            <Card key={kind} title={title}>
              {!places.length ? <p>{kind === 'dinner' ? "No restaurants here yet. You'll mostly eat where you're staying." : 'Nothing here yet. Suggest something on the calendar and it shows up here.'}</p>
                : kind === 'dinner' ? <FilteredFood places={places}>{renderList}</FilteredFood> : renderList(places)}
            </Card>
          );
        })}
      </Screen>
      {suggesting && <AddToDayForm place={suggesting} stop={stop} onClose={() => setSuggesting(undefined)} />}
    </>
  );
}
