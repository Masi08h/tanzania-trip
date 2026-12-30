import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { positionOf } from '../../data/places';
import outline from '../../data/outlineMap.json';
import towns from '../../data/towns.json';
import type { Idea, Person, Stop } from '../../data/types';
import { colourOf, initial, type Whereabouts } from '../../lib/family';

const TANZANIA: L.LatLngBoundsExpression = [[-11.8, 29.3], [-0.9, 40.5]];
/** How many map-widths to draw past each edge, so dragging never uncovers an empty area. */
const DRAW_AHEAD = 2;
const CLOSE_UP = 15;
/** How close to go while there are only outlines to look at. */
const OUTLINE_CLOSE_UP = 10;
const AREA = 9.5;
/** Zoom levels where ideas appear, and then their names. */
const IDEAS_FROM = 8;
const NAMES_FROM = 12;
/** Smaller towns on the plain map appear from this zoom. Cities always show. */
const TOWNS_FROM = 7.5;
const CITY_RANK = 4;
const NO_IDEAS: Idea[] = [];
/** In degrees, about 20 km. */
const SAME_PLACE = 0.2;

export interface MapFocus {
  at: [lat: number, lng: number];
  /** 'area' shows a stop and its ideas. 'closeUp' shows a person's street. */
  how: 'area' | 'closeUp';
}

interface TripMapProps {
  /** In route order. */
  stops: Stop[];
  everyone: Whereabouts[];
  /** For each person's own colour. */
  people: Person[];
  ideas?: Idea[];
  /** Set to move the map. A new object moves it again. */
  focus: MapFocus | null;
  onTap: (lat: number, lng: number) => void;
  /** True while the next tap chooses a spot for something. */
  picking: boolean;
  /** Marks where someone just tapped. */
  spot?: [lat: number, lng: number] | null;
  onOpenIdea?: (ideaId: string) => void;
}

/** The route and everyone's pins. Without signal it falls back to a plain map kept in the app (Natural Earth, public domain). */
export function TripMap({ stops, ideas = NO_IDEAS, everyone, people, focus, onTap, picking, spot, onOpenIdea }: TripMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const hasStreets = useRef(false);
  const townLayer = useRef<L.LayerGroup>(null);
  const routeLayer = useRef<L.LayerGroup>(null);
  const peopleLayer = useRef<L.LayerGroup>(null);
  const ideaLayer = useRef<L.LayerGroup>(null);
  /** What to look at when a hidden map is first shown. */
  const whenShown = useRef<(() => void) | null>(null);
  const latestTap = useRef(onTap);
  useEffect(() => { latestTap.current = onTap; });

  /** On a phone the map may be scrolled out of sight. */
  const showMap = () => box.current?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });

  useEffect(() => {
    const outlineRenderer = L.svg({ padding: DRAW_AHEAD, pane: 'outlines' });
    const view = L.map(box.current!, {
      zoomSnap: 0, // zoom smoothly instead of in steps
      wheelDebounceTime: 16,
      wheelPxPerZoomLevel: 120,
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
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      crossOrigin: true,
      // Load streets while the map is still moving, not after letting go.
      updateWhenIdle: false,
      updateInterval: 60,
      keepBuffer: 6,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).once('tileload', () => { hasStreets.current = true; }).addTo(view);
    townLayer.current = L.layerGroup().addTo(view);
    routeLayer.current = L.layerGroup().addTo(view);
    ideaLayer.current = L.layerGroup().addTo(view);
    peopleLayer.current = L.layerGroup().addTo(view);
    // Far out, ideas would pile up on top of each other, so show them in steps.
    const showIdeas = () => {
      box.current?.classList.toggle('hide-ideas', view.getZoom() < IDEAS_FROM);
      box.current?.classList.toggle('hide-towns', view.getZoom() < TOWNS_FROM);
      box.current?.classList.toggle('hide-idea-names', view.getZoom() < NAMES_FROM);
    };
    view.on('zoomend', showIdeas);
    view.on('click', ({ latlng }) => latestTap.current(latlng.lat, latlng.wrap().lng));
    showIdeas();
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

  useEffect(() => {
    const layer = ideaLayer.current!.clearLayers();
    const onRoute = new Set(stops.map((stop) => stop.id));
    ideas.forEach((idea) => {
      if (idea.lat === undefined || idea.lng === undefined || !onRoute.has(idea.stopId)) return;
      L.marker([idea.lat, idea.lng], { icon: icon(`idea-pin ${idea.kind} ${idea.done ? 'done' : ''}`, '', idea.name), title: idea.name, interactive: !picking })
        .on('click', () => onOpenIdea?.(idea.id))
        .addTo(layer);
    });
  }, [ideas, stops, picking]);

  useEffect(() => {
    const layer = peopleLayer.current!.clearLayers();
    everyone.forEach(({ person, share }) => {
      if (share) L.marker([share.lat, share.lng], { icon: icon('pin', initial(person.name), person.name, colourOf(people, person.id)), interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(layer);
    });
  }, [everyone, people]);

  useEffect(() => {
    if (!focus) return;
    const view = map.current!;
    const zoom = focus.how === 'area' ? AREA : hasStreets.current ? CLOSE_UP : OUTLINE_CLOSE_UP;
    const { x } = view.getSize();
    // A hidden map can't fly, so it's already there when it's shown.
    if (!x) return void (whenShown.current = () => view.setView(focus.at, zoom, { animate: false }));
    if (focus.how === 'closeUp') showMap();
    view.flyTo(focus.at, zoom, { duration: 0.8 });
  }, [focus]);

  useEffect(() => { if (picking) showMap(); }, [picking]);

  useEffect(() => {
    if (!spot) return;
    const marker = L.marker(spot, { icon: icon('idea-pin new', '', ''), interactive: false, keyboard: false }).addTo(map.current!);
    return () => void marker.remove();
  }, [spot]);

  // Leaflet adds its own classes to the inner element, so ours that change stay on the outer one.
  return (
    <div className={`map ${picking ? 'picking' : ''}`} role="region" aria-label="Map of our route and family">
      <div ref={box} />
    </div>
  );
}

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

/** A round marker with a name under it. Names are added as text, never as HTML. */
function icon(className: string, letter: string, name: string, colour = '') {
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
  return L.divIcon({ html, className: '', iconSize: [0, 0] });
}
