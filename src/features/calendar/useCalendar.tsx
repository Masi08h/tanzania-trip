import { useState } from 'react';
import { entriesOn, entryOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { PlanSheet } from './PlanSheet';
import { SlotForm } from './SlotForm';
import { SlotSheet } from './SlotSheet';

/** Opening and adding things on the calendar, and the dialogs that go with it. Every page showing slots uses this. */
export function useCalendar() {
  const trip = useTrip();
  const [open, setOpen] = useState<{ id: string; date: string } | null>(null);
  const [form, setForm] = useState<{ date: string; time: string; entry?: Entry } | null>(null);
  const [ideaId, setIdeaId] = useState('');

  // Looked up each time, so it follows votes as they come in, and closes if someone takes it off.
  const saved = trip.slots.find((slot) => slot.id === open?.id);
  const entry = saved ? (saved.off ? undefined : entryOf(trip, saved)) : open ? entriesOn(trip, open.date).find(({ id }) => id === open.id) : undefined;
  const openEntry = ({ id, date }: Pick<Entry, 'id' | 'date'>) => setOpen({ id, date });
  const Sheet = entry?.phase === 'settled' ? PlanSheet : SlotSheet;

  return {
    openEntry,
    addOn: (date: string, time = '') => setForm({ date, time }),
    dialogs: (
      <>
        {entry && !form && !ideaId && (
          <Sheet key={entry.id} entry={entry} onOpenEntry={openEntry} onOpenIdea={setIdeaId} onEdit={() => setForm({ date: entry.date, time: entry.time, entry })} onClose={() => setOpen(null)} />
        )}
        {form && <SlotForm current={form.entry?.slot} date={form.date} time={form.time} onSaved={openEntry} onClose={() => setForm(null)} />}
        {ideaId && <IdeaSheet ideaId={ideaId} onClose={() => setIdeaId('')} />}
      </>
    ),
  };
}

export type Calendar = ReturnType<typeof useCalendar>;
