import { useState } from 'react';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { Stop } from '../../data/types';
import { count } from '../../lib/dates';
import { putStopOnMap } from '../../lib/locate';
import { laterStops, moveRoute } from '../../lib/moveRoute';
import { newId } from '../../lib/newId';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';

type StopField = 'name' | 'arrive' | 'leave' | 'note';
const fields: Field<StopField>[] = [
  { name: 'name', label: 'Place', required: 'Type a place first.' },
  { name: 'arrive', label: 'Arrive', type: 'date' },
  { name: 'leave', label: 'Leave', type: 'date' },
  { name: 'note', label: 'Notes' },
];

export function StopForm({ editor }: { editor: Editor<'stops'> }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { current } = editor;
  const [id] = useState(() => current?.id ?? newId());
  /** undefined until someone ticks or unticks the box. */
  const [moveLater, setMoveLater] = useState<boolean>();

  function stopFrom({ name, arrive, leave, note }: Record<StopField, string>): Stop {
    const stop = { ...current, id, name, arrive, leave, note };
    // A new name is a new place, so forget where the old one was and what its kitchen said.
    if (current && current.name !== name) { delete stop.lat; delete stop.lng; delete stop.gluten; }
    return stop;
  }
  /** Half-typed dates would give odd answers. */
  const later = (values: Record<StopField, string>) => laterStops(trip, current, values.arrive <= values.leave ? stopFrom(values) : { ...stopFrom(values), arrive: '' });

  function save(values: Record<StopField, string>) {
    const stop = stopFrom(values);
    const { changes, movedStops, movedPlans } = moveRoute(trip, current, stop, moveLater ?? later(values).needed);
    const moved = [movedStops && count(movedStops, 'later destination'), movedPlans && count(movedPlans, 'plan')].filter(Boolean).join(' and ');
    toast(`Destination ${current ? 'saved' : 'added'}${moved && `. ${moved} moved too`}`, store.change(changes));
    void putStopOnMap(store, stop);
  }

  return (
    <FormDialog
      title={current ? 'Edit destination' : 'Add a destination'}
      fields={fields}
      initial={{ name: '', arrive: '', leave: '', note: '', ...current }}
      saveLabel={current ? 'Save destination' : 'Add destination'}
      check={({ arrive, leave }) => {
        if (!arrive !== !leave) return 'Set both dates, or leave both empty.';
        if (leave < arrive) return 'The leave date is before the arrive date.';
      }}
      extra={(values) => {
        const { stops, days, needed } = later(values);
        return stops.length > 0 && (
          <label className="tick-row">
            <input type="checkbox" checked={moveLater ?? needed} onChange={(event) => setMoveLater(event.target.checked)} />
            <span>
              Move {stops.map((stop) => stop.name).join(' and ')} {count(Math.abs(days), 'day')} {days > 0 ? 'later' : 'earlier'}, with everything planned there
            </span>
          </label>
        );
      }}
      onSave={save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
