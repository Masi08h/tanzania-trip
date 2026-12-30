import { useMemo, useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { nearestStop, positionOf } from '../../data/places';
import type { Idea, Stop } from '../../data/types';
import { count, localNow } from '../../lib/dates';
import { whereEveryoneIs } from '../../lib/family';
import { hasBeen, toVoteOn } from '../../lib/ideas';
import { routeOf, stopOn } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaForm } from '../ideas/IdeaForm';
import { ideaKinds } from '../ideas/ideaKinds';
import { IdeaList } from '../ideas/IdeaList';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { QuickVote } from '../ideas/QuickVote';
import { MapHint } from '../map/MapHint';
import { TripMap, type MapFocus } from '../map/TripMap';
import { useMe } from '../people/MeProvider';

/** The stop or idea the next tap on the map is for. */
type Picking = { collection: 'ideas'; item: Idea } | { collection: 'stops'; item: Stop };

/** Find places and vote on them. */
export function PlacesPage() {
  const trip = useTrip();
  const store = useTripStore();
  const now = useNow();
  const toast = useToast();
  const { me, asMe } = useMe();
  const ideas = useEditor('ideas', 'Place');

  const route = useMemo(() => routeOf(trip.stops), [trip.stops]);
  const [stopId, setStopId] = useState(() => (stopOn(trip, localNow().date) ?? route[0])?.id ?? '');
  const stop = route.find((item) => item.id === stopId) ?? route[0];

  const unvoted = toVoteOn(trip, route, me?.id);
  /** A phone shows the list or the map. A computer has room for both. */
  const [showMap, setShowMap] = useState(false);
  const [voting, setVoting] = useState(false);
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
    setShowMap(true);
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
        title="Places"
        photo={photos.stoneTown}
        layout="split"
        action={stop ? { label: 'Suggest a place', onClick: addIdea } : { label: 'Plan the route', onClick: () => { window.location.hash = '#plan'; } }}
      >
        <Card>
          {stop ? (
            <>
              <div className="stop-picker" role="group" aria-label="Destination">
                {route.map((item) => (
                  <button key={item.id} className={`btn ${item.id === stop.id ? 'on' : ''}`} aria-pressed={item.id === stop.id} onClick={() => chooseStop(item.id)}>{item.name}</button>
                ))}
              </div>
              <div className="tools">
                {unvoted.length > 0 && <button className="btn" onClick={() => asMe(() => setVoting(true))}>Vote on {count(unvoted.length, 'place')}</button>}
                <button className="btn phone-only" onClick={() => { setSpot(null); setShowMap(!showMap); }}>{showMap ? 'Show list' : 'Show map'}</button>
              </div>
              {!positionOf(stop) && (
                <div className="section">
                  <p className="sub">{stop.name} isn't on the map yet.</p>
                  <button className="btn" onClick={() => startPicking({ collection: 'stops', item: stop })}>Put it on the map</button>
                </div>
              )}
              <div className={`idea-lists ${showMap ? 'not-on-phone' : ''}`}>
                {ideaKinds.map(({ value }) => <IdeaList key={value} stop={stop} kind={value} onOpen={(idea) => setDetailsId(idea.id)} />)}
              </div>
            </>
          ) : (
            <p className="sub">Add your first destination on Plan. Then everyone can suggest places here.</p>
          )}
        </Card>
        <section className={`glass card map-card places-map ${showMap ? '' : 'not-on-phone'}`}>
          <TripMap stops={route} ideas={placed} everyone={everyone} focus={focus} onTap={tapMap} picking={picking !== null} spot={spot} onOpenIdea={setDetailsId} />
          {picking && <MapHint text={`Tap where ${picking.item.name} is`} onCancel={() => setPicking(null)} />}
          {spot && stop && (
            <MapHint onCancel={() => setSpot(null)}>
              <button className="btn primary" onClick={() => addHere(spot)}>Add a place here</button>
            </MapHint>
          )}
          <p className="sub map-tip">Tap the map to add a place there.</p>
        </section>
      </Screen>

      {detailsId && (
        <IdeaSheet
          ideaId={detailsId}
          onClose={() => setDetailsId('')}
          onShow={({ lat, lng }) => { setDetailsId(''); setSpot(null); setShowMap(true); setFocus({ at: [lat!, lng!], how: 'closeUp' }); }}
          onPlace={(item) => { setDetailsId(''); startPicking({ collection: 'ideas', item }); }}
        />
      )}
      {voting && me && <QuickVote me={me} ideas={unvoted} onClose={() => setVoting(false)} />}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={route} />}
    </>
  );
}
