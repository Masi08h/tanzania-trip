import { useId, useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { Suggestion } from '../../data/suggestions';
import type { IdeaKind, Stop } from '../../data/types';
import { webLink } from '../../lib/ideas';
import { putIdeaOnMap } from '../../lib/locate';
import { suggestionsFor } from '../../lib/suggestions';
import { useTrip, useTripStore } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';
import { ideaKinds } from './ideaKinds';
import { SuggestionList } from './SuggestionList';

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
  const trip = useTrip();
  const store = useTripStore();
  const stopFieldId = useId();
  const start = editor.current ?? editor.preset;
  const [kind, setKind] = useState<IdeaKind>(start?.kind ?? 'food');
  const [stopId, setStopId] = useState(start?.stopId ?? '');
  const addedBy = start?.addedBy ?? '';

  const stop = stops.find((item) => item.id === stopId);
  // Suggestions have places of their own, so they don't fit a spot picked on the map.
  const isNewPlace = !editor.current && start?.lat === undefined;
  const suggestions = stop && isNewPlace ? suggestionsFor(trip, stop, kind) : [];

  function save(values: Record<IdeaField, string> & { lat?: number; lng?: number }) {
    const idea = editor.save({ ...values, kind, stopId, addedBy });
    if (!editor.current) void putIdeaOnMap(store, idea, stop);
  }

  function addSuggestion({ name, note, price, link, at }: Suggestion) {
    save({ name, note, price, link, ...(at && { lat: at[0], lng: at[1] }) });
    editor.close();
  }

  return (
    <FormDialog
      title={editor.current ? 'Edit idea' : stop ? `Add an idea in ${stop.name}` : 'Add an idea'}
      fields={fields}
      initial={{ ...blank, ...start }}
      saveLabel={editor.current ? 'Save idea' : 'Add idea'}
      check={({ link }) => (webLink(link) === null ? "That link doesn't look right. Copy the whole address." : undefined)}
      onSave={(values) => save({ ...values, link: webLink(values.link) ?? '' })}
      onDelete={editor.remove}
      onClose={editor.close}
      detailsOpen={editor.current !== undefined}
      details={(
        <div className="form-label">
          <label htmlFor={stopFieldId}>Stop</label>
          <select id={stopFieldId} className="field" value={stopId} onChange={(event) => setStopId(event.target.value)}>
            {stops.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </div>
      )}
    >
      <Choices label="Type of idea" value={kind} options={ideaKinds} onChange={setKind} />
      {stop && <SuggestionList stopName={stop.name} suggestions={suggestions} action="Add" onPick={addSuggestion} />}
      {suggestions.length > 0 && <h3>Or add your own</h3>}
    </FormDialog>
  );
}
