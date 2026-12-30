import { FormDialog } from '../../components/FormDialog';
import type { useEditor } from '../../state/useEditor';

export function IdeaForm({ editor }: { editor: ReturnType<typeof useEditor<'ideas'>> }) {
  return (
    <FormDialog
      title={editor.current ? 'Edit idea' : 'Add an idea'}
      fields={[{ name: 'text', label: 'Place or activity', required: 'Type an idea first.' }]}
      initial={{ text: editor.current?.text ?? '' }}
      saveLabel={editor.current ? 'Save idea' : 'Add idea'}
      onSave={editor.save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
