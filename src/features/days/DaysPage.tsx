import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { MealSlot } from '../../data/types';
import { count, dateRange, daysBetween, localNow } from '../../lib/dates';
import { groupDays, stopOn, tripDates, type DayEvent } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { DayPlanForm } from './DayPlanForm';
import { DayRow } from './DayRow';
import { MealDialog } from './MealDialog';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';
import { StopHeader } from './StopHeader';

/** The whole trip, day by day. Today opens during the trip, and the first day before it. */
export function DaysPage() {
  const trip = useTrip();
  const now = localNow(new Date(useNow()));
  const stops = useEditor('stops', 'Stop');
  const plans = useEditor('dayPlans', 'Plan');
  const [meal, setMeal] = useState<{ date: string; slot: MealSlot } | null>(null);
  const [ideaId, setIdeaId] = useState('');
  /** undefined until someone opens or closes a day. */
  const [picked, setPicked] = useState<string>();

  const dates = tripDates(trip);
  const onTrip = dates !== null && dates.start <= now.date && now.date <= dates.end;
  const usual = onTrip ? now.date : dates?.start ?? '';
  const openDay = picked ?? usual;
  const daysToGo = dates ? daysBetween(now.date, dates.start) : 0;
  const photoDay = openDay || usual;

  function openEvent(date: string, event: DayEvent) {
    if (event.slot) return setMeal({ date, slot: event.slot });
    const plan = trip.dayPlans.find((item) => item.id === event.id);
    if (plan) plans.edit(plan);
  }

  return (
    <>
      <Screen
        title="Days"
        photo={photoForPlace(stopOn(trip, photoDay)?.name) ?? photos.sunrise}
        action={dates ? { label: 'Add a plan', onClick: () => plans.add({ date: photoDay }) } : { label: 'Add a stop', onClick: () => stops.add() }}
      >
        {hasSample(trip) && <SampleNote />}
        <Card title="Our trip" aside={dates && <button className="btn" onClick={() => stops.add()}>Add a stop</button>}>
          <p className="sub">
            {dates
              ? `${dateRange(dates.start, dates.end)}${daysToGo > 0 ? `. ${count(daysToGo, 'day')} until we leave.` : ''}`
              : "No dates yet. Add the first place you'll stay."}
          </p>
        </Card>
        {groupDays(trip).map(({ stop, days }) => (
          <Card key={stop?.id ?? days[0]}>
            <StopHeader stop={stop} onEdit={() => stop && stops.edit(stop)} />
            {days.length > 0 && (
              <ol className="days">
                {days.map((date) => (
                  <DayRow
                    key={date}
                    date={date}
                    stop={stop}
                    nowTime={date === now.date ? now.time : null}
                    open={date === openDay}
                    onToggle={() => setPicked(date === openDay ? '' : date)}
                    onOpenEvent={(event) => openEvent(date, event)}
                    onOpenIdea={setIdeaId}
                    onAddIdea={(idea) => plans.add({ title: idea.name, ideaId: idea.id, date })}
                  />
                ))}
              </ol>
            )}
          </Card>
        ))}
      </Screen>
      {meal && <MealDialog date={meal.date} slot={meal.slot} onClose={() => setMeal(null)} />}
      {plans.isOpen && <DayPlanForm editor={plans} day={photoDay} />}
      {ideaId && <IdeaSheet ideaId={ideaId} onClose={() => setIdeaId('')} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
