import { FormDialog, type Field } from '../../components/FormDialog';
import { minutesOf, timeOf } from '../../lib/dates';
import { endOf, isFree, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

type SlotField = 'title' | 'date' | 'time' | 'end';

/** Moves something on the calendar, or changes how long it lasts. Its time is left to a vote once others have a say in it. */
export function SlotForm({ entry, onSaved, onClose }: { entry: Entry; onSaved: (slot: Entry['slot']) => void; onClose: () => void }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { me } = useMe();
  const { slot, time } = entry;
  const isFixed = slot.choice?.ideaId === '';
  const canMove = !time || isFixed || isFree(trip, slot, me?.id);

  const fields: Field<SlotField>[] = [
    ...(isFixed ? [{ name: 'title', label: 'What is it?', required: 'Type a name first.' } satisfies Field<SlotField>] : []),
    { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
    ...(canMove ? [{ name: 'time', label: 'Starts', type: 'time' } satisfies Field<SlotField>] : []),
    { name: 'end', label: 'Ends', type: 'time' },
  ];

  function save({ title, date, time: starts, end }: Record<SlotField, string>) {
    const { length, ...rest } = slot;
    const changed = { ...rest, title, date, time: starts, ...(starts && end ? { length: minutesOf(end) - minutesOf(starts) } : length ? { length } : {}) };
    toast('Saved', store.put('slots', changed));
    onSaved(changed);
  }

  return (
    <FormDialog
      title={`Move ${entry.title}`}
      fields={fields}
      initial={{ title: slot.title, date: slot.date, time, end: time && (endOf(entry) === '24:00' ? timeOf(24 * 60 - 1) : endOf(entry)) }}
      saveLabel="Save"
      check={({ time: starts, end }) => (starts && end && minutesOf(end) <= minutesOf(starts) ? 'It has to end after it starts.' : undefined)}
      onSave={save}
      onClose={onClose}
    >
      {!canMove && <p className="sub">It starts at {time}. To change that, suggest another time and everyone votes.</p>}
    </FormDialog>
  );
}
