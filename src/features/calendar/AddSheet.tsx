import { useState } from 'react';
import { Choices } from '../../components/Choices';
import type { Slot } from '../../data/types';
import { mediumDate, minutesOf, timeOf } from '../../lib/dates';
import { dailySlots, groupDays, stopOn } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { entriesOn, entryOf, usualLength } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { SuggestPlace } from './SuggestPlace';

type Wanted = 'todo' | 'food';
const wants: { value: Wanted; label: string }[] = [{ value: 'todo', label: 'Things to do' }, { value: 'food', label: 'Food' }];

const isMealTime = (time: string) => { const at = minutesOf(time); return (at >= 11.5 * 60 && at < 14 * 60) || (at >= 18 * 60 && at < 21 * 60); };

interface AddSheetProps {
  /** Where the calendar was tapped. */
  date: string;
  /** Empty when nobody picked a time yet. */
  time: string;
  onClose: () => void;
}

/** What a tap on a blank spot opens: when it is, ideas that suit it, and a box for anything else. */
export function AddSheet({ date: tappedDate, time, onClose }: AddSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const [id] = useState(newId);
  const [date, setDate] = useState(tappedDate);
  const [start, setStart] = useState(time);
  const [end, setEnd] = useState(time && timeOf(Math.min(minutesOf(time) + usualLength('activity'), 24 * 60 - 1)));
  const [wanted, setWanted] = useState<Wanted>(time && isMealTime(time) && stopOn(trip, date) ? 'food' : 'todo');
  const [isDecided, setIsDecided] = useState(false);

  const days = groupDays(trip).flatMap((group) => group.days);
  const entries = entriesOn(trip, date);
  // Food goes in that day's lunch or dinner if it's still open. Otherwise it's something extra.
  const meal = wanted === 'food' ? entries.find((entry) => entry.phase === 'empty' && entry.kind === (!start || minutesOf(start) >= 16 * 60 ? 'dinner' : 'lunch')) : undefined;
  const lasts = start && end && minutesOf(end) > minutesOf(start) ? minutesOf(end) - minutesOf(start) : undefined;
  const slot: Slot = {
    ...(meal?.slot ?? { id, date, kind: 'activity', title: '' }),
    time: start || meal?.time || '',
    ...(lasts && { length: lasts }),
  };
  const removed = trip.slots.filter((item) => item.off && item.date === date);

  function changeStart(value: string) {
    // Keeps how long it lasts, as calendars do.
    if (value && lasts) setEnd(timeOf(Math.min(minutesOf(value) + lasts, 24 * 60 - 1)));
    else if (value && !end) setEnd(timeOf(Math.min(minutesOf(value) + usualLength('activity'), 24 * 60 - 1)));
    setStart(value);
  }

  return (
    <SuggestPlace
      entry={entryOf(trip, slot)}
      title="Add to the calendar"
      isFood={wanted === 'food'}
      isDecided={isDecided}
      closeLabel="Cancel"
      onClose={onClose}
      onDone={onClose}
      check={() => (start && end && !lasts ? 'It has to end after it starts.' : undefined)}
      intro={
        <>
          <div className="fields times">
            <label>Day<select className="field" value={date} onChange={(event) => setDate(event.target.value)}>{days.map((item) => <option key={item} value={item}>{mediumDate(item)}</option>)}</select></label>
            <label className="half">Starts<input className="field" type="time" value={start} onChange={(event) => changeStart(event.target.value)} /></label>
            <label className="half">Ends<input className="field" type="time" value={end} onChange={(event) => setEnd(event.target.value)} /></label>
          </div>
          <Choices label="What kind of thing" value={wanted} options={wants} onChange={setWanted} />
        </>
      }
    >
      <label className="tick-row">
        <input type="checkbox" checked={isDecided} onChange={(event) => setIsDecided(event.target.checked)} />
        <span>Already decided, such as a flight. No vote needed.</span>
      </label>
      {removed.map((item) => {
        const label = dailySlots.find(({ kind }) => kind === item.kind)!.label;
        return <button key={item.id} type="button" className="btn" onClick={() => { toast(`${label} is back`, store.remove('slots', item.id)); onClose(); }}>Put {label.toLowerCase()} back</button>;
      })}
    </SuggestPlace>
  );
}
