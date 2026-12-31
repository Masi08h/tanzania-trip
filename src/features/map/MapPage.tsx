import { useEffect, useMemo, useState } from 'react';
import { Icon } from '../../components/Icon';
import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photoForPlace, photos } from '../../data/photos';
import { nearestStop, positionOf } from '../../data/places';
import type { Idea, Stop } from '../../data/types';
import { localNow } from '../../lib/dates';
import { whereWeShouldBe, type Expected } from '../../lib/expected';
import { whereEveryoneIs } from '../../lib/family';
import { keyOf, kmFrom, spotOf } from '../../lib/suggestions';
import { routeOf } from '../../lib/itinerary';
import { useNow } from '../../lib/useNow';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { FamilyCard } from '../family/FamilyCard';
import { OutingForm } from '../family/OutingForm';
import { ShareDialog } from '../family/ShareDialog';
import { useSharing } from '../family/SharingProvider';
import { PlaceDetails } from '../guide/PlaceDetails';
import { AddToDayForm } from '../ideas/AddToDayForm';
import { IdeaForm } from '../ideas/IdeaForm';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { MapHint } from './MapHint';
import { mapPlaces } from './mapPlaces';
import { PlaceCard, PlaceChoice } from './PlaceCard';
import { TripMap, type MapFocus } from './TripMap';

/** How far around a stop the map opens on, in km. */
const AROUND = 30;

/** What the next tap on the map is for: this person's spot, or a place that isn't on the map. */
type Picking = 'me' | { collection: 'ideas'; item: Idea } | { collection: 'stops'; item: Stop };

