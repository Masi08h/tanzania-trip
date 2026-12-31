import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import { positionOf } from '../../data/places';
import outline from '../../data/outlineMap.json';
import towns from '../../data/towns.json';
import { iconPath } from '../../components/Icon';
import type { Person, Position, Stop } from '../../data/types';
import { comesApart, groupNearby } from '../../lib/clusters';
import { colourOf, initial, type Whereabouts } from '../../lib/family';
import type { MapPlace } from './mapPlaces';
import { wheelZoom } from './wheelZoom';

const TANZANIA: L.LatLngBoundsExpression = [[-11.8, 29.3], [-0.9, 40.5]];
/** How many map-widths to draw past each edge, so dragging never uncovers an empty area. */
const DRAW_AHEAD = 2;
const CLOSE_UP = 15;
/** How close to go while there are only outlines to look at. */
const OUTLINE_CLOSE_UP = 10;
const AREA = 9.5;
const FIT_CLOSEST = 14;
/** Zoom levels where places appear, and then their names. */
const IDEAS_FROM = 8;
const NAMES_FROM = 14;
/** Smaller towns on the plain map appear from this zoom. Cities always show. */
const TOWNS_FROM = 7.5;
const CITY_RANK = 4;
/** How far past the edges to draw pins, in map-widths, so there are some to drag into sight. */
const LOOK_AHEAD = 0.5;
/** Pins closer than this, in pixels, become one with a number on it. */
const PIN_REACH = 38;
/** The part of a pin you can tap, in pixels. */
const PIN_SIZE = 44;
/** Close enough to tell most pins apart. */
const APART = 17;
/** Room to leave around several pins, clear of the zoom buttons. */
const FIT_ROOM: { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } = { paddingTopLeft: [60, 40], paddingBottomRight: [84, 56] };
/** Room to leave around a pin, with the card below it. */
const CARD_ROOM: { paddingTopLeft: L.PointTuple; paddingBottomRight: L.PointTuple } = { paddingTopLeft: [64, 72], paddingBottomRight: [96, 270] };
/** In degrees, about 20 km. */
const SAME_PLACE = 0.2;

export interface MapFocus {
  at: [lat: number, lng: number];
  /** 'area' shows a stop and its places. 'closeUp' shows a person's street. */
  how: 'area' | 'closeUp';
  /** Everything an area should fit in, if there's more than the stop itself. */
  fit?: [lat: number, lng: number][];
}

interface TripMapProps {
  /** In route order. */
  stops: Stop[];
  everyone: Whereabouts[];
  /** For each person's own colour. */
  people: Person[];
  places: MapPlace[];
  /** The place whose card is open. */
  selected?: string;
  /** Set to move the map. A new object moves it again. */
  focus: MapFocus | null;
  onTap: (lat: number, lng: number) => void;
  /** True while the next tap chooses a spot for something. */
  picking: boolean;
  /** Where our plans say we are now. */
  expected?: [lat: number, lng: number];
  /** Marks where someone just tapped. */
  spot?: [lat: number, lng: number] | null;
  /** When someone moves the map themselves, away from where the app put it. */
  onWander: () => void;
  /** One place, several that are too close together to tell apart, or none to close what's open. */
  onOpen: (keys: string[]) => void;
}

