import { FormDialog, type Field } from '../../components/FormDialog';
import type { Outing, Person } from '../../data/types';
import { localNow } from '../../lib/dates';
import { rankedIdeas } from '../../lib/ideas';
import { stopOn, tripDates } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';

const MAX_SUGGESTIONS = 6;

interface OutingFormProps {
  person: Person;
  current?: Outing;
  onClose: () => void;
}

/** "Where I'm going". Offers the ideas for the stop we're at, or the first stop before the trip. */
export function OutingForm({ person, current, onClose }: OutingFormProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { date } = localNow();
  const stop = stopOn(trip, date) ?? stopOn(trip, tripDates(trip)?.start ?? '');
  const ideas = stop ? [...rankedIdeas(trip, stop.id, 'todo'), ...rankedIdeas(trip, stop.id, 'food')] : [];

  const fields: Field<'place' | 'backBy'>[] = [
    { name: 'place', label: 'Place', required: 'Type a place first.', suggestions: ideas.slice(0, MAX_SUGGESTIONS).map((idea) => idea.name) },
    { name: 'backBy', label: 'Back by (optional)', type: 'time' },
  ];

  return (
    <FormDialog
      title="Where I'm going"
      fields={fields}
      initial={{ place: current?.place ?? '', backBy: current?.backBy ?? '' }}
      saveLabel="Tell the family"
      onSave={({ place, backBy }) => toast('Family told', store.put('outings', { id: person.id, place, backBy, date }))}
      onDelete={current && (() => toast('Removed', store.remove('outings', person.id)))}
      onClose={onClose}
    />
  );
}
