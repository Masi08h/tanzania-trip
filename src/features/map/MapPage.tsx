import { useMemo, useState } from 'react';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { localNow } from '../../lib/dates';
import { whereEveryoneIs } from '../../lib/family';
import { byDate } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';
import { FamilyCard } from './FamilyCard';
import { OutingForm } from './OutingForm';
import { ShareDialog } from './ShareDialog';
import { useSharing } from './SharingProvider';
import { TripMap } from './TripMap';

export function MapPage() {
  const trip = useTrip();
  const now = useNow();
  const toast = useToast();
  const { me, asMe } = useMe();
  const { mine, useSpot, stop } = useSharing();
  const [open, setOpen] = useState<'share' | 'going' | null>(null);
  const [picking, setPicking] = useState(false);
  const [find, setFind] = useState<{ personId: string } | null>(null);

  const route = useMemo(() => [...trip.stops].sort((a, b) => byDate(a.arrive, b.arrive)), [trip.stops]);
  const everyone = useMemo(() => whereEveryoneIs(trip, now, localNow(new Date(now)).date), [trip, now]);
  const myOuting = everyone.find(({ person }) => person.id === me?.id)?.outing;

  const pick = useMemo(() => picking ? (lat: number, lng: number) => { useSpot(lat, lng); setPicking(false); toast('Spot shared'); } : undefined, [picking]);

  return (
    <>
      <Screen
        title="Map"
        photo={photos.stoneTown}
        layout="split"
        action={mine
          ? { label: 'Stop sharing', onClick: () => { stop(); toast('Stopped sharing'); } }
          : { label: 'Share where I am', onClick: () => asMe(() => setOpen('share')) }}
      >
        <section className="glass card map-card">
          <TripMap stops={route} everyone={everyone} find={find} onPick={pick} />
          {picking && (
            <div className="map-hint" role="status">
              Tap where you are
              <button className="btn quiet" onClick={() => setPicking(false)}>Cancel</button>
            </div>
          )}
        </section>
        <FamilyCard everyone={everyone} now={now} onGoing={() => asMe(() => setOpen('going'))} onFind={(personId) => setFind({ personId })} />
      </Screen>
      {open === 'share' && <ShareDialog onClose={() => setOpen(null)} onPickSpot={() => { setOpen(null); setPicking(true); }} />}
      {open === 'going' && me && <OutingForm person={me} current={myOuting} onClose={() => setOpen(null)} />}
    </>
  );
}
