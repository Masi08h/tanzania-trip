import { Icon } from '../../components/Icon';
import type { Stop } from '../../data/types';
import { directionsLink, mapsLink } from '../../lib/googleMaps';
import type { Place } from '../../lib/guide';
import { webLink } from '../../lib/ideas';
import { researchOn } from '../../lib/suggestions';

/** Where to find out more about a place, and the way there. Each opens outside the app. */
export function PlaceLinks({ place, stop }: { place: Place; stop?: Stop }) {
  // Checked here, because it may have come from someone else's device.
  const page = webLink(place.link);
  const links = [
    { label: 'Hours, photos and reviews', to: mapsLink(place, stop) },
    { label: 'Directions in Google Maps', to: directionsLink(place, stop) },
    ...(page ? [{ label: place.link === researchOn(place)?.website ? 'Website' : 'More info', to: page }] : []),
  ];
  return (
    <ul className="menu">
      {links.map(({ label, to }) => <li key={label}><a className="menu-row" href={to} target="_blank" rel="noreferrer">{label}<Icon name="out" /></a></li>)}
    </ul>
  );
}
