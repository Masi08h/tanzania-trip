import { Icon } from '../../components/Icon';
import { directionsLink } from '../../lib/googleMaps';
import { GlutenLabel } from '../gluten/GlutenLabel';
import type { MapPlace } from './mapPlaces';

interface PlaceCardProps {
  place: MapPlace;
  onSuggest: () => void;
  onDetails: () => void;
  onClose: () => void;
}

/** What shows over the map when a place is tapped: what it is, and the things people do next. */
export function PlaceCard({ place: { place, stop, status, isRough, done }, onSuggest, onDetails, onClose }: PlaceCardProps) {
  return (
    <section className="map-place" aria-label={place.name}>
      <div className="section">
        <h2 className="name">{place.name}</h2>
        <button className="btn quiet icon" aria-label="Close" onClick={onClose}><Icon name="skip" /></button>
      </div>
      {status && <p className="when">{status}</p>}
      {(place.note || place.price) && <p className="sub">{[place.note, place.price].filter(Boolean).join(' ')}</p>}
      {place.kind === 'food' && <GlutenLabel place={place} />}
      {isRough && <p className="sub">The pin is only roughly right. Directions go to the real place.</p>}
      <div className="map-actions">
        <a className="btn primary" href={directionsLink(place, stop)} target="_blank" rel="noreferrer">Directions</a>
        {!done && <button className="btn" onClick={onSuggest}>Suggest</button>}
        <button className="btn" onClick={onDetails}>Details</button>
      </div>
    </section>
  );
}

/** Places too close together to tell apart on the map. */
export function PlaceChoice({ places, onChoose, onClose }: { places: MapPlace[]; onChoose: (key: string) => void; onClose: () => void }) {
  return (
    <section className="map-place" aria-label="Places here">
      <div className="section">
        <h2 className="name">{places.length} places here</h2>
        <button className="btn quiet icon" aria-label="Close" onClick={onClose}><Icon name="skip" /></button>
      </div>
      <ul className="menu">
        {places.map(({ key, place, icon }) => <li key={key}><button className="menu-row" onClick={() => onChoose(key)}><span className="row"><Icon name={icon} />{place.name}</span><Icon name="right" /></button></li>)}
      </ul>
    </section>
  );
}
