import { Icon } from '../../components/Icon';
import type { Stop } from '../../data/types';
import { isStay, type Place } from '../../lib/guide';
import { howFar, researchOn } from '../../lib/suggestions';
import { GlutenLabel } from '../gluten/GlutenLabel';

/** The short version of a place, for any card: what it is, what it costs, how far it is and what to watch out for. Its details have the rest. */
export function PlaceSummary({ place, stop }: { place: Place; stop?: Stop }) {
  const closed = researchOn(place)?.closed;
  // The first part of a price says the most, as in 'About US$45 half day; the area fee may be extra'.
  const facts = [place.price.split(';')[0], howFar(stop, place)].filter(Boolean).join(' · ');
  return (
    <>
      {place.note && <span className="sub note">{place.note}</span>}
      {facts && <span className="sub">{facts}</span>}
      {closed && <span className="careful"><Icon name="warn" />{closed}</span>}
      {place.kind === 'food' && !isStay(place) && <GlutenLabel place={place} />}
    </>
  );
}
