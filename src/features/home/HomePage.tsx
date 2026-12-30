import { useState } from 'react';
import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { dayName, isDate, localNow, shortDayName } from '../../lib/dates';
import { daysFrom, startDay } from '../../lib/here';
import { eventsOn, isPicked, stillToCome, stopOn } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { IdeasForDay } from '../plan/IdeasForDay';
import { usePlanActions } from '../plan/usePlanActions';
import { useHere } from '../where/HereProvider';
import { MealsToPick } from './MealsToPick';
import { NextPlan } from './NextPlan';
import { PlanRow } from './PlanRow';

const DAYS_SHOWN = 3;

/** What's coming up where you are, one day at a time. `param` is a day to start from, when it was opened from the week. */
export function HomePage({ param }: PageProps) {
  const trip = useTrip();
  const { stop } = useHere();
  const now = localNow(new Date(useNow()));
  const actions = usePlanActions();
  const [picked, setPicked] = useState('');

  const photo = photoForPlace(stop?.name) ?? photos.sunrise;
  const start = isDate(param) ? param : stop ? startDay(trip, stop, now.date) : '';

  if (!stop || !start) {
    return (
      <Screen title={stop?.name ?? 'Tanzania'} titleHref={stop && '#where'} photo={photo} layout="narrow">
        <Card title={stop ? `No dates for ${stop.name} yet` : 'No places yet'}>
          <p>{stop ? 'Add them, and its days show up here.' : "Add the first place you'll stay, and its days show up here."}</p>
          <a className="btn primary" href="#trip">{stop ? 'Set the dates' : 'Plan the route'}</a>
        </Card>
      </Screen>
    );
  }

  const days = daysFrom(trip, start, DAYS_SHOWN);
  const date = days.includes(picked) ? picked : days[0];
  const isToday = date === now.date;
  const there = stopOn(trip, date);
  const all = eventsOn(trip, date);
  const events = isToday ? stillToCome(all, now.time) : all;
  const [next, ...later] = events.filter(isPicked);
  const toPick = events.filter((event) => !isPicked(event));
  const isFree = !all.some((event) => event.kind === 'plan');

  return (
    <>
      <Screen title={stop.name} titleHref="#where" photo={photo} layout="split">
        <div className="full day-tabs" role="group" aria-label="Day">
          {days.map((day) => (
            <button key={day} className={`btn ${day === date ? 'on' : ''}`} aria-pressed={day === date} aria-label={dayName(day, now.date)} onClick={() => setPicked(day)}>{shortDayName(day, now.date)}</button>
          ))}
          <a className="btn quiet" href={`#week/${start}`}>Week</a>
        </div>
        {there && there.id !== stop.id && <p className="full elsewhere">In {there.name}</p>}
        {next && <NextPlan key={next.id} event={next} date={date} stop={there} pagePhoto={photo} onOpen={() => actions.openEvent(date, next)} />}
        <div className="panels">
          {later.map((event) => <PlanRow key={event.id} event={event} date={date} onOpen={() => actions.openEvent(date, event)} />)}
          {!next && (
            <Card title={isToday && all.some(isPicked) ? "That's everything for today" : 'Nothing planned'}>
              {there && isFree && <IdeasForDay stop={there} onAdd={(idea) => actions.addIdea(date, idea)} />}
              <button className="btn" onClick={() => actions.addPlan(date)}>Add a plan</button>
            </Card>
          )}
          <MealsToPick meals={toPick} date={date} onPick={(event) => actions.openEvent(date, event)} />
        </div>
      </Screen>
      {actions.dialogs}
    </>
  );
}
