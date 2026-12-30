import { useState } from 'react';
import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { windowStart } from '../../lib/calendarGrid';
import { addDays, dateRange, isDate, localNow, mediumDate } from '../../lib/dates';
import { daysFrom, startDay } from '../../lib/here';
import { stopOn, tripDates } from '../../lib/itinerary';
import { useMinWidth } from '../../lib/useMinWidth';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { CalendarBar } from './CalendarBar';
import { CalendarMenu } from './CalendarMenu';
import { TimeGrid } from './TimeGrid';
import { TripGrid } from './TripGrid';
import { useCalendar } from './useCalendar';
import { useVotesWaiting } from './useVotesWaiting';

const photo = photos.stoneTown;
const showFrom = (date: string) => { window.location.hash = `#calendar/${date}`; };

/** The calendar we all fill in together. `param` is the first day to show, or 'month' for the whole trip. */
export function CalendarPage({ param }: PageProps) {
  const trip = useTrip();
  const { stop } = useHere();
  const { asMe } = useMe();
  const now = localNow(new Date(useNow()));
  const isComputer = useMinWidth(56);
  const fitsThree = useMinWidth(18); // Below this, large text leaves room for one day only.
  const calendar = useCalendar();
  const waiting = useVotesWaiting();
  /** The day open hour by hour, from the month. */
  const [openDay, setOpenDay] = useState('');
  const [showsMenu, setShowsMenu] = useState(false);

  const dates = tripDates(trip);
  const start = isDate(param) ? param : (stop && startDay(trip, stop, now.date)) || dates?.start || '';
  if (!start) {
    return (
      <Screen title="Calendar" photo={photo}>
        <Card title="No dates yet">
          <p>Add the places you'll stay and when, and their days show up here.</p>
          <a className="btn primary" href="#trip">Add places and dates</a>
        </Card>
      </Screen>
    );
  }

  const view = param !== 'month' ? 'week' : openDay ? 'day' : 'month';
  const length = view === 'day' ? 1 : isComputer ? 7 : fitsThree ? 3 : 1;
  const first = windowStart(view === 'day' ? openDay : start, length, dates);
  const days = daysFrom(trip, first, length);
  const isTripOn = dates !== null && dates.start <= now.date && now.date <= dates.end;
  const show = view === 'day' ? setOpenDay : showFrom;

  /** Moves this many days along, or back if it's negative. Nothing if the trip has no more. */
  function steps(by: number) {
    if (!dates || (by < 0 ? first <= dates.start : days.at(-1)! >= dates.end)) return undefined;
    const target = windowStart(addDays(first, by), length, dates);
    return () => show(target < dates.start ? dates.start : target);
  }

  return (
    <>
      <Screen title="Calendar" photo={photo} layout="full">
        <CalendarBar
          heading={view === 'month' ? dateRange(dates?.start ?? first, dates?.end ?? first) : days.length > 1 ? dateRange(first, days.at(-1)!) : mediumDate(first)}
          place={days.length === 1 && view !== 'month' ? stopOn(trip, first)?.name : undefined}
          onEarlier={steps(-length)}
          onLater={steps(length)}
          onToday={() => showFrom(isTripOn ? now.date : dates?.start ?? start)}
          isTripOn={isTripOn}
          view={view}
          onMonth={() => setOpenDay('')}
          votes={waiting.length}
          onVote={() => asMe(() => calendar.openEntry(waiting[0]))}
          onMore={() => setShowsMenu(true)}
        />
        <div className="glass calendar-sheet">
          <div className="scroll" key={view}>
            {view === 'month' ? <TripGrid today={now.date} onOpenDay={setOpenDay} /> : <TimeGrid days={days} now={now} calendar={calendar} onSwipe={(by) => steps(by)?.()} />}
          </div>
          <button className="btn primary icon add" aria-label="Add" onClick={() => calendar.addOn(days.includes(now.date) ? now.date : days[0])}><Icon name="add" size={24} /></button>
        </div>
      </Screen>
      {showsMenu && <CalendarMenu photo={photo} onClose={() => setShowsMenu(false)} />}
      {calendar.dialogs}
    </>
  );
}
