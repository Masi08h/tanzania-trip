import { useState } from 'react';
import { Choices } from '../../components/Choices';
import { FormDialog, type Field } from '../../components/FormDialog';
import type { IdeaKind, Stop } from '../../data/types';
import { webLink } from '../../lib/ideas';
import type { Editor } from '../../state/useEditor';
import { ideaKinds } from './ideaKinds';

type IdeaField = 'name' | 'stopId' | 'note' | 'price' | 'link';
const blank: Record<IdeaField, string> = { name: '', stopId: '', note: '', price: '', link: '' };

/** `editor.preset` must hold the stop and the person adding the idea. */
export function IdeaForm({ editor, stops }: { editor: Editor<'ideas'>; stops: Stop[] }) {
  const [kind, setKind] = useState<IdeaKind>(editor.current?.kind ?? editor.preset?.kind ?? 'food');
  const addedBy = editor.current?.addedBy ?? editor.preset?.addedBy ?? '';
  const fields: Field<IdeaField>[] = [
    { name: 'name', label: 'Name', required: 'Type a name first.' },
    { name: 'stopId', label: 'Stop', options: stops.map((stop) => ({ value: stop.id, label: stop.name })) },
    { name: 'note', label: 'Note (optional)' },
    { name: 'price', label: 'Rough price (optional)' },
    { name: 'link', label: 'Link (optional)' },
  ];

  return (
    <FormDialog
      title={editor.current ? 'Edit idea' : 'Add an idea'}
      fields={fields}
      initial={{ ...blank, ...(editor.current ?? editor.preset) }}
      saveLabel={editor.current ? 'Save idea' : 'Add idea'}
      check={({ link }) => (webLink(link) === null ? "That link doesn't look right. Copy the whole address." : undefined)}
      onSave={(values) => editor.save({ ...values, link: webLink(values.link) ?? '', kind, addedBy })}
      onDelete={editor.remove}
      onClose={editor.close}
    >
      <Choices label="Type of idea" value={kind} options={ideaKinds} onChange={setKind} />
    </FormDialog>
  );
}
