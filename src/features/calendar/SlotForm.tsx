import { useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { Slot } from '../../data/types';
import { shortDate } from '../../lib/dates';
import { dailySlots } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';

type SlotField = 'title' | 'date' | 'time';
type Mode = 'vote' | 'decided';
const modes: { value: Mode; label: string }[] = [{ value: 'vote', label: 'Vote on what to do' }, { value: 'decided', label: 'Already decided' }];

interface SlotFormProps {
  /** The slot to change, or nothing to add one. */
  current?: Slot;
  date: string;
  time: string;
  onSaved: (slot: Slot) => void;
  onClose: () => void;
}

/** Adds a time to fill, or something that's already fixed, such as a flight. Also moves or renames one. */
export function SlotForm({ current, date, time, onSaved, onClose }: SlotFormProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>('vote');
  const isActivity = !current || current.kind === 'activity';
  const removed = current ? [] : trip.slots.filter((slot) => slot.off && slot.date === date);

  const fields: Field<SlotField>[] = [
    ...(isActivity ? [{ name: 'title', label: mode === 'vote' && !current ? 'What to call it, such as Friday afternoon' : 'What is it?', required: 'Type a name first.' } satisfies Field<SlotField>] : []),
    { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
    { name: 'time', label: 'Time (optional)', type: 'time' },
  ];

  function save(values: Record<SlotField, string>) {
    const slot: Slot = { ...(current ?? { id: newId(), kind: 'activity', ...(mode === 'decided' && { choice: { ideaId: '' } }) }), ...values };
    toast(current ? 'Saved' : `Added to ${shortDate(slot.date)}`, store.put('slots', slot));
    onSaved(slot);
  }

  return (
    <FormDialog
      title={current ? 'Change this' : 'Add to the calendar'}
      fields={fields}
      initial={{ title: current?.title ?? '', date: current?.date ?? date, time: current?.time || time }}
      saveLabel={current ? 'Save' : 'Add'}
      onSave={save}
      onClose={onClose}
    >
      {!current && <Choices label="How it's decided" value={mode} options={modes} onChange={setMode} />}
      {removed.map((slot) => {
        const label = dailySlots.find(({ kind }) => kind === slot.kind)!.label;
        return <button key={slot.id} type="button" className="btn" onClick={() => { toast(`${label} is back`, store.remove('slots', slot.id)); onClose(); }}>Put {label.toLowerCase()} back</button>;
      })}
    </FormDialog>
  );
}
