import { useId, useState, type FormEvent } from 'react';
import { Choices } from '../../components/Choices';
import { Dialog } from '../../components/Dialog';
import type { Idea, Slot, SlotKind, Stop } from '../../data/types';
import { localNow, mediumDate, shortDate } from '../../lib/dates';
import { daysAt } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { entriesOn, suggestPlace } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

const kinds: { value: SlotKind; label: string }[] = [{ value: 'lunch', label: 'Lunch' }, { value: 'dinner', label: 'Dinner' }, { value: 'activity', label: 'Other' }];

/** Suggests a place for a day: for lunch, for dinner, or for something else that day. The family still votes on it. */
export function AddToDayForm({ idea, stop, onClose }: { idea: Idea; stop?: Stop; onClose: () => void }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const dayFieldId = useId();
  const slotFieldId = useId();

  const all = stop ? daysAt(trip, stop) : [];
  const upcoming = all.filter((date) => date >= localNow().date);
  const days = upcoming.length ? upcoming : all;
  const [date, setDate] = useState(days[0] ?? '');
  const [kind, setKind] = useState<SlotKind>(idea.kind === 'food' ? 'dinner' : 'activity');
  const [slotId, setSlotId] = useState('');
  const [time, setTime] = useState('');

  const entries = date ? entriesOn(trip, date) : [];
  // Something already fixed, such as a flight, has nothing to vote on.
  const activities = entries.filter((entry) => entry.kind === 'activity' && !(entry.slot.choice && !entry.idea));
  const existing = kind === 'activity' ? activities.find(({ id }) => id === slotId) : entries.find((entry) => entry.kind === kind);

  function submit(event: FormEvent) {
    event.preventDefault();
    const slot: Slot = existing?.slot ?? { id: newId(), date, time: kind === 'activity' ? time : '', kind, title: '' };
    asMe((me) => toast(`Suggested for ${shortDate(date)}`, store.change(suggestPlace(trip, slot, idea, me.id))));
    onClose();
  }

  return (
    <Dialog title={`Suggest ${idea.name}`} onClose={onClose}>
      {days.length > 0 ? (
        <form className="form" onSubmit={submit}>
          <div className="form-label">
            <label htmlFor={dayFieldId}>Day</label>
            <select id={dayFieldId} className="field" value={date} onChange={(event) => { setDate(event.target.value); setSlotId(''); }}>
              {days.map((item) => <option key={item} value={item}>{mediumDate(item)}</option>)}
            </select>
          </div>
          <Choices label="When" value={kind} options={kinds} onChange={setKind} />
          {kind === 'activity' && activities.length > 0 && (
            <div className="form-label">
              <label htmlFor={slotFieldId}>For</label>
              <select id={slotFieldId} className="field" value={slotId} onChange={(event) => setSlotId(event.target.value)}>
                <option value="">Something new</option>
                {activities.map((entry) => <option key={entry.id} value={entry.id}>{entry.label}</option>)}
              </select>
            </div>
          )}
          {kind === 'activity' && !existing && (
            <label className="form-label">
              Time (optional)
              <input className="field" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
            </label>
          )}
          <p className="sub">It goes on the calendar for everyone to vote on.</p>
          <button className="btn primary">Suggest it</button>
        </form>
      ) : (
        <p>{stop ? `Set the dates for ${stop.name} first, under Calendar, then Places and dates.` : "This place's destination was deleted."}</p>
      )}
      <button className="btn quiet" onClick={onClose}>Cancel</button>
    </Dialog>
  );
}
