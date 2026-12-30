import { useState } from 'react';
import { Card } from '../../components/Card';
import { More } from '../../components/More';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { Stop } from '../../data/types';
import { wholeTrip } from '../../lib/calendarFile';
import { count, dateRange, daysBetween, localNow } from '../../lib/dates';
import { daySummary, eventsOn, groupDays, stopOn, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { GlutenForm } from '../gluten/GlutenForm';
import { AddToCalendar } from './AddToCalendar';
import { DayHours } from './DayHours';
import { DayRow } from './DayRow';
import { PlanDraft } from './PlanDraft';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';
import { StopHeader } from './StopHeader';
import { TripGrid } from './TripGrid';
import { usePlanActions } from './usePlanActions';

/** The whole trip, as a list or a calendar. Today opens during the trip, and the first day before it. */
export function PlanPage() {
  const trip = useTrip();
  const store = useTripStore();
  const now = localNow(new Date(useNow()));
  const stops = useEditor('stops', 'Destination');
  const actions = usePlanActions();
  const [view, setView] = useState<'list' | 'calendar'>('list');
  /** The day open in the calendar, or empty for the whole trip. */
  const [calendarDay, setCalendarDay] = useState('');
  /** undefined until someone opens or closes a day. */
  const [picked, setPicked] = useState<string>();
  const [drafting, setDrafting] = useState(false);
  const [kitchen, setKitchen] = useState<Stop | null>(null);

  const dates = tripDates(trip);
  const onTrip = dates !== null && dates.start <= now.date && now.date <= dates.end;
  const usual = onTrip ? now.date : dates?.start ?? '';
  const openDay = picked ?? usual;
  const shownDay = (view === 'calendar' ? calendarDay : openDay) || usual;
  const daysToGo = dates ? daysBetween(now.date, dates.start) : 0;
  const groups = groupDays(trip);
  const mealsMissing = groups.some(({ days }) => days.some((date) => daySummary(eventsOn(trip, date)).missing));

  return (
    <>
      <Screen
        title="Plan"
        photo={photoForPlace(stopOn(trip, shownDay)?.name) ?? photos.sunrise}
        action={dates ? { label: 'Add a plan', onClick: () => actions.addPlan(shownDay) } : { label: 'Add a destination', onClick: () => stops.add() }}
      >
        <Card title={dates ? dateRange(dates.start, dates.end) : 'Our trip'} aside={daysToGo > 0 && <span className="sub">{count(daysToGo, 'day')} to go</span>}>
          {dates ? (
            <div className="tools">
              <button className="btn" onClick={() => setDrafting(true)}>Plan our days</button>
              <button className="btn" onClick={() => { setView(view === 'list' ? 'calendar' : 'list'); setCalendarDay(''); }}>{view === 'list' ? 'Show calendar' : 'Show list'}</button>
            </div>
          ) : <p className="sub">No dates yet. Add the first place you'll stay.</p>}
        </Card>
        {view === 'calendar' && dates && (
          <Card>
            {calendarDay
              ? <DayHours date={calendarDay} actions={actions} onChangeDay={setCalendarDay} onBack={() => setCalendarDay('')} />
              : (
                <>
                  <TripGrid today={now.date} onOpenDay={setCalendarDay} />
                  <More label="Add trip to calendar"><AddToCalendar items={wholeTrip(trip)} name="Tanzania trip" /></More>
                </>
              )}
          </Card>
        )}
        {(view === 'list' || !dates) && groups.map(({ stop, days }) => (
          <Card key={stop?.id ?? days[0]}>
            <StopHeader stop={stop} onEdit={() => stop && stops.edit(stop)} onGluten={() => stop && setKitchen(stop)} />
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
        {dates && view === 'list' && (
          <Card>
            {mealsMissing && <p className="sub legend"><span className="dot" /> Days with a meal still to pick</p>}
            <div className="tools"><button className="btn" onClick={() => stops.add()}>Add a destination</button></div>
          </Card>
        )}
        {hasSample(trip) && <SampleNote />}
      </Screen>
      {actions.dialogs}
      {drafting && <PlanDraft onClose={() => setDrafting(false)} />}
      {kitchen && <GlutenForm name={`our stay in ${kitchen.name}`} current={kitchen.gluten} onClose={() => setKitchen(null)} onSave={(gluten) => store.put('stops', { ...kitchen, gluten })} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