/** Our places and our people on one map. `param` is a place to show, or to put on the map if it isn't yet. */
export function MapPage({ param }: PageProps) {
  const trip = useTrip();
  const store = useTripStore();
  const now = useNow();
  const toast = useToast();
  const { me, asMe } = useMe();
  const { stop: here } = useHere();
  const sharing = useSharing();
  const ideas = useEditor('ideas', 'Place');

  const [dialog, setDialog] = useState<'share' | 'going' | null>(null);
  /** The places under the pin that was tapped, and the one whose card is open, if there's a choice. */
  const [{ keys: tapped, chosen }, setPin] = useState<{ keys: string[]; chosen?: string }>({ keys: [] });
  const setTapped = (keys: string[]) => setPin({ keys });
  const [sheet, setSheet] = useState<'details' | 'suggest' | null>(null);
  const [picking, setPicking] = useState<Picking | null>(null);
  /** Where someone tapped the map, before saying what's there. */
  const [spot, setSpot] = useState<[lat: number, lng: number] | null>(null);
  const route = useMemo(() => routeOf(trip.stops), [trip.stops]);
  const places = useMemo(() => mapPlaces(trip, route), [trip, route]);
  const today = localNow(new Date(now));
  const expected = useMemo(() => whereWeShouldBe(trip, today), [trip, today.date, today.time]);
  const [focus, setFocus] = useState<MapFocus | null>(() => {
    // Opens on where our plans say we are, unless someone chose to look at another place today.
    if (expected && !param && expected.stop.id === here?.id) return focusOn(expected);
    const at = here && positionOf(here);
    return at && !param ? { at, how: 'area', fit: around(here) } : null;
  });

  /** True once the map shows somewhere other than where our plans say we are. */
  const [isAway, setIsAway] = useState(expected?.stop.id !== here?.id || param !== '');

  const everyone = useMemo(() => whereEveryoneIs(trip, now, today.date), [trip, now]);
  const near = places.filter(({ key }) => tapped.includes(key));
  const open = near.length === 1 ? near[0] : near.find(({ key }) => key === chosen);

  /** The places close to a stop, to open the map on. A day trip further away is there when you move it. */
  function around(stop: Stop) {
    return places.filter((item) => item.stop?.id === stop.id && kmFrom(stop, item.place) <= AROUND).map((place) => place.at);
  }
  /** Close up for a plan, or the whole destination while nothing is on. */
  function focusOn({ at, stop, plan }: Expected): MapFocus {
    return { at, how: 'area', fit: plan ? [at] : around(stop) };
  }
  const show = ({ lat, lng }: { lat?: number; lng?: number }) => { setIsAway(true); setFocus({ at: [lat!, lng!], how: 'closeUp' }); };
  function startPicking(next: Picking) {
    setSpot(null);
    setTapped([]);
    setSheet(null);
    setPicking(next);
  }

  useEffect(() => {
    const idea = store.get().ideas.find((item) => item.id === param);
    if (!idea) return;
    const at = spotOf(idea)?.at;
    if (at) {
      show({ lat: at[0], lng: at[1] });
      setTapped([keyOf(idea)]);
    } else startPicking({ collection: 'ideas', item: idea });
  }, [param, store]);

  function tapMap(lat: number, lng: number) {
    // Like any map app, tapping away from a place closes its card.
    if (!picking && tapped.length) return setTapped([]);
    if (!picking) return route.length ? setSpot([lat, lng]) : undefined;
    setPicking(null);
    if (picking === 'me') {
      sharing.useSpot(lat, lng);
      return toast('Spot shared');
    }
    const { collection, item } = picking;
    toast(`${item.name} is on the map`, store.put(collection, { ...item, lat, lng }));
  }

  function addHere([lat, lng]: [number, number]) {
    setSpot(null);
    asMe((person) => ideas.add({ stopId: nearestStop(route, [lat, lng])!.id, kind: 'todo', addedBy: person.id, lat, lng }));
  }

  return (
    <>
      <Screen
        title={here?.name ?? 'Map'}
        titleHref={here && '#where/map'}
        page={here && 'Map'}
        photo={photoForPlace(here?.name) ?? photos.sunrise}
        layout="split"
        action={sharing.mine
          ? { label: 'Stop sharing', onClick: () => { sharing.stop(); toast('Stopped sharing'); } }
          : { label: 'Share where I am', onClick: () => asMe(() => setDialog('share')) }}
      >
        <section className="glass card map-card">
          <TripMap stops={route} places={places} selected={open?.key} everyone={everyone} people={trip.people} focus={focus} onTap={tapMap} picking={picking !== null} spot={spot} expected={expected?.at} onWander={() => setIsAway(true)} onOpen={(keys) => { setSpot(null); setTapped(keys); }} />
          {expected && (isAway || expected.plan) && !picking && (
            <button className="btn planned-here" onClick={() => { setFocus(focusOn(expected)); setIsAway(false); }}>
              <Icon name="map" /><span>{expected.plan ? `Planned now: ${expected.plan.title}` : `Planned today: ${expected.stop.name}`}</span>
            </button>
          )}
          {picking && <MapHint text={picking === 'me' ? 'Tap where you are' : `Tap where ${picking.item.name} is`} onCancel={() => setPicking(null)} />}
          {spot && (
            <MapHint onCancel={() => setSpot(null)}>
              <button className="btn primary" onClick={() => addHere(spot)}>Add a place here</button>
            </MapHint>
          )}
          {open && !picking && <PlaceCard key={open.key} place={open} onSuggest={() => setSheet('suggest')} onDetails={() => setSheet('details')} onBack={near.length > 1 ? () => setTapped(tapped) : undefined} onClose={() => setTapped([])} />}
          {near.length > 1 && !open && !picking && <PlaceChoice places={near} onChoose={(key) => setPin({ keys: tapped, chosen: key })} onClose={() => setTapped([])} />}
        </section>
        <div className="panels">
          {here && !positionOf(here) && (
            <Card>
              <div className="section">
                <p>{here.name} isn't on the map yet.</p>
                <button className="btn" onClick={() => startPicking({ collection: 'stops', item: here })}>Put it on the map</button>
              </div>
            </Card>
          )}
          <FamilyCard everyone={everyone} now={now} onGoing={() => asMe(() => setDialog('going'))} onFind={show} />
        </div>
      </Screen>
      {open && sheet === 'suggest' && <AddToDayForm place={open.place} stop={open.stop} onClose={() => setSheet(null)} />}
      {open && sheet === 'details' && ('id' in open.place
        ? <IdeaSheet ideaId={open.place.id} onClose={() => setSheet(null)} onShow={() => setSheet(null)} onPlace={(item) => startPicking({ collection: 'ideas', item })} />
        : <PlaceDetails place={open.place} stop={open.stop} suggestLabel="Suggest it for a day" onSuggest={open.stop && (() => setSheet('suggest'))} onClose={() => setSheet(null)} />)}
      {dialog === 'share' && <ShareDialog onClose={() => setDialog(null)} onPickSpot={() => { setDialog(null); startPicking('me'); }} />}
      {dialog === 'going' && me && <OutingForm person={me} current={everyone.find(({ person }) => person.id === me.id)?.outing} onClose={() => setDialog(null)} />}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={route} />}
    </>
  );
}
