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
  const later = eventsOn(trip, tomorrow);

  const idea = trip.ideas.find((item) => item.id === next?.ideaId);
  const { lat, lng } = idea ?? {};
  const directions = idea && (lat !== undefined && lng !== undefined ? directionsLink({ lat, lng }) : mapsLink(idea, stop));

  return (
    <>
      <Screen
        title="Now"
        photo={photoForPlace(stop?.name) ?? photos.sunrise}
        action={{ label: 'Add a plan', onClick: () => actions.addPlan(isBefore ? start : now.date) }}
      >
        <Card title={isBefore ? 'We leave tomorrow' : 'Next'} aside={stop && <span className="sub">{stop.name}</span>}>
          {next ? (
            <>
              <span className="big meal">{next.label ?? (next.time || 'Any time')}</span>
              <div className="lead"><EventTitle event={next} date={now.date} onOpenIdea={actions.openIdea} /></div>
              {directions && <a className="btn on" href={directions} target="_blank" rel="noreferrer">{lat === undefined ? 'Find on Google Maps' : 'Directions'}</a>}
              <Coming eventId={next.id} />
            </>
          ) : <p>{isBefore ? `First destination: ${stop?.name ?? 'not set yet'}.` : 'Nothing else planned today.'}</p>}
        </Card>
        {dinner && !dinner.meal && (
          <Card title="Dinner tonight" aside={<button className="btn" onClick={() => actions.openEvent(now.date, dinner)}>Pick dinner</button>}>
            <p className="sub">Nothing picked yet.</p>
          </Card>
        )}
        {today.length > 0 && (
          <Card title={`Today, ${longDate(now.date)}`}>
            <DayTimeline date={now.date} events={today} nowTime={now.time} onOpen={(event) => actions.openEvent(now.date, event)} onOpenIdea={actions.openIdea} />
          </Card>
        )}
        {later.length > 0 && (
          <Card title={`Tomorrow, ${longDate(tomorrow)}`}>
            <DayTimeline date={tomorrow} events={later} nowTime={null} onOpen={(event) => actions.openEvent(tomorrow, event)} onOpenIdea={actions.openIdea} />
          </Card>
        )}
      </Screen>
      {actions.dialogs}
    </>
  );
}
