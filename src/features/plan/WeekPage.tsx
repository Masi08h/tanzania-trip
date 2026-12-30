import { useState } from 'react';
import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { addDays, dateRange, dayName, isDate, localNow, shortDate } from '../../lib/dates';
import { daysFrom, startDay } from '../../lib/here';
import { eventsOn, isPicked, stopOn, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useHere } from '../where/HereProvider';
import { MealWarning } from './MealWarning';
import { PlanDraft } from './PlanDraft';
import { usePlanActions } from './usePlanActions';

const WEEK = 7;

/** Seven days on one page, for changing plans. `param` is the first day. */
export function WeekPage({ param }: PageProps) {
  const trip = useTrip();
  const { stop } = useHere();
  const today = localNow(new Date(useNow())).date;
  const actions = usePlanActions();
  const [drafting, setDrafting] = useState(false);

  const dates = tripDates(trip);
  const start = isDate(param) ? param : (stop && startDay(trip, stop, today)) || dates?.start || '';
  const days = start ? daysFrom(trip, start, WEEK) : [];
  const last = days.at(-1) ?? '';
  const isFirst = !dates || start <= dates.start;
  const earlier = isFirst ? '' : [addDays(start, -WEEK), dates.start].sort().at(-1)!;
  const firstFree = days.find((date) => date >= today && !eventsOn(trip, date).some((event) => event.kind === 'plan')) ?? start;

  return (
    <>
      <Screen
        title="Week"
        back="#home"
        photo={photoForPlace(stopOn(trip, start)?.name) ?? photos.sunrise}
        action={start ? { label: 'Add a plan', onClick: () => actions.addPlan(firstFree) } : undefined}
      >
        <Card>
          {start ? (
            <div className="day-head">
              {earlier ? <a className="btn icon" href={`#week/${earlier}`} aria-label="Earlier"><Icon name="left" /></a> : <span className="space" />}
              <h2>{days.length > 1 ? dateRange(start, last) : shortDate(start)}</h2>
              {dates && last < dates.end ? <a className="btn icon" href={`#week/${addDays(last, 1)}`} aria-label="Later"><Icon name="right" /></a> : <span className="space" />}
            </div>
          ) : <p>Set the dates for a place first, and its days show up here.</p>}
          <ol className="week-days">
            {days.map((date, index) => {
              const events = eventsOn(trip, date).filter(isPicked);
              const there = stopOn(trip, date);
              const isNewPlace = there && (index === 0 || stopOn(trip, days[index - 1])?.id !== there.id);
              return (
                <li key={date}>
                  <h3>
                    <a className="menu-row" href={`#home/${date}`}>
                      <span>{dayName(date, today)}{isNewPlace && <span className="sub"> {there.name}</span>}</span>
                      {!events.length && <span className="sub">Free</span>}
                    </a>
                  </h3>
                  {events.map((event) => (
                    <button key={event.id} className="week-plan" onClick={() => actions.openEvent(date, event)}>
                      <span className="time">{event.label ?? (event.time || 'Any time')}</span>
                      <span className="plan-title">{event.title}<MealWarning event={event} date={date} /></span>
                    </button>
                  ))}
                </li>
              );
            })}
          </ol>
        </Card>
        <Card>
          <ul className="menu">
            {start && <li><button className="menu-row" onClick={() => setDrafting(true)}>Fill the gaps from our votes<Icon name="right" /></button></li>}
            <li><a className="menu-row" href="#trip">See the whole trip<Icon name="right" /></a></li>
          </ul>
        </Card>
      </Screen>
      {actions.dialogs}
      {drafting && <PlanDraft onClose={() => setDrafting(false)} />}
    </>
  );
}