/** The route and everyone's pins. Without signal it falls back to a plain map kept in the app (Natural Earth, public domain). */
export function TripMap({ stops, places, selected, everyone, people, focus, onTap, picking, spot, expected, onWander, onOpen }: TripMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const hasStreets = useRef(false);
  /** True while none of the streets in view could be loaded. */
  const [isPlain, setIsPlain] = useState(false);
  const townLayer = useRef<L.LayerGroup>(null);
  const routeLayer = useRef<L.LayerGroup>(null);
  const peopleLayer = useRef<L.LayerGroup>(null);
  const ideaLayer = useRef<L.LayerGroup>(null);
  /** True from when the app moves the map until someone moves it themselves. Only then may it step back. */
  const isOurs = useRef(true);
  /** True until the map has settled on the first thing to look at. */
  const isOpening = useRef(true);
  /** What to look at when a hidden map is first shown. */
  const whenShown = useRef<(() => void) | null>(null);
  const latestTap = useRef(onTap);
  const latestOpen = useRef(onOpen);
  const latestWander = useRef(onWander);
  useEffect(() => { latestTap.current = onTap; latestOpen.current = onOpen; latestWander.current = onWander; });

  /** On a phone the map may be scrolled out of sight. */
  const showMap = () => box.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });

  useEffect(() => {
    const outlineRenderer = L.svg({ padding: DRAW_AHEAD, pane: 'outlines' });
    const view = L.map(box.current!, {
      zoomSnap: 0, // zoom smoothly instead of in steps
      minZoom: 3,
      worldCopyJump: true,
      zoomControl: false,
      renderer: L.svg({ padding: DRAW_AHEAD }),
    }).fitBounds(TANZANIA);
    view.addControl(L.control.zoom({ position: 'topright' }));
    view.attributionControl.setPrefix(false);

    // The plain map sits under the streets, so it shows wherever streets haven't loaded.
    view.createPane('outlines').style.zIndex = '100';
    L.geoJSON(outline as GeoJSON.FeatureCollection, {
      pane: 'outlines',
      interactive: false,
      style: (shape) => ({ className: `outline ${shape?.properties.kind}`, renderer: outlineRenderer }),
    }).addTo(view);
    const streets = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      // Load streets while the map is still moving, not after letting go.
      updateWhenIdle: false,
      updateInterval: 60,
      keepBuffer: 6,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    });
    let loaded = 0;
    let failed = 0;
    streets.on('loading', () => { loaded = 0; failed = 0; });
    streets.on('tileload', () => { loaded++; hasStreets.current = true; });
    streets.on('tileerror', () => { failed++; });
    streets.on('load', () => {
      const hasNone = failed > 0 && loaded === 0;
      setIsPlain(hasNone);
      // Up close the plain map has nothing on it, so step back to where its towns and roads show.
      if (hasNone && isOurs.current && view.getZoom() > OUTLINE_CLOSE_UP) view.setZoom(OUTLINE_CLOSE_UP);
    });
    streets.addTo(view);
    const takeOver = () => { isOurs.current = false; };
    for (const kind of ['wheel', 'pointerdown', 'keydown', 'gesturestart']) box.current!.addEventListener(kind, takeOver, { passive: true });
    view.on('dragstart zoomstart', () => { if (!isOurs.current) latestWander.current(); });
    const stopWheelZoom = wheelZoom(view);
    townLayer.current = L.layerGroup().addTo(view);
    routeLayer.current = L.layerGroup().addTo(view);
    ideaLayer.current = L.layerGroup().addTo(view);
    peopleLayer.current = L.layerGroup().addTo(view);
    // Far out, names would pile up on top of each other, so show them in steps.
    const showNames = () => {
      box.current?.classList.toggle('hide-towns', view.getZoom() < TOWNS_FROM);
      box.current?.classList.toggle('hide-idea-names', view.getZoom() < NAMES_FROM);
    };
    view.on('zoomend', showNames);
    view.on('click', ({ latlng }) => latestTap.current(latlng.lat, latlng.wrap().lng));
    showNames();
    view.on('zoomend resize', () => tidyTowns(view));
    map.current = view;

    // The map can start hidden, or change size when a phone is turned.
    const sizes = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(() => {
      const wasHidden = !view.getSize().x;
      view.invalidateSize({ animate: false });
      if (!view.getSize().x || !wasHidden) return;
      whenShown.current?.();
      whenShown.current = null;
      tidyTowns(view);
    });
    sizes?.observe(box.current!);
    return () => {
      sizes?.disconnect();
      stopWheelZoom();
      // Leaflet finishes a zoom on a timer, and fails if the map is gone by then. This tells it the zoom is over.
      (view as unknown as { _animatingZoom: boolean })._animatingZoom = false;
      view.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const layer = routeLayer.current!.clearLayers();
    const placed = stops.flatMap((stop) => { const at = positionOf(stop); return at ? [{ stop, at }] : []; });
    const line = placed.map(({ at }) => at);
    L.polyline(line, { className: 'route-line', interactive: false }).addTo(layer);
    placed.forEach(({ stop, at }) => L.marker(at, { icon: icon('stop-dot', '', stop.name), interactive: false, keyboard: false }).addTo(layer));
    const showRoute = () => {
      if (line.length > 1) map.current!.fitBounds(line, { padding: [48, 48], animate: false });
      else if (line.length) map.current!.setView(line[0], 8, { animate: false });
    };
    showRoute();
    whenShown.current = showRoute;
  }, [stops]);

  // Town names on the plain map, except where a stop's own name already shows.
  useEffect(() => {
    const layer = townLayer.current!.clearLayers();
    const taken = stops.map(positionOf).filter((at) => at !== undefined);
    towns.forEach(({ name, at: [lat, lng], rank }) => {
      if (taken.some(([stopLat, stopLng]) => Math.hypot(lat - stopLat, lng - stopLng) < SAME_PLACE)) return;
      const label = document.createElement('span');
      label.className = `town ${rank <= CITY_RANK ? 'city' : ''}`;
      label.textContent = name;
      L.marker([lat, lng], { pane: 'outlines', icon: L.divIcon({ html: label, className: '', iconSize: [0, 0] }), interactive: false, keyboard: false }).addTo(layer);
    });
    tidyTowns(map.current!);
  }, [stops]);

  // Pins, grouped afresh at every zoom. The one whose card is open always stands on its own.
  // Only those in sight are drawn, and moving the map leaves the ones already there alone, so an old phone keeps up.
  useEffect(() => {
    const view = map.current!;
    const layer = ideaLayer.current!.clearLayers();
    const drawn = new Map<string, L.Marker>();
    let groups: MapPlace[][] = [];
    let groupedAt = NaN;
    const open = (group: MapPlace[]) => {
      const spots = group.map(({ at }) => at);
      const bounds = L.latLngBounds(spots);
      if (group.length > 1 && comesApart(spots) && view.getBoundsZoom(bounds) < APART && view.getZoom() < APART) {
        latestOpen.current([]);
        view.flyToBounds(bounds, { ...FIT_ROOM, maxZoom: APART, duration: 0.6 });
      } else latestOpen.current(group.map(({ key }) => key));
    };
    const group = (zoom: number) => {
      const spots = places.map((place) => ({ place, ...pick(view.project(place.at, zoom)) }));
      const alone = spots.filter(({ place }) => place.key === selected).map((spot) => [spot]);
      groups = [...alone, ...groupNearby(spots.filter(({ place }) => place.key !== selected), PIN_REACH)].map((members) => members.map(({ place }) => place));
      groupedAt = zoom;
    };
    const pinFor = (members: MapPlace[], at: Position) => {
      const [first] = members;
      const isOne = members.length === 1;
      const name = isOne ? first.place.name : `${members.length} places`;
      const marker = L.marker(at, { icon: isOne ? placeIcon(first, first.key === selected) : icon('place-pin many', String(members.length), '', '', PIN_SIZE), title: name, alt: name, interactive: !picking, zIndexOffset: first.key === selected ? 900 : isOne ? 0 : 500 });
      marker.on('click', () => open(members)).addTo(layer);
      // Leaflet makes it a button, but doesn't give it a name.
      marker.getElement()?.setAttribute('aria-label', isOne ? name : `${name}: ${members.map(({ place }) => place.name).join(', ')}`);
      return marker;
    };
    const draw = () => {
      const zoom = view.getZoom();
      // A hidden map has no edges yet, so everything counts as in sight.
      const isHidden = !view.getSize().x;
      if (zoom !== groupedAt) group(zoom);
      const sight = view.getBounds().pad(LOOK_AHEAD);
      const wanted = new Map(groups.flatMap((members) => {
        const { lat, lng } = L.latLngBounds(members.map(({ at }) => at)).getCenter();
        const isInSight = isHidden || (zoom >= IDEAS_FROM && sight.contains([lat, lng]));
        return isInSight ? [[members.map(({ key }) => key).join(), { members, at: [lat, lng] as Position }] as const] : [];
      }));
      for (const [id, marker] of drawn) if (!wanted.has(id)) { marker.remove(); drawn.delete(id); }
      const missing = [...wanted].filter(([id]) => !drawn.has(id));
      for (const [id, { members, at }] of missing) drawn.set(id, pinFor(members, at));
      if (missing.length) tidyNames(view);
    };
    draw();
    view.on('moveend', draw);
    return () => void view.off('moveend', draw);
  }, [places, selected, picking]);

  // Keeps the open place in sight, above its card.
  useEffect(() => {
    const place = places.find(({ key }) => key === selected);
    if (place && map.current!.getSize().x) map.current!.panInside(place.at, CARD_ROOM);
  }, [selected]);

  useEffect(() => {
    const layer = peopleLayer.current!.clearLayers();
    everyone.forEach(({ person, share }) => {
      if (share) L.marker([share.lat, share.lng], { icon: icon('pin', initial(person.name), person.name, colourOf(people, person.id)), interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(layer);
    });
  }, [everyone, people]);

  useEffect(() => {
    if (!focus) return;
    const view = map.current!;
    isOurs.current = true;
    const zoom = focus.how === 'area' ? AREA : hasStreets.current ? CLOSE_UP : OUTLINE_CLOSE_UP;
    const area = focus.how === 'area' && focus.fit?.length ? L.latLngBounds([focus.at, ...focus.fit]) : undefined;
    const jump = () => { if (area) view.fitBounds(area, { ...FIT_ROOM, maxZoom: FIT_CLOSEST, animate: false }); else view.setView(focus.at, zoom, { animate: false }); };
    // A hidden map can't fly, so it's already there when it's shown. The first time, it opens there.
    if (!view.getSize().x) return void (whenShown.current = jump);
    if (focus.how === 'closeUp') showMap();
    if (isOpening.current) jump();
    else if (area) view.flyToBounds(area, { ...FIT_ROOM, maxZoom: FIT_CLOSEST, duration: 0.8 });
    else view.flyTo(focus.at, zoom, { duration: 0.8 });
  }, [focus]);
  useEffect(() => { isOpening.current = false; }, []);

  useEffect(() => { if (picking) showMap(); }, [picking]);

  // A ring around where we should be, under the pins.
  const [lat, lng] = expected ?? [];
  useEffect(() => {
    if (lat === undefined || lng === undefined) return;
    const marker = L.marker([lat, lng], { icon: icon('should-be', '', ''), interactive: false, keyboard: false, zIndexOffset: -1000 }).addTo(map.current!);
    return () => void marker.remove();
  }, [lat, lng]);

  useEffect(() => {
    if (!spot) return;
    const marker = L.marker(spot, { icon: icon('idea-pin new', '', ''), interactive: false, keyboard: false }).addTo(map.current!);
    return () => void marker.remove();
  }, [spot]);

  // Leaflet adds its own classes to the inner element, so ours that change stay on the outer one.
  return (
    <div className={`map ${picking ? 'picking' : ''}`} role="region" aria-label="Map of our route and family">
      <div ref={box} />
      {isPlain && <p className="map-note" role="status">Streets couldn't load.</p>}
    </div>
  );
}

/** Hides place names that would run into another name or pin. The open place keeps its own. */
function tidyNames(view: L.Map) {
  const markers = [...view.getContainer().querySelectorAll('.marker:has(.place-pin)')].map((marker) => ({
    pin: marker.querySelector('.place-pin')!, name: marker.querySelector('.marker-name')!, isOpen: marker.querySelector('.open') !== null,
  })).sort((a, b) => Number(b.isOpen) - Number(a.isOpen));
  // Measures everything in one go. Going back and forth between changing and measuring is slow.
  markers.forEach(({ name }) => name.classList.remove('hidden-name'));
  const boxes = markers.map(({ pin, name }) => ({ pin: pin.getBoundingClientRect(), name: name.getBoundingClientRect() }));
  const shown: DOMRect[] = [];
  markers.forEach(({ name, isOpen }, index) => {
    const box = boxes[index].name;
    const isHit = shown.some((other) => overlaps(box, other)) || boxes.some(({ pin }, other) => other !== index && overlaps(box, pin));
    if (isHit && !isOpen) name.classList.add('hidden-name');
    else shown.push(box);
  });
}
const overlaps = (a: DOMRect, b: DOMRect) => a.width > 0 && b.width > 0 && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** Hides town names that would run into a destination's name or a bigger town's. */
function tidyTowns(view: L.Map) {
  const boxes = [...view.getContainer().querySelectorAll('.marker:has(.stop-dot) .marker-name')].map((name) => name.getBoundingClientRect());
  const towns = [...view.getContainer().querySelectorAll<HTMLElement>('.town')];
  towns.sort((a, b) => Number(b.classList.contains('city')) - Number(a.classList.contains('city'))).forEach((town) => {
    const box = town.getBoundingClientRect();
    const isHit = boxes.some((other) => box.left < other.right + 4 && box.right > other.left - 4 && box.top < other.bottom && box.bottom > other.top);
    town.classList.toggle('hidden-town', isHit);
    if (!isHit) boxes.push(box);
  });
}

const pick = ({ x, y }: L.Point) => ({ x, y });

/** A pin with the place's own sign. Solid once it's one of ours, outlined while it's only an idea. */
function placeIcon({ place, icon: sign, status, done }: MapPlace, isOpen: boolean) {
  const isOurs = 'id' in place;
  const made = icon(['place-pin', place.kind, isOurs ? 'ours' : '', status ? 'planned' : '', done ? 'done' : '', isOpen ? 'open' : ''].filter(Boolean).join(' '), '', place.name, '', PIN_SIZE);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', iconPath(sign));
  svg.append(path);
  (made.options.html as HTMLElement).firstElementChild!.append(svg);
  return made;
}

/** A round marker with a name under it. Names are added as text, never as HTML. */
function icon(className: string, letter: string, name: string, colour = '', size = 0) {
  const html = document.createElement('div');
  const dot = document.createElement('span');
  dot.className = className;
  dot.textContent = letter;
  if (colour) dot.style.setProperty('--colour', colour);
  const label = document.createElement('span');
  label.className = 'marker-name';
  label.textContent = name;
  html.append(dot, label);
  html.className = 'marker';
  return L.divIcon({ html, className: '', iconSize: [size, size] });
}
