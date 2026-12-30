import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { Stop } from '../../data/types';
import { count, daysBetween, localNow } from '../../lib/dates';
import { routeOf, tripDates } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { GlutenForm } from '../gluten/GlutenForm';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';
import { StopHeader } from './StopHeader';

/** Where we're going and when. Changing a stay moves everything planned for it. */
export function RoutePage() {
  const trip = useTrip();
  const store = useTripStore();
  const { date: today } = localNow(new Date(useNow()));
  const stops = useEditor('stops', 'Destination');
  const [kitchen, setKitchen] = useState<Stop | null>(null);

  const dates = tripDates(trip);
  const daysToGo = dates ? daysBetween(today, dates.start) : 0;

  return (
    <>
      <Screen title="Places and dates" back="#calendar" photo={photos.sunrise} layout="narrow" action={{ label: 'Add a destination', onClick: () => stops.add() }}>
        {daysToGo > 0 && <p className="elsewhere">{count(daysToGo, 'day')} to go</p>}
        {hasSample(trip) && <SampleNote />}
        {!trip.stops.length && <Card><p>No places yet. Add the first one you'll stay in.</p></Card>}
        {routeOf(trip.stops).map((stop) => (
          <Card key={stop.id}><StopHeader stop={stop} onEdit={() => stops.edit(stop)} onGluten={() => setKitchen(stop)} /></Card>
        ))}
      </Screen>
      {kitchen && <GlutenForm name={`our stay in ${kitchen.name}`} current={kitchen.gluten} onClose={() => setKitchen(null)} onSave={(gluten) => store.put('stops', { ...kitchen, gluten })} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
