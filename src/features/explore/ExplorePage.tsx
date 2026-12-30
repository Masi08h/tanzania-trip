import { useMemo, useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { nearestStop, positionOf } from '../../data/places';
import type { Idea, Stop } from '../../data/types';
import { localNow } from '../../lib/dates';
import { whereEveryoneIs } from '../../lib/family';
import { hasBeen } from '../../lib/ideas';
import { routeOf, stopOn } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaForm } from '../ideas/IdeaForm';
import { ideaKinds } from '../ideas/ideaKinds';
import { IdeaList } from '../ideas/IdeaList';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { MapHint } from '../map/MapHint';
import { TripMap, type MapFocus } from '../map/TripMap';
import { useMe } from '../people/MeProvider';

/** The stop or idea the next tap on the map is for. */
type Picking = { collection: 'ideas'; item: Idea } | { collection: 'stops'; item: Stop };

/** Find places and vote on them. */
export function ExplorePage() {
  const trip = useTrip();
  const store = useTripStore();
  const now = useNow();
  const toast = useToast();
  const { asMe } = useMe();
  const ideas = useEditor('ideas', 'Idea');

  const route = useMemo(() => routeOf(trip.stops), [trip.stops]);
  const [stopId, setStopId] = useState(() => (stopOn(trip, localNow().date) ?? route[0])?.id ?? '');
  const stop = route.find((item) => item.id === stopId) ?? route[0];

  const [detailsId, setDetailsId] = useState('');
  const [picking, setPicking] = useState<Picking | null>(null);
  /** Where someone tapped the map, before saying what's there. */
  const [spot, setSpot] = useState<[lat: number, lng: number] | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);

  const everyone = useMemo(() => whereEveryoneIs(trip, now, localNow(new Date(now)).date), [trip, now]);
  const placed = useMemo(() => trip.ideas.map((idea) => ({ ...idea, done: hasBeen(trip, idea) })), [trip]);

  function tapMap(lat: number, lng: number) {
    if (!picking) return setSpot([lat, lng]);
    setPicking(null);
    const { collection, item } = picking;
    toast(`${item.name} is on the map`, store.put(collection, { ...item, lat, lng }));
  }

  function startPicking(next: Picking) {
    setSpot(null);
    setPicking(next);
  }

  function chooseStop(id: string) {
    setStopId(id);
    const at = positionOf(route.find((item) => item.id === id)!);
    if (at) setFocus({ at, how: 'area' });
  }
  const addIdea = () => stop && asMe((person) => ideas.add({ stopId: stop.id, addedBy: person.id }));
  function addHere([lat, lng]: [number, number]) {
    setSpot(null);
    asMe((person) => ideas.add({ stopId: nearestStop(route, [lat, lng])!.id, kind: 'todo', addedBy: person.id, lat, lng }));
  }

  return (
    <>
      <Screen
        title="Explore"
        photo={photos.stoneTown}
        layout="split"
        action={stop ? { label: 'Add an idea', onClick: addIdea } : { label: 'Plan the route', onClick: () => { window.location.hash = '#days'; } }}
      >
        <section className="glass card map-card">
          <TripMap stops={route} ideas={placed} everyone={everyone} focus={focus} onTap={tapMap} picking={picking !== null} spot={spot} onOpenIdea={setDetailsId} />
          {picking && <MapHint text={`Tap where ${picking.item.name} is`} onCancel={() => setPicking(null)} />}
          {spot && stop && (
            <MapHint onCancel={() => setSpot(null)}>
              <button className="btn primary" onClick={() => addHere(spot)}>Add a place here</button>
            </MapHint>
          )}
        </section>

        <Card>
          {stop ? (
            <>
              <div className="stop-picker" role="group" aria-label="Stop">
                {route.map((item) => (
                  <button key={item.id} className={`btn ${item.id === stop.id ? 'on' : ''}`} aria-pressed={item.id === stop.id} onClick={() => chooseStop(item.id)}>{item.name}</button>
                ))}
              </div>
              <p className="sub">Tap the map to add a place there.</p>
              {!positionOf(stop) && (
                <div className="section">
                  <p className="sub">{stop.name} isn't on the map yet.</p>
                  <button className="btn" onClick={() => startPicking({ collection: 'stops', item: stop })}>Put it on the map</button>
                </div>
              )}
              {ideaKinds.map(({ value }) => <IdeaList key={value} stop={stop} kind={value} onOpen={(idea) => setDetailsId(idea.id)} />)}
            </>
          ) : (
            <p className="sub">Add your first stop on Days. Then everyone can suggest places here.</p>
          )}
        </Card>
      </Screen>

      {detailsId && (
        <IdeaSheet
          ideaId={detailsId}
          onClose={() => setDetailsId('')}
          onShow={({ lat, lng }) => { setDetailsId(''); setFocus({ at: [lat!, lng!], how: 'closeUp' }); }}
          onPlace={(item) => { setDetailsId(''); startPicking({ collection: 'ideas', item }); }}
        />
      )}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={route} />}
    </>
  );
}
