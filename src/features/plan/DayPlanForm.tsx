import { FormDialog, type Field } from '../../components/FormDialog';
import { More } from '../../components/More';
import { stopOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';
import { AddToCalendar } from './AddToCalendar';
import { Coming } from './Coming';

const fields: Field<'title' | 'date' | 'time'>[] = [
  { name: 'title', label: 'What are we doing?', required: 'Type a plan first.' },
  { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
  { name: 'time', label: 'Time', type: 'time' },
];

export function DayPlanForm({ editor, day }: { editor: Editor<'dayPlans'>; day: string }) {
  const trip = useTrip();
  const { current } = editor;
  return (
    <FormDialog
      title={current ? 'Edit plan' : 'Add a plan'}
      fields={fields}
      initial={current ?? { title: '', date: day, time: '', ...editor.preset }}
      saveLabel={current ? 'Save plan' : 'Add plan'}
      extra={() => current && (
        <>
          <Coming eventId={current.id} />
          <More label="Add to calendar">
            <AddToCalendar items={[{ ...current, place: stopOn(trip, current.date)?.name }]} name={current.title} />
          </More>
        </>
      )}
      onSave={editor.save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
