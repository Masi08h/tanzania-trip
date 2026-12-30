import { useState } from 'react';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import type { MealSlot } from '../../data/types';
import { addDays, count, daysBetween, localNow, longDate } from '../../lib/dates';
import { eventsOn, stopOn, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { DayPlanForm } from './DayPlanForm';
import { DayTimeline } from './DayTimeline';
import { IdeasForDay } from './IdeasForDay';
import { MealDialog } from './MealDialog';

/** Shows today during the trip, and the first day before it. The arrows move through the days. */
export function TodayPage() {
  const trip = useTrip();
  const now = localNow(new Date(useNow()));
  const plans = useEditor('dayPlans', 'Plan');
  const [mealSlot, setMealSlot] = useState<MealSlot | null>(null);
  const [picked, setPicked] = useState<string | null>(null);

  const dates = tripDates(trip);
  const onTrip = dates !== null && dates.start <= now.date && now.date <= dates.end;
  const day = picked ?? (onTrip || !dates ? now.date : dates.start);
  const isToday = day === now.date;
  const stop = stopOn(trip, day);
  const daysToGo = dates ? daysBetween(now.date, dates.start) : 0;

  return (
    <>
      <Screen title="Today" photo={photoForPlace(stop?.name) ?? photos.sunrise} layout="split" action={{ label: 'Add to this day', onClick: () => plans.add() }}>
        <div className="glass full day-picker">
          <button className="btn icon quiet" aria-label="Day before" onClick={() => setPicked(addDays(day, -1))}><Icon name="left" /></button>
          <div aria-live="polite">
            <div className="name">{longDate(day)}</div>
            <div className="sub">{isToday ? 'Today' : daysToGo > 0 ? `${count(daysToGo, 'day')} until we leave` : 'Not today'}</div>
          </div>
          <button className="btn icon quiet" aria-label="Day after" onClick={() => setPicked(addDays(day, 1))}><Icon name="right" /></button>
        </div>
        <Card title={stop?.name ?? 'No stop on this day'}>
          <DayTimeline
            events={eventsOn(trip, day)}
            nowTime={isToday ? now.time : null}
            onOpen={(event) => {
              if (event.slot) return setMealSlot(event.slot);
              const plan = trip.dayPlans.find((item) => item.id === event.id);
              if (plan) plans.edit(plan);
            }}
          />
        </Card>
        {stop && <IdeasForDay stop={stop} onAdd={(idea) => plans.add({ title: idea.name, ideaId: idea.id, date: day })} />}
      </Screen>
      {mealSlot && <MealDialog date={day} slot={mealSlot} onClose={() => setMealSlot(null)} />}
      {plans.isOpen && <DayPlanForm editor={plans} day={day} />}
    </>
  );
}
