import { FormDialog, type Field } from '../../components/FormDialog';
import type { useEditor } from '../../state/useEditor';

const fields: Field<'name' | 'arrive' | 'leave' | 'note'>[] = [
  { name: 'name', label: 'Place', required: 'Type a place first.' },
  { name: 'arrive', label: 'Arrive', type: 'date' },
  { name: 'leave', label: 'Leave', type: 'date' },
  { name: 'note', label: 'Notes' },
];

export function StopForm({ editor }: { editor: ReturnType<typeof useEditor<'stops'>> }) {
  return (
    <FormDialog
      title={editor.current ? 'Edit stop' : 'Add a stop'}
      fields={fields}
      initial={editor.current ?? { name: '', arrive: '', leave: '', note: '' }}
      saveLabel={editor.current ? 'Save stop' : 'Add stop'}
      check={({ arrive, leave }) => {
        if (!arrive !== !leave) return 'Set both dates, or leave both empty.';
        if (leave < arrive) return 'The leave date is before the arrive date.';
      }}
      onSave={editor.save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
