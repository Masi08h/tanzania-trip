import { useState } from 'react';
import { entriesOn, entryOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { AddSheet } from './AddSheet';
import { PlanSheet } from './PlanSheet';
import { SlotForm } from './SlotForm';
import { SlotSheet } from './SlotSheet';

/** Opening and adding things on the calendar, and the dialogs that go with it. Every page showing slots uses this. */
export function useCalendar() {
  const trip = useTrip();
  const [open, setOpen] = useState<{ id: string; date: string } | null>(null);
  const [editing, setEditing] = useState<Entry | null>(null);
  /** The blank spot someone tapped. No time means just the day. */
  const [adding, setAdding] = useState<{ date: string; time: string } | null>(null);
  const [ideaId, setIdeaId] = useState('');

  // Looked up each time, so it follows votes as they come in, and closes if someone takes it off.
  const saved = trip.slots.find((slot) => slot.id === open?.id);
  const entry = saved ? (saved.off ? undefined : entryOf(trip, saved)) : open ? entriesOn(trip, open.date).find(({ id }) => id === open.id) : undefined;
  const openEntry = ({ id, date }: Pick<Entry, 'id' | 'date'>) => setOpen({ id, date });
  const Sheet = entry?.phase === 'settled' ? PlanSheet : SlotSheet;

  return {
    openEntry,
    adding,
    addOn: (date: string, time = '') => setAdding({ date, time }),
    dialogs: (
      <>
        {entry && !editing && !ideaId && (
          <Sheet key={entry.id} entry={entry} onOpenEntry={openEntry} onOpenIdea={setIdeaId} onEdit={() => setEditing(entry)} onClose={() => setOpen(null)} />
        )}
        {editing && <SlotForm entry={editing} onSaved={openEntry} onClose={() => setEditing(null)} />}
        {adding && <AddSheet date={adding.date} time={adding.time} onClose={() => setAdding(null)} />}
        {ideaId && <IdeaSheet ideaId={ideaId} onClose={() => setIdeaId('')} />}
      </>
    ),
  };
}

export type Calendar = ReturnType<typeof useCalendar>;
