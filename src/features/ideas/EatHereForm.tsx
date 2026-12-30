import { useId, useState, type FormEvent } from 'react';
import { Choices } from '../../components/Choices';
import { Dialog } from '../../components/Dialog';
import type { Idea, MealSlot, Stop } from '../../data/types';
import { localNow, mediumDate, shortDate } from '../../lib/dates';
import { daysAt, mealId, mealSlots } from '../../lib/itinerary';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

const slots = mealSlots.map(({ slot, label }) => ({ value: slot, label }));

/** Chooses a food idea for a meal. Starts on the first day that still needs dinner. */
export function EatHereForm({ idea, stop, onClose }: { idea: Idea; stop?: Stop; onClose: () => void }) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { asMe } = useMe();
  const dayFieldId = useId();

  const mealOn = (date: string, slot: MealSlot) => trip.meals.find((meal) => meal.id === mealId(date, slot));
  const all = stop ? daysAt(trip, stop) : [];
  const upcoming = all.filter((day) => day >= localNow().date);
  const days = upcoming.length ? upcoming : all;
  const [date, setDate] = useState(() => days.find((day) => !mealOn(day, 'dinner')) ?? days[0] ?? '');
  const [slot, setSlot] = useState<MealSlot>('dinner');
  const { label } = mealSlots.find((item) => item.slot === slot)!;
  const chosen = date ? mealOn(date, slot) : undefined;

  function submit(event: FormEvent) {
    event.preventDefault();
    asMe((me) => toast(`${label} on ${shortDate(date)} chosen`, store.put('meals', { id: mealId(date, slot), date, slot, title: idea.name, ideaId: idea.id, chosenBy: me.id })));
    onClose();
  }

  return (
    <Dialog title={`Eat at ${idea.name}`} onClose={onClose}>
      {days.length > 0 ? (
        <form className="form" onSubmit={submit}>
          <div className="form-label">
            <label htmlFor={dayFieldId}>Day</label>
            <select id={dayFieldId} className="field" value={date} onChange={(event) => setDate(event.target.value)}>
              {days.map((day) => <option key={day} value={day}>{mediumDate(day)}</option>)}
            </select>
          </div>
          <Choices label="Meal" value={slot} options={slots} onChange={setSlot} />
          {chosen && <p>{chosen.ideaId === idea.id ? 'Already chosen for this meal.' : `This replaces ${chosen.title}.`}</p>}
          <button className="btn primary">Choose for {label.toLowerCase()}</button>
        </form>
      ) : (
        <p>{stop ? `Set the dates for ${stop.name} on Days first.` : "This idea's stop was deleted."}</p>
      )}
      <button className="btn quiet" onClick={onClose}>Cancel</button>
    </Dialog>
  );
}
