import { useId, useState, type FormEvent } from 'react';
import { Choices } from '../../components/Choices';
import { Dialog } from '../../components/Dialog';
import type { Idea, MealSlot, Stop } from '../../data/types';
import { localNow, mediumDate, shortDate } from '../../lib/dates';
import { levelOf } from '../../lib/gluten';
import { daysAt, mealId, mealSlots } from '../../lib/itinerary';
import { newId } from '../../lib/newId';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { GlutenWarning } from '../gluten/GlutenLabel';
import { useMe } from '../people/MeProvider';

type When = MealSlot | 'time';
const times: { value: When; label: string }[] = [...mealSlots.map(({ slot, label }) => ({ value: slot, label })), { value: 'time', label: 'Other' }];

interface AddToDayFormProps {
  idea: Idea;
  stop?: Stop;
  /** The day to start on. Otherwise the next one that suits. */
  day?: string;
  onClose: () => void;
}

/** Puts an idea on a day: for lunch, for dinner or at another time. */
export function AddToDayForm({ idea, stop, day, onClose }: AddToDayFormProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const dayFieldId = useId();

  const mealOn = (date: string, slot: MealSlot) => trip.meals.find((meal) => meal.id === mealId(date, slot));
  const all = stop ? daysAt(trip, stop) : [];
  const upcoming = all.filter((date) => date >= localNow().date);
  const days = upcoming.length ? upcoming : all;
  if (day && !days.includes(day)) days.unshift(day);

  const isFood = idea.kind === 'food';
  const [date, setDate] = useState(() => day ?? (isFood ? days.find((item) => !mealOn(item, 'dinner')) : undefined) ?? days[0] ?? '');
  const [when, setWhen] = useState<When>(isFood ? 'dinner' : 'time');
  const [time, setTime] = useState('');
  const replaces = when === 'time' || !date ? undefined : mealOn(date, when);

  function submit(event: FormEvent) {
    event.preventDefault();
    const base = { date, title: idea.name, ideaId: idea.id };
    if (when === 'time') {
      toast(`Added to ${shortDate(date)}`, store.put('dayPlans', { ...base, id: newId(), time }));
    } else {
      const { label } = mealSlots.find(({ slot }) => slot === when)!;
      asMe((me) => toast(`${label} on ${shortDate(date)} picked`, store.put('meals', { ...base, id: mealId(date, when), slot: when, chosenBy: me.id })));
    }
    onClose();
  }

  return (
    <Dialog title={`Add ${idea.name} to the plan`} onClose={onClose}>
      {days.length > 0 ? (
        <form className="form" onSubmit={submit}>
          <div className="form-label">
            <label htmlFor={dayFieldId}>Day</label>
            <select id={dayFieldId} className="field" value={date} onChange={(event) => setDate(event.target.value)}>
              {days.map((item) => <option key={item} value={item}>{mediumDate(item)}</option>)}
            </select>
          </div>
          <Choices label="When" value={when} options={times} onChange={setWhen} />
          {when === 'time' && (
            <label className="form-label">
              Time (optional)
              <input className="field" type="time" value={time} onChange={(event) => setTime(event.target.value)} />
            </label>
          )}
          {replaces && <p>{replaces.ideaId === idea.id ? 'Already picked for this meal.' : `This replaces ${replaces.title}.`}</p>}
          {when !== 'time' && levelOf(idea) !== 'kitchen' && <GlutenWarning level={levelOf(idea)} />}
          <button className="btn primary">Add to this day</button>
        </form>
      ) : (
        <p>{stop ? `Set the dates for ${stop.name} first, under Week, then the whole trip.` : "This place's destination was deleted."}</p>
      )}
      <button className="btn quiet" onClick={onClose}>Cancel</button>
    </Dialog>
  );
}
