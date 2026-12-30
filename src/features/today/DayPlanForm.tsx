import { FormDialog, type Field } from '../../components/FormDialog';
import type { useEditor } from '../../state/useEditor';

const fields: Field<'title' | 'date' | 'time'>[] = [
  { name: 'title', label: 'What are we doing?', required: 'Type a plan first.' },
  { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
  { name: 'time', label: 'Time', type: 'time' },
];

export function DayPlanForm({ editor, day }: { editor: ReturnType<typeof useEditor<'dayPlans'>>; day: string }) {
  return (
    <FormDialog
      title={editor.current ? 'Edit plan' : 'Add to this day'}
      fields={fields}
      initial={editor.current ?? { title: '', date: day, time: '' }}
      saveLabel={editor.current ? 'Save plan' : 'Add plan'}
      onSave={editor.save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
