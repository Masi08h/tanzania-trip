import { Screen } from '../../components/Screen';
import { photoForPlace, photos, pictureFor } from '../../data/photos';
import { addDays, count, localNow } from '../../lib/dates';
import { dayToPlan } from '../../lib/guide';
import { startDay } from '../../lib/here';
import { stopOn, tripDates } from '../../lib/itinerary';
import { entriesOn, hasPlan, stillToCome, type Entry } from '../../lib/slots';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import type { Trip } from '../../data/types';
import { EntryRow } from '../calendar/EntryRow';
import { AboutPlace } from '../guide/AboutPlace';
import { DayGuide } from '../guide/DayGuide';
import { PlacePicture } from '../guide/PlacePicture';
import { useGuide } from '../guide/useGuide';
import { useCalendar } from '../calendar/useCalendar';
import { useVotesWaiting } from '../calendar/useVotesWaiting';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { NextPlan } from './NextPlan';

/** The plans on the first day from here on that has any, soonest first. */
function nextPlans(trip: Trip, from: string, now: { date: string; time: string }): Entry[] {
  const end = tripDates(trip)?.end ?? from;
  for (let date = from; date <= end; date = addDays(date, 1)) {
    const plans = entriesOn(trip, date).filter(hasPlan);
    const left = date === now.date ? stillToCome(plans, now.time) : plans;
    if (left.length) return left;
  }
  return [];
}

/** What's on now or next where you are, and any votes waiting. */
export function HomePage() {
  const trip = useTrip();
  const { stop } = useHere();
  const { asMe } = useMe();
  const now = localNow(new Date(useNow()));
  const calendar = useCalendar();
  const waiting = useVotesWaiting();

  const start = stop && startDay(trip, stop, now.date);
  const [next, ...later] = start ? nextPlans(trip, start, now) : [];
  const days = useGuide();
  const day = start ? dayToPlan(days, start) : undefined;
  // Planning where we are comes before a plan further along the route.
  const isElsewhere = next && stopOn(trip, next.date)?.id !== stop?.id;
  const guideFirst = day && (!next || (isElsewhere && day.date <= next.date));

  return (
    <>
      <Screen title={stop?.name ?? 'Tanzania'} titleHref={stop && '#where'} photo={photoForPlace(stop?.name) ?? photos.sunrise} layout="split">
        {guideFirst ? <DayGuide key={day.date} day={day} picture={<PlacePicture area={pictureFor(stop?.name)} />} onOpen={calendar.openEntry} /> : <NextPlan entry={next} now={now} stop={next ? stopOn(trip, next.date) : stop} hasDates={Boolean(start)} onOpen={() => next && calendar.openEntry(next)} />}
        <div className="panels">
          {waiting.length > 0 && (
            <button className="btn primary" onClick={() => asMe(() => calendar.openEntry(waiting[0]))}>{count(waiting.length, 'thing')} {waiting.length === 1 ? 'needs' : 'need'} your vote</button>
          )}
          {!guideFirst && later.length > 0 && (
            <section className="glass card">
              <h2>Later that day</h2>
              {later.map((entry) => <EntryRow key={entry.id} entry={entry} onOpen={() => calendar.openEntry(entry)} />)}
            </section>
          )}
          {(guideFirst || !next) && <AboutPlace stop={stop} />}
          {!guideFirst && day && <DayGuide key={day.date} day={day} onOpen={calendar.openEntry} />}
        </div>
      </Screen>
      {calendar.dialogs}
    </>
  );
}
