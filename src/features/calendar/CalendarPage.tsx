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
import { useMinWidth } from '../../lib/useMinWidth';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { AddToCalendar } from './AddToCalendar';
import { CalendarTabs } from './CalendarTabs';
import { DaysView } from './DaysView';
import { TripGrid } from './TripGrid';
import { useCalendar } from './useCalendar';
import { useVotesWaiting } from './useVotesWaiting';

/** The calendar we all fill in together. `param` is the first day to show, or 'month' for the whole trip. */
export function CalendarPage({ param }: PageProps) {
  const trip = useTrip();
  const { stop } = useHere();
  const { asMe } = useMe();
  const now = localNow(new Date(useNow()));
  const isComputer = useMinWidth(56);
  const fitsThree = useMinWidth(18); // Below this, large text leaves room for one day only.
  const daysAcross = isComputer ? 7 : fitsThree ? 3 : 1;
  const calendar = useCalendar();
  const waiting = useVotesWaiting();
  /** The day open hour by hour, from the month. */
  const [openDay, setOpenDay] = useState('');

  const isMonth = param === 'month';
  const start = isDate(param) ? param : (stop && startDay(trip, stop, now.date)) || tripDates(trip)?.start || '';

  return (
    <>
      <Screen
        title="Calendar"
        photo={photos.stoneTown}
        action={waiting.length ? { label: `Vote on ${count(waiting.length, 'thing')}`, onClick: () => asMe(() => calendar.openEntry(waiting[0])) } : undefined}
      >
        {start ? (
          <>
            <CalendarTabs view={isMonth ? 'month' : 'week'} onReset={() => setOpenDay('')} />
            <Card>
              {!isMonth ? <DaysView start={start} length={daysAcross} now={now} calendar={calendar} onGo={(date) => { window.location.hash = `#calendar/${date}`; }} />
                : openDay ? <DaysView start={openDay} length={1} now={now} calendar={calendar} onGo={setOpenDay} onBack={() => setOpenDay('')} />
                : <TripGrid today={now.date} onOpenDay={setOpenDay} />}
            </Card>
          </>
        ) : <Card title="No dates yet"><p>Add the places you'll stay and when, and their days show up here.</p></Card>}
        <Card>
          <ul className="menu">
            <li><a className="menu-row" href="#trip">Places and dates<Icon name="right" /></a></li>
          </ul>
          {start && <More label="Copy to my own calendar"><AddToCalendar items={wholeTrip(trip)} name="Tanzania trip" /></More>}
        </Card>
      </Screen>
      {calendar.dialogs}
    </>
  );
}
