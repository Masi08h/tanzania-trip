import { FormDialog, type Field } from '../../components/FormDialog';
import { More } from '../../components/More';
import type { DayPlan } from '../../data/types';
import { plannedFor, rankedIdeas } from '../../lib/ideas';
import { stopOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import type { Editor } from '../../state/useEditor';
import { AddToCalendar } from './AddToCalendar';

const MAX_SUGGESTIONS = 4;

/** Adds or changes a plan. Offers our most loved places first, and links the plan to one if the name matches. */
export function DayPlanForm({ editor }: { editor: Editor<'dayPlans'> }) {
  const trip = useTrip();
  const { current } = editor;
  const start = { title: '', date: '', time: '', ...(current ?? editor.preset) };
  const ideasOn = (date: string) => { const stop = stopOn(trip, date); return stop ? rankedIdeas(trip, stop.id, 'todo') : []; };
  const suggestions = current ? [] : ideasOn(start.date).filter((idea) => !plannedFor(trip, idea.id).length).slice(0, MAX_SUGGESTIONS).map((idea) => idea.name);

  const fields: Field<'title' | 'date' | 'time'>[] = [
    { name: 'title', label: 'What are we doing?', required: 'Type a plan first.', suggestions },
    { name: 'date', label: 'Date', type: 'date', required: 'Pick a date first.' },
    { name: 'time', label: 'Time (optional)', type: 'time' },
  ];

  function save({ title, date, time }: Pick<DayPlan, 'title' | 'date' | 'time'>) {
    const match = ideasOn(date).find((idea) => idea.name.toLowerCase() === title.toLowerCase());
    editor.save({ title, date, time, ideaId: match?.id ?? (title === current?.title ? current.ideaId : undefined) });
  }

  return (
    <FormDialog
      title={current ? 'Change plan' : 'Add a plan'}
      fields={fields}
      initial={start}
      saveLabel={current ? 'Save plan' : 'Add plan'}
      extra={() => current && (
        <More label="Add to calendar">
          <AddToCalendar items={[{ ...current, place: stopOn(trip, current.date)?.name }]} name={current.title} />
        </More>
      )}
      onSave={save}
      onDelete={editor.remove}
      onClose={editor.close}
    />
  );
}
