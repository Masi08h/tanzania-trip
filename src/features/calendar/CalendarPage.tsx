import { useState } from 'react';
import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { More } from '../../components/More';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { wholeTrip } from '../../lib/calendarFile';
import { count, isDate, localNow } from '../../lib/dates';
import { startDay } from '../../lib/here';
import { tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { AddToCalendar } from './AddToCalendar';
import { DayHours } from './DayHours';
import { TripGrid } from './TripGrid';
import { useCalendar } from './useCalendar';
import { useVotesWaiting } from './useVotesWaiting';
import { WeekList } from './WeekList';

/** The calendar we all fill in together. `param` is the first day to show, or 'month' for the whole trip. */
export function CalendarPage({ param }: PageProps) {
  const trip = useTrip();
  const { stop } = useHere();
  const { asMe } = useMe();
  const today = localNow(new Date(useNow())).date;
  const calendar = useCalendar();
  const waiting = useVotesWaiting();
  /** The day open hour by hour, from the month. */
  const [openDay, setOpenDay] = useState('');

  const isMonth = param === 'month';
  const start = isDate(param) ? param : (stop && startDay(trip, stop, today)) || tripDates(trip)?.start || '';

  return (
    <>
      <Screen
        title="Calendar"
        photo={photos.stoneTown}
        action={waiting.length ? { label: `Vote on ${count(waiting.length, 'thing')}`, onClick: () => asMe(() => calendar.openEntry(waiting[0])) } : undefined}
      >
        {start ? (
          <>
            <nav className="day-tabs" aria-label="View">
              <a className={`btn ${isMonth ? '' : 'on'}`} href="#calendar" aria-current={isMonth ? undefined : 'true'}>Week</a>
              <a className={`btn ${isMonth ? 'on' : ''}`} href="#calendar/month" aria-current={isMonth ? 'true' : undefined} onClick={() => setOpenDay('')}>Month</a>
            </nav>
            <Card>
              {!isMonth ? <WeekList start={start} today={today} calendar={calendar} />
                : openDay ? <DayHours date={openDay} calendar={calendar} onChangeDay={setOpenDay} onBack={() => setOpenDay('')} />
                : <TripGrid today={today} onOpenDay={setOpenDay} />}
            </Card>
          </>
        ) : <Card title="No dates yet"><p>Add the places you'll stay and when, and their days show up here.</p></Card>}
        <Card>
          <ul className="menu">
            {stop && <li><a className="menu-row" href="#ideas">Ideas for {stop.name}<Icon name="right" /></a></li>}
            <li><a className="menu-row" href="#trip">Places and dates<Icon name="right" /></a></li>
          </ul>
          {start && <More label="Copy to my own calendar"><AddToCalendar items={wholeTrip(trip)} name="Tanzania trip" /></More>}
        </Card>
      </Screen>
      {calendar.dialogs}
    </>
  );
}
