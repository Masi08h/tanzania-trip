import { useId, useState, type FormEvent } from 'react';
import { Choices } from '../../components/Choices';
import { Dialog } from '../../components/Dialog';
import type { Slot, SlotKind, Stop } from '../../data/types';
import { asIdea, isSaved, suits, type Place } from '../../lib/guide';
import { localNow, mediumDate, shortDate } from '../../lib/dates';
import { daysAt } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { entriesOn, suggestPlace, type Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { useSuggest } from '../guide/useSuggest';
import { useMe } from '../people/MeProvider';

const kinds: { value: SlotKind; label: string }[] = [{ value: 'lunch', label: 'Lunch' }, { value: 'dinner', label: 'Dinner' }, { value: 'activity', label: 'Activity' }];

/** What suggesting a place for an activity that's already on the day would do. */
const choiceFor = (entry: Entry) => (entry.phase === 'empty' ? `Fill the open slot${entry.slot.title && `: ${entry.slot.title}`}` : `Vote on it against ${entry.idea?.name ?? entry.label}`);

/** Suggests a place for a day: for lunch, for dinner, or for something else that day. The family still votes on it. */
export function AddToDayForm({ place, stop, onClose }: { place: Place; stop?: Stop; onClose: () => void }) {
  const trip = useTrip();
  const suggest = useSuggest();
  const { asMe } = useMe();
  const dayFieldId = useId();
  const slotFieldId = useId();

  const all = stop ? daysAt(trip, stop) : [];
  const upcoming = all.filter((date) => date >= localNow().date);
  const days = upcoming.length ? upcoming : all;
  // Starts on the first open slot that suits the place, if there is one.
  const usual: SlotKind = place.kind === 'food' ? 'dinner' : 'activity';
  const isOpenOn = (day: string) => entriesOn(trip, day).some((entry) => entry.kind === usual && entry.phase === 'empty');
  const [date, setDate] = useState(days.find(isOpenOn) ?? days[0] ?? '');
  const [kind, setKind] = useState<SlotKind>(usual);
  const [slotId, setSlotId] = useState<string>();
  const [time, setTime] = useState(isSaved(place) ? '' : place.start ?? '');

  const entries = date ? entriesOn(trip, date) : [];
  // Something already fixed, such as a flight, has nothing to vote on.
  const activities = entries.filter((entry) => entry.kind === 'activity' && !(entry.slot.choice && !entry.idea));
  // Until someone picks, an open slot is the obvious place for it, unless it's at the wrong time of day.
  const chosenId = slotId ?? activities.find(({ phase, slot }) => phase === 'empty' && suits(place, slot.time))?.id ?? '';
  // With nothing but an open slot, there's nothing to choose between.
  const mustChoose = activities.some(({ phase, slot }) => phase !== 'empty' || slot.title);
  const existing = kind === 'activity' ? activities.find(({ id }) => id === chosenId) : entries.find((entry) => entry.kind === kind);

  function submit(event: FormEvent) {
    event.preventDefault();
    const slot: Slot = existing?.slot ?? { id: newId(), date, time: kind === 'activity' ? time : '', kind, title: '' };
    asMe((me) => suggest(suggestPlace(trip, slot, asIdea(place, stop!.id, me.id), me.id), `Suggested for ${shortDate(date)}`, stop));
    onClose();
  }

  return (
    <Dialog title={`Suggest ${place.name}`} onClose={onClose}>
      {days.length > 0 ? (
        <form className="form" onSubmit={submit}>
          <div className="form-label">
            <label htmlFor={dayFieldId}>Day</label>
            <select id={dayFieldId} className="field" value={date} onChange={(event) => { setDate(event.target.value); setSlotId(undefined); }}>
              {days.map((item) => <option key={item} value={item}>{mediumDate(item)}</option>)}
            </select>
          </div>
          <Choices label="When" value={kind} options={kinds} onChange={setKind} />
          {kind === 'activity' && mustChoose && (
            <div className="form-label">
              <label htmlFor={slotFieldId}>That day already has an activity</label>
              <select id={slotFieldId} className="field" value={chosenId} onChange={(event) => setSlotId(event.target.value)}>
                <option value="">Do this as well</option>
                {activities.map((entry) => <option key={entry.id} value={entry.id}>{choiceFor(entry)}</option>)}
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
