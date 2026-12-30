import { useId, useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { Suggestion } from '../../data/suggestions';
import type { IdeaKind, Stop } from '../../data/types';
import { webLink } from '../../lib/ideas';
import { suggestionsFor } from '../../lib/suggestions';
import { useTrip } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';
import { ideaKinds } from './ideaKinds';
import { SuggestionList } from './SuggestionList';

type IdeaField = 'name' | 'note' | 'price' | 'link';
const blank: Record<IdeaField, string> = { name: '', note: '', price: '', link: '' };
const fields: Field<IdeaField>[] = [
  { name: 'name', label: 'Name', required: 'Type a name first.' },
  { name: 'note', label: 'Note (optional)' },
  { name: 'price', label: 'Rough price (optional)' },
  { name: 'link', label: 'Link (optional)' },
];

/** `editor.preset` must hold the stop and the person adding the idea. */
export function IdeaForm({ editor, stops }: { editor: Editor<'ideas'>; stops: Stop[] }) {
  const trip = useTrip();
  const stopFieldId = useId();
  const start = editor.current ?? editor.preset;
  const [kind, setKind] = useState<IdeaKind>(start?.kind ?? 'food');
  const [stopId, setStopId] = useState(start?.stopId ?? '');
  const addedBy = start?.addedBy ?? '';

  const stop = stops.find((item) => item.id === stopId);
  const suggestions = stop && !editor.current ? suggestionsFor(trip, stop, kind) : [];

  function addSuggestion({ name, note, price, link }: Suggestion) {
    editor.save({ name, note, price, link, kind, stopId, addedBy });
    editor.close();
  }

  return (
    <FormDialog
      title={editor.current ? 'Edit idea' : 'Add an idea'}
      fields={fields}
      initial={{ ...blank, ...start }}
      saveLabel={editor.current ? 'Save idea' : 'Add idea'}
      check={({ link }) => (webLink(link) === null ? "That link doesn't look right. Copy the whole address." : undefined)}
      onSave={(values) => editor.save({ ...values, link: webLink(values.link) ?? '', kind, stopId, addedBy })}
      onDelete={editor.remove}
      onClose={editor.close}
    >
      <Choices label="Type of idea" value={kind} options={ideaKinds} onChange={setKind} />
      <div className="form-label">
        <label htmlFor={stopFieldId}>Stop</label>
        <select id={stopFieldId} className="field" value={stopId} onChange={(event) => setStopId(event.target.value)}>
          {stops.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
      {stop && <SuggestionList stopName={stop.name} suggestions={suggestions} action="Add" onPick={addSuggestion} />}
      {suggestions.length > 0 && <h3>Or add your own</h3>}
    </FormDialog>
  );
}
