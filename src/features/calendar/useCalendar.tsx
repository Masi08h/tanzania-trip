import { useState } from 'react';
import { entriesOn, entryOf, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { PlanCard } from './PlanCard';
import { PlanSheet } from './PlanSheet';
import { SlotSheet } from './SlotSheet';

/** Opening, adding and changing things on the calendar, and the dialogs that go with it. Every page showing slots uses this. */
export function useCalendar() {
  const trip = useTrip();
  const [open, setOpen] = useState<{ id: string; date: string } | null>(null);
  /** 'change' edits what's open. 'rival' puts something else up against it. */
  const [editing, setEditing] = useState<'change' | 'rival' | null>(null);
  /** The blank spot someone tapped. No time means just the day. */
  const [adding, setAdding] = useState<{ date: string; time: string } | null>(null);
  const [ideaId, setIdeaId] = useState('');

  // Looked up each time, so it follows votes as they come in, and closes if someone takes it off.
  const saved = trip.slots.find((slot) => slot.id === open?.id);
  const entry = saved ? (saved.off ? undefined : entryOf(trip, saved)) : open ? entriesOn(trip, open.date).find(({ id }) => id === open.id) : undefined;
  const openEntry = ({ id, date }: Pick<Entry, 'id' | 'date'>) => { setEditing(null); setOpen({ id, date }); };
  const close = () => setOpen(null);
  const stopEditing = () => setEditing(null);
  const Sheet = entry?.phase === 'settled' ? PlanSheet : SlotSheet;

  function dialogForOpen() {
    if (!entry || ideaId) return null;
    // Nothing there yet, so there's only something to add.
    if (entry.phase === 'empty') return <PlanCard key={entry.id} entry={entry} onClose={close} onDone={close} />;
    if (editing) return <PlanCard key={editing} entry={entry} isRival={editing === 'rival'} onClose={stopEditing} onDone={stopEditing} />;
    return <Sheet key={entry.id} entry={entry} onOpenEntry={openEntry} onOpenIdea={setIdeaId} onChange={() => setEditing('change')} onRival={() => setEditing('rival')} onClose={close} />;
  }

  return {
    openEntry,
    adding,
    addOn: (date: string, time = '') => setAdding({ date, time }),
    dialogs: (
      <>
        {dialogForOpen()}
        {adding && <PlanCard date={adding.date} time={adding.time} onClose={() => setAdding(null)} onDone={() => setAdding(null)} />}
        {ideaId && <IdeaSheet ideaId={ideaId} onClose={() => setIdeaId('')} />}
      </>
    ),
  };
}

export type Calendar = ReturnType<typeof useCalendar>;
