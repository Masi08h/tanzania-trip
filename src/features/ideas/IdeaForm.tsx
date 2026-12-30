import { useId, useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { IdeaKind, Stop } from '../../data/types';
import { webLink } from '../../lib/ideas';
import { putIdeaOnMap } from '../../lib/locate';
import { useTripStore } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';
import { ideaKinds } from './ideaKinds';
import { Suggestions } from './Suggestions';

type IdeaField = 'name' | 'note' | 'price' | 'link';
const blank: Record<IdeaField, string> = { name: '', note: '', price: '', link: '' };
const fields: Field<IdeaField>[] = [
  { name: 'name', label: 'Name', required: 'Type a name first.' },
  { name: 'note', label: 'Note', more: true },
  { name: 'price', label: 'Rough price', more: true },
  { name: 'link', label: 'Link', more: true },
];

/** `editor.preset` must hold the stop and the person adding the idea, and the spot if it was picked on the map. */
export function IdeaForm({ editor, stops }: { editor: Editor<'ideas'>; stops: Stop[] }) {
  const store = useTripStore();
  const stopFieldId = useId();
  const start = editor.current ?? editor.preset;
  const [kind, setKind] = useState<IdeaKind>(start?.kind ?? 'food');
  const [stopId, setStopId] = useState(start?.stopId ?? '');
  const addedBy = start?.addedBy ?? '';

  const stop = stops.find((item) => item.id === stopId);
  const [browsing, setBrowsing] = useState(false);
  // Suggestions have places of their own, so they don't fit a spot picked on the map.
  const canBrowse = stop && !editor.current && start?.lat === undefined;

  function save(values: Record<IdeaField, string> & { lat?: number; lng?: number }) {
    const idea = editor.save({ ...values, kind, stopId, addedBy });
    if (!editor.current) void putIdeaOnMap(store, idea, stop);
  }

  if (browsing && stop) return <Suggestions stop={stop} startKind={kind} addedBy={addedBy} onBack={() => setBrowsing(false)} onClose={editor.close} />;

  return (
    <FormDialog
      title={editor.current ? 'Edit place' : stop ? `Suggest a place in ${stop.name}` : 'Suggest a place'}
      fields={fields}
      initial={{ ...blank, ...start }}
      saveLabel={editor.current ? 'Save place' : 'Add place'}
      check={({ link }) => (webLink(link) === null ? "That link doesn't look right. Copy the whole address." : undefined)}
      onSave={(values) => save({ ...values, link: webLink(values.link) ?? '' })}
      onDelete={editor.remove}
      onClose={editor.close}
      detailsOpen={editor.current !== undefined}
      details={(
        <div className="form-label">
          <label htmlFor={stopFieldId}>Destination</label>
          <select id={stopFieldId} className="field" value={stopId} onChange={(event) => setStopId(event.target.value)}>
            {stops.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      )}
    >
      <Choices label="Type of place" value={kind} options={ideaKinds} onChange={setKind} />
      {canBrowse && <button type="button" className="btn" onClick={() => setBrowsing(true)}>See suggestions for {stop.name}</button>}
    </FormDialog>
  );
}
