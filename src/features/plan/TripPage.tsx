import { useState } from 'react';
import { Card } from '../../components/Card';
import { More } from '../../components/More';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { Stop } from '../../data/types';
import { wholeTrip } from '../../lib/calendarFile';
import { count, daysBetween, localNow } from '../../lib/dates';
import { routeOf, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { GlutenForm } from '../gluten/GlutenForm';
import { AddToCalendar } from './AddToCalendar';
import { DayHours } from './DayHours';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';
import { StopHeader } from './StopHeader';
import { TripGrid } from './TripGrid';
import { usePlanActions } from './usePlanActions';

/** The calendar and the route: where we're going, when, and each day hour by hour. */
export function TripPage() {
  const trip = useTrip();
  const store = useTripStore();
  const { date: today } = localNow(new Date(useNow()));
  const stops = useEditor('stops', 'Destination');
  const actions = usePlanActions();
  /** The day open in the calendar, or empty for the whole trip. */
  const [openDay, setOpenDay] = useState('');
  const [kitchen, setKitchen] = useState<Stop | null>(null);

  const dates = tripDates(trip);
  const daysToGo = dates ? daysBetween(today, dates.start) : 0;

  return (
    <>
      <Screen title="Whole trip" back="#week" photo={photos.sunrise} layout="split" action={{ label: 'Add a destination', onClick: () => stops.add() }}>
        {dates && (
          <Card title={openDay ? undefined : 'Calendar'} aside={daysToGo > 0 && <span className="sub">{count(daysToGo, 'day')} to go</span>}>
            {openDay ? <DayHours date={openDay} actions={actions} onChangeDay={setOpenDay} onBack={() => setOpenDay('')} /> : (
              <>
                <TripGrid today={today} onOpenDay={setOpenDay} />
                <More label="Copy to my calendar"><AddToCalendar items={wholeTrip(trip)} name="Tanzania trip" /></More>
              </>
            )}
          </Card>
        )}
        <div className="panels">
          {hasSample(trip) && <SampleNote />}
          {!trip.stops.length && <Card><p>No places yet. Add the first one you'll stay in.</p></Card>}
          {routeOf(trip.stops).map((stop) => (
            <Card key={stop.id}><StopHeader stop={stop} onEdit={() => stops.edit(stop)} onGluten={() => setKitchen(stop)} /></Card>
          ))}
        </div>
      </Screen>
      {actions.dialogs}
      {kitchen && <GlutenForm name={`our stay in ${kitchen.name}`} current={kitchen.gluten} onClose={() => setKitchen(null)} onSave={(gluten) => store.put('stops', { ...kitchen, gluten })} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
