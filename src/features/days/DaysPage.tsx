import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { Idea, MealSlot } from '../../data/types';
import { count, dateRange, daysBetween, localNow, mediumDate } from '../../lib/dates';
import { daySummary, eventsOn, groupDays, stopOn, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { PlanIdeaForm } from '../ideas/PlanIdeaForm';
import { DayDetail, type DayActions } from './DayDetail';
import { DayPlanForm } from './DayPlanForm';
import { DayRow } from './DayRow';
import { MealDialog } from './MealDialog';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';
import { StopHeader } from './StopHeader';

/** The whole trip, day by day. During the trip, today is at the top. Before it, the first day is open. */
export function DaysPage() {
  const trip = useTrip();
  const now = localNow(new Date(useNow()));
  const stops = useEditor('stops', 'Stop');
  const plans = useEditor('dayPlans', 'Plan');
  const [meal, setMeal] = useState<{ date: string; slot: MealSlot } | null>(null);
  const [ideaId, setIdeaId] = useState('');
  const [planning, setPlanning] = useState<{ date: string; idea: Idea } | null>(null);
  /** undefined until someone opens or closes a day. */
  const [picked, setPicked] = useState<string>();

  const dates = tripDates(trip);
  const onTrip = dates !== null && dates.start <= now.date && now.date <= dates.end;
  const openDay = picked ?? (onTrip ? '' : dates?.start ?? '');
  const daysToGo = dates ? daysBetween(now.date, dates.start) : 0;
  const photoDay = openDay || (onTrip ? now.date : dates?.start ?? '');
  const today = stopOn(trip, now.date);
  const groups = groupDays(trip);
  const mealsMissing = groups.some(({ days }) => days.some((date) => daySummary(eventsOn(trip, date)).missing));

  const actions: DayActions = {
    onOpenEvent(date, event) {
      if (event.slot) return setMeal({ date, slot: event.slot });
      const plan = trip.dayPlans.find((item) => item.id === event.id);
      if (plan) plans.edit(plan);
    },
    onOpenIdea: setIdeaId,
    onAddIdea: (date, idea) => setPlanning({ date, idea }),
  };

  return (
    <>
      <Screen
        title="Days"
        photo={photoForPlace(stopOn(trip, photoDay)?.name) ?? photos.sunrise}
        action={dates ? { label: 'Add a plan', onClick: () => plans.add({ date: photoDay }) } : { label: 'Add a stop', onClick: () => stops.add() }}
      >
        {onTrip && (
          <Card title={`Today, ${mediumDate(now.date)}`} aside={today && <span className="sub">{today.name}</span>}>
            <DayDetail date={now.date} stop={today} nowTime={now.time} actions={actions} />
          </Card>
        )}
        {hasSample(trip) && <SampleNote />}
        <Card title="Our trip" aside={dates && <button className="btn" onClick={() => stops.add()}>Add a stop</button>}>
          <p className="sub">
            {dates
              ? `${dateRange(dates.start, dates.end)}${daysToGo > 0 ? `. ${count(daysToGo, 'day')} until we leave.` : ''}`
              : "No dates yet. Add the first place you'll stay."}
          </p>
          {mealsMissing && <p className="sub legend"><span className="dot" /> Meals still to choose</p>}
        </Card>
        {groups.map(({ stop, days }) => (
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
                    actions={actions}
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
      {planning && <PlanIdeaForm idea={planning.idea} stop={trip.stops.find((stop) => stop.id === planning.idea.stopId)} day={planning.date} onClose={() => setPlanning(null)} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
