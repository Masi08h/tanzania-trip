import type { ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { count } from '../../lib/dates';
import { directionsLink } from '../../lib/googleMaps';
import { areaOf } from '../../lib/suggestions';
import { PlaceThumb } from '../guide/PlacePicture';
import { PlaceSummary } from '../guide/PlaceSummary';
import type { MapPlace } from './mapPlaces';

interface MapCardProps {
  title: string;
  /** What a screen reader calls it, if that isn't its title. */
  label?: string;
  onBack?: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** A card over the bottom of the map. Its title stays in sight while the rest scrolls. */
function MapCard({ title, label = title, onBack, onClose, children }: MapCardProps) {
  return (
    <section className="map-place" aria-label={label}>
      <div className="map-title">
        {onBack && <button className="btn quiet icon" aria-label="Back to the list" onClick={onBack}><Icon name="left" /></button>}
        <h2 className="name">{title}</h2>
        <button className="btn quiet icon" aria-label="Close" onClick={onClose}><Icon name="skip" /></button>
      </div>
      {children}
    </section>
  );
}

interface PlaceCardProps {
  place: MapPlace;
  onSuggest: () => void;
  onDetails: () => void;
  /** Back to the places it shares a pin with, if it was picked from those. */
  onBack?: () => void;
  onClose: () => void;
}

/** What shows over the map when a place is tapped: what it is, and the things people do next. */
export function PlaceCard({ place: { place, stop, status, isRough, done }, onSuggest, onDetails, onBack, onClose }: PlaceCardProps) {
  return (
    <MapCard title={place.name} onBack={onBack} onClose={onClose}>
      <div className="map-about">
        <div>
          {status && <span className="when">{status}</span>}
          <PlaceSummary place={place} stop={stop} />
        </div>
        <PlaceThumb place={place} />
      </div>
      {isRough && <p className="sub">The pin is only roughly right. Directions go to the real place.</p>}
      {!stop && <p className="sub">This is too far from where we're staying to add to a day.</p>}
      <div className="map-actions">
        <a className="btn primary" href={directionsLink(place, stop)} target="_blank" rel="noreferrer">Directions</a>
        {stop && !done && <button className="btn" onClick={onSuggest}>Suggest</button>}
        <button className="btn" onClick={onDetails}>Details</button>
      </div>
    </MapCard>
  );
}

/** The places that share one pin, because they're too close together or we only know their town. */
export function PlaceChoice({ places, onChoose, onClose }: { places: MapPlace[]; onChoose: (key: string) => void; onClose: () => void }) {
  const [area, ...others] = new Set(places.map(({ place }) => areaOf(place)?.name));
  const sorted = [...places].sort((a, b) => Number(a.place.kind === 'food') - Number(b.place.kind === 'food'));
  return (
    <MapCard title={area && !others.length ? `${area}: ${count(places.length, 'place')}` : `${places.length} places here`} label="Places here" onClose={onClose}>
      {places.some(({ isRough }) => isRough) && <p className="sub">We only know roughly where some of these are. Directions go to the real place.</p>}
      <ul className="menu">
        {sorted.map(({ key, place, icon }) => <li key={key}><button className="menu-row" onClick={() => onChoose(key)}><span className="row"><Icon name={icon} />{place.name}</span><Icon name="right" /></button></li>)}
      </ul>
    </MapCard>
  );
}
