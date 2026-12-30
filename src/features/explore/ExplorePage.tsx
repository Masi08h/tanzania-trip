import { useMemo, useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { positionOf } from '../../data/places';
import type { Idea, IdeaKind } from '../../data/types';
import { localNow } from '../../lib/dates';
import { whereEveryoneIs } from '../../lib/family';
import { routeOf, stopOn } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { DayPlanForm } from '../days/DayPlanForm';
import { IdeaDetails } from '../ideas/IdeaDetails';
import { IdeaForm } from '../ideas/IdeaForm';
import { ideaKinds } from '../ideas/ideaKinds';
import { IdeaList } from '../ideas/IdeaList';
import { FamilyCard } from '../map/FamilyCard';
import { OutingForm } from '../map/OutingForm';
import { ShareDialog } from '../map/ShareDialog';
import { useSharing } from '../map/SharingProvider';
import { TripMap, type MapFocus } from '../map/TripMap';
import { useMe } from '../people/MeProvider';

/** What the next tap on the map is for: this person's spot, or where an idea is. */
type Picking = 'me' | Idea;

/** Find places, vote on them and see where everyone is. */
export function ExplorePage() {
  const trip = useTrip();
  const store = useTripStore();
  const now = useNow();
  const toast = useToast();
  const { me, asMe } = useMe();
  const { useSpot } = useSharing();
  const ideas = useEditor('ideas', 'Idea');
  const dayPlans = useEditor('dayPlans', 'Plan');

  const route = useMemo(() => routeOf(trip.stops), [trip.stops]);
  const [stopId, setStopId] = useState(() => (stopOn(trip, localNow().date) ?? route[0])?.id ?? '');
  const stop = route.find((item) => item.id === stopId) ?? route[0];

  const [open, setOpen] = useState<'share' | 'going' | null>(null);
  const [detailsId, setDetailsId] = useState('');
  const [picking, setPicking] = useState<Picking | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);

  const everyone = useMemo(() => whereEveryoneIs(trip, now, localNow(new Date(now)).date), [trip, now]);
  const myOuting = everyone.find(({ person }) => person.id === me?.id)?.outing;
  const details = trip.ideas.find((idea) => idea.id === detailsId);
  const stopOf = (idea: Idea) => trip.stops.find((item) => item.id === idea.stopId);

  const pick = useMemo(() => picking ? (lat: number, lng: number) => {
    setPicking(null);
    if (picking === 'me') {
      useSpot(lat, lng);
      toast('Spot shared');
    } else {
      toast(`${picking.name} is on the map`, store.put('ideas', { ...picking, lat, lng }));
    }
  } : undefined, [picking]);

  function chooseStop(id: string) {
    setStopId(id);
    const at = positionOf(route.find((item) => item.id === id)!.name);
    if (at) setFocus({ at, how: 'area' });
  }
  const addIdea = (kind: IdeaKind = 'food') => stop && asMe((person) => ideas.add({ stopId: stop.id, kind, addedBy: person.id }));

  return (
    <>
      <Screen
        title="Explore"
        photo={photos.stoneTown}
        layout="split"
        action={stop ? { label: 'Add an idea', onClick: () => addIdea() } : { label: 'Plan the route', onClick: () => { window.location.hash = '#days'; } }}
      >
        <section className="glass card map-card">
          <TripMap stops={route} ideas={trip.ideas} everyone={everyone} focus={focus} onPick={pick} onOpenIdea={setDetailsId} />
          {picking && (
            <div className="map-hint" role="status">
              {picking === 'me' ? 'Tap where you are' : `Tap where ${picking.name} is`}
              <button className="btn quiet" onClick={() => setPicking(null)}>Cancel</button>
            </div>
          )}
        </section>

        <div className="column">
          <Card>
            {stop ? (
              <>
                <div className="stop-picker" role="group" aria-label="Stop">
                  {route.map((item) => (
                    <button key={item.id} className={`btn ${item.id === stop.id ? 'on' : ''}`} aria-pressed={item.id === stop.id} onClick={() => chooseStop(item.id)}>{item.name}</button>
                  ))}
                </div>
                {ideaKinds.map(({ value }) => <IdeaList key={value} stop={stop} kind={value} onAdd={() => addIdea(value)} onOpen={(idea) => setDetailsId(idea.id)} />)}
              </>
            ) : (
              <p className="sub">Add your first stop on Days. Then everyone can suggest places here.</p>
            )}
          </Card>
          <FamilyCard
            everyone={everyone}
            now={now}
            onShare={() => asMe(() => setOpen('share'))}
            onGoing={() => asMe(() => setOpen('going'))}
            onFind={({ lat, lng }) => setFocus({ at: [lat, lng], how: 'closeUp' })}
          />
        </div>
      </Screen>

      {details && (
        <IdeaDetails
          idea={details}
          stop={stopOf(details)}
          onClose={() => setDetailsId('')}
          onEdit={() => { setDetailsId(''); ideas.edit(details); }}
          onPlace={() => { setDetailsId(''); setPicking(details); }}
          onAddToDay={() => { setDetailsId(''); dayPlans.add({ title: details.name, ideaId: details.id, date: stopOf(details)?.arrive ?? '' }); }}
        />
      )}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={route} />}
      {dayPlans.isOpen && <DayPlanForm editor={dayPlans} day="" />}
      {open === 'share' && <ShareDialog onClose={() => setOpen(null)} onPickSpot={() => { setOpen(null); setPicking('me'); }} />}
      {open === 'going' && me && <OutingForm person={me} current={myOuting} onClose={() => setOpen(null)} />}
    </>
  );
}
