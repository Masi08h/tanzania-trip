import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import { positionOf } from '../../data/places';
import outline from '../../data/outlineMap.json';
import type { Stop } from '../../data/types';
import { initial, type Whereabouts } from '../../lib/family';

const TANZANIA: L.LatLngBoundsExpression = [[-11.8, 29.3], [-0.9, 40.5]];
/** How many map-widths to draw past each edge, so dragging never uncovers an empty area. */
const DRAW_AHEAD = 2;
const CLOSE_UP = 15;
/** How close to go while there are only outlines to look at. */
const OUTLINE_CLOSE_UP = 8;

interface TripMapProps {
  /** In route order. */
  stops: Stop[];
  everyone: Whereabouts[];
  /** Set to centre on a person. A new object centres again. */
  find: { personId: string } | null;
  /** Set while the person is choosing a spot. */
  onPick?: (lat: number, lng: number) => void;
}

/** The route and everyone's pins. Without signal it falls back to plain outlines (Natural Earth, public domain). */
export function TripMap({ stops, everyone, find, onPick }: TripMapProps) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map>(null);
  const hasStreets = useRef(false);
  const routeLayer = useRef<L.LayerGroup>(null);
  const peopleLayer = useRef<L.LayerGroup>(null);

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

    // Outlines sit under the streets, so they show wherever streets haven't loaded.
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
    routeLayer.current = L.layerGroup().addTo(view);
    peopleLayer.current = L.layerGroup().addTo(view);
    map.current = view;
    return () => { view.remove(); map.current = null; };
  }, []);

  useEffect(() => {
    const layer = routeLayer.current!.clearLayers();
    const placed = stops.flatMap((stop) => { const at = positionOf(stop.name); return at ? [{ stop, at }] : []; });
    const line = placed.map(({ at }) => at);
    L.polyline(line, { className: 'route-line', interactive: false }).addTo(layer);
    placed.forEach(({ stop, at }) => L.marker(at, { icon: icon('stop-dot', '', stop.name), interactive: false, keyboard: false }).addTo(layer));
    if (line.length > 1) map.current!.fitBounds(line, { padding: [48, 48] });
    else if (line.length) map.current!.setView(line[0], 8);
  }, [stops]);

  useEffect(() => {
    const layer = peopleLayer.current!.clearLayers();
    everyone.forEach(({ person, share }) => {
      if (share) L.marker([share.lat, share.lng], { icon: icon('pin', initial(person.name), person.name), interactive: false, keyboard: false, zIndexOffset: 1000 }).addTo(layer);
    });
  }, [everyone]);

  useEffect(() => {
    const share = everyone.find(({ person }) => person.id === find?.personId)?.share;
    if (!share) return;
    showMap();
    map.current!.setView([share.lat, share.lng], hasStreets.current ? CLOSE_UP : OUTLINE_CLOSE_UP);
    // Only move when asked, not each time someone's pin updates.
  }, [find]);

  useEffect(() => {
    if (!onPick) return;
    showMap();
    const view = map.current!;
    const pick = ({ latlng }: L.LeafletMouseEvent) => onPick(latlng.lat, latlng.wrap().lng);
    view.on('click', pick);
    return () => void view.off('click', pick);
  }, [onPick]);

  // Leaflet adds its own classes to the inner element, so ours that change stay on the outer one.
  return (
    <div className={`map ${onPick ? 'picking' : ''}`} role="region" aria-label="Map of our route and family">
      <div ref={box} />
    </div>
  );
}

/** A round marker with a name under it. Names are added as text, never as HTML. */
function icon(className: string, letter: string, name: string) {
  const html = document.createElement('div');
  const dot = document.createElement('span');
  dot.className = className;
  dot.textContent = letter;
  const label = document.createElement('span');
  label.className = 'marker-name';
  label.textContent = name;
  html.append(dot, label);
  html.className = 'marker';
  return L.divIcon({ html, className: '', iconSize: [0, 0] });
}
