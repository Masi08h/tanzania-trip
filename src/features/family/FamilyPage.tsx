import { useMemo, useState } from 'react';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { localNow } from '../../lib/dates';
import { whereEveryoneIs } from '../../lib/family';
import { routeOf } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip } from '../../state/TripContext';
import { MapHint } from '../map/MapHint';
import { TripMap, type MapFocus } from '../map/TripMap';
import { useMe } from '../people/MeProvider';
import { FamilyCard } from './FamilyCard';
import { OutingForm } from './OutingForm';
import { ShareDialog } from './ShareDialog';
import { useSharing } from './SharingProvider';

/** Where everyone is, and where they're going. */
export function FamilyPage() {
  const trip = useTrip();
  const now = useNow();
  const toast = useToast();
  const { me, asMe } = useMe();
  const { mine, useSpot, stop } = useSharing();
  const [open, setOpen] = useState<'share' | 'going' | null>(null);
  const [picking, setPicking] = useState(false);
  const [focus, setFocus] = useState<MapFocus | null>(null);

  const route = useMemo(() => routeOf(trip.stops), [trip.stops]);
  const everyone = useMemo(() => whereEveryoneIs(trip, now, localNow(new Date(now)).date), [trip, now]);

  function tapMap(lat: number, lng: number) {
    if (!picking) return;
    setPicking(false);
    useSpot(lat, lng);
    toast('Spot shared');
  }

  return (
    <>
      <Screen
        title="Family"
        photo={photos.nungwi}
        layout="split"
        action={mine
          ? { label: 'Stop sharing', onClick: () => { stop(); toast('Stopped sharing'); } }
          : { label: 'Share where I am', onClick: () => asMe(() => setOpen('share')) }}
      >
        <section className="glass card map-card">
          <TripMap stops={route} everyone={everyone} focus={focus} onTap={tapMap} picking={picking} />
          {picking && <MapHint text="Tap where you are" onCancel={() => setPicking(false)} />}
        </section>
        <FamilyCard
          everyone={everyone}
          now={now}
          onGoing={() => asMe(() => setOpen('going'))}
          onFind={({ lat, lng }) => setFocus({ at: [lat, lng], how: 'closeUp' })}
        />
      </Screen>
      {open === 'share' && <ShareDialog onClose={() => setOpen(null)} onPickSpot={() => { setOpen(null); setPicking(true); }} />}
      {open === 'going' && me && <OutingForm person={me} current={everyone.find(({ person }) => person.id === me.id)?.outing} onClose={() => setOpen(null)} />}
    </>
  );
}
