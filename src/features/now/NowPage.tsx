import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { addDays, localNow, longDate } from '../../lib/dates';
import { directionsLink } from '../../lib/family';
import { mapsLink } from '../../lib/ideas';
import { eventsOn, stopOn, tripDates, type DayEvent } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip } from '../../state/TripContext';
import { Coming } from '../plan/Coming';
import { DayTimeline, EventTitle } from '../plan/DayTimeline';
import { usePlanActions } from '../plan/usePlanActions';

const isPicked = (event: DayEvent) => event.kind === 'plan' || event.meal !== undefined;

/** What's next, for looking at while out. It works without signal. */
export function NowPage() {
  const trip = useTrip();
  const now = localNow(new Date(useNow()));
  const actions = usePlanActions();
  const start = tripDates(trip)?.start ?? now.date;

  const isBefore = now.date < start;
  const today = isBefore ? [] : eventsOn(trip, now.date);
  const next = today.find((event) => event.time >= now.time && isPicked(event)) ?? today.find((event) => !event.time);
  const dinner = today.find((event) => event.slot === 'dinner');
  const tomorrow = isBefore ? start : addDays(now.date, 1);
  const stop = stopOn(trip, isBefore ? start : now.date);
  const tomorrowsEvents = eventsOn(trip, tomorrow);
  // What's next and tonight's dinner have their own cards, and what's over is over.
  const later = today.filter((event) => event !== next && (!event.time || event.time >= now.time) && !(event === dinner && !dinner.meal));
  const addPlan = () => actions.addPlan(isBefore ? start : now.date);

  const idea = trip.ideas.find((item) => item.id === next?.ideaId);
  const { lat, lng } = idea ?? {};
  const hasSpot = lat !== undefined && lng !== undefined;
  const directions = idea && (hasSpot ? directionsLink({ lat, lng }) : mapsLink(idea, stop));

  return (
    <>
      <Screen
        title="Now"
        photo={photoForPlace(stop?.name) ?? photos.sunrise}
        action={directions ? { label: hasSpot ? 'Directions' : 'Find on Google Maps', href: directions } : { label: 'Add a plan', onClick: addPlan }}
      >
        <Card title={isBefore ? 'We leave tomorrow' : 'Next'} aside={stop && <span className="sub">{stop.name}</span>}>
          {next ? (
            <>
              <span className="big meal">{next.label ?? (next.time || 'Any time')}</span>
              <div className="lead"><EventTitle event={next} date={now.date} onOpenIdea={actions.openIdea} /></div>
              <Coming eventId={next.id} />
            </>
          ) : <p>{isBefore ? `First destination: ${stop?.name ?? 'not set yet'}.` : 'Nothing else planned today.'}</p>}
        </Card>
        {dinner && !dinner.meal && (
          <Card title="Dinner tonight" aside={<button className="btn" onClick={() => actions.openEvent(now.date, dinner)}>Pick dinner</button>}>
            <p className="sub">Nothing picked yet.</p>
          </Card>
        )}
        {!isBefore && (later.length > 0 || directions) && (
          <Card title="Later today" aside={directions && <button className="btn" onClick={addPlan}>Add a plan</button>}>
            {later.length
              ? <DayTimeline date={now.date} events={later} nowTime={null} onOpen={(event) => actions.openEvent(now.date, event)} onOpenIdea={actions.openIdea} />
              : <p className="sub">Nothing else yet.</p>}
          </Card>
        )}
        {tomorrowsEvents.length > 0 && (
          <Card title={`Tomorrow, ${longDate(tomorrow)}`}>
            <DayTimeline date={tomorrow} events={tomorrowsEvents} nowTime={null} onOpen={(event) => actions.openEvent(tomorrow, event)} onOpenIdea={actions.openIdea} />
          </Card>
        )}
      </Screen>
      {actions.dialogs}
    </>
  );
}
