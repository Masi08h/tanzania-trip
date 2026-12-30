import { Dialog } from '../../components/Dialog';
import { Icon } from '../../components/Icon';
import type { Stop } from '../../data/types';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import { bestTimes, type Place } from '../../lib/guide';
import { webLink } from '../../lib/ideas';
import { GlutenLabel } from '../gluten/GlutenLabel';

interface PlaceDetailsProps {
  place: Place;
  stop?: Stop;
  suggestLabel: string;
  onSuggest: () => void;
  onClose: () => void;
}

/** Everything we know about a place before anyone has suggested it. */
export function PlaceDetails({ place, stop, suggestLabel, onSuggest, onClose }: PlaceDetailsProps) {
  const best = bestTimes(place);
  const link = webLink(place.link);
  return (
    <Dialog title={place.name} onClose={onClose}>
      {place.note && <p>{place.note}</p>}
      {(place.price || best) && <p className="sub">{[place.price, best && `Best in the ${best.join(' or ')}.`].filter(Boolean).join(' ')}</p>}
      {place.kind === 'food' && (
        <div>
          <GlutenLabel place={place} />
          {place.gluten?.note && <p>{place.gluten.note}</p>}
        </div>
      )}
      <button className="btn primary" onClick={onSuggest}>{suggestLabel}</button>
      <ul className="menu">
        <li><a className="menu-row" href={mapsLink(place, stop)} target="_blank" rel="noreferrer">Hours, photos and reviews<Icon name="out" /></a></li>
        <li><a className="menu-row" href={directionsLink(place, stop)} target="_blank" rel="noreferrer">Directions in Google Maps<Icon name="out" /></a></li>
        {link && <li><a className="menu-row" href={link} target="_blank" rel="noreferrer">More info<Icon name="out" /></a></li>}
      </ul>
      <button className="btn quiet" onClick={onClose}>Back</button>
    </Dialog>
  );
}
