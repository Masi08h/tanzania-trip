import { Icon } from '../../components/Icon';
import type { Place } from '../../lib/guide';
import { researchOn } from '../../lib/suggestions';

/** A real risk at a place, such as strong currents. */
export function PlaceCaution({ place }: { place: Place }) {
  const caution = researchOn(place)?.caution;
  return caution ? <p className="careful"><Icon name="warn" /><span>{caution}</span></p> : null;
}

/** What we found out about a place, for its details. Nothing for a place we added ourselves. */
export function PlaceFacts({ place }: { place: Place }) {
  const { why, mayJune, hours, rating, photo } = researchOn(place) ?? {};
  const facts = Object.entries({
    'Why go': why,
    'May and June': mayJune,
    Hours: hours,
    Reviews: rating && `${rating.score.toFixed(1)} from ${rating.count.toLocaleString('en')} reviews on ${rating.where}`,
  }).filter(([, text]) => text);
  return (
    <>
      {facts.length > 0 && <dl className="facts">{facts.map(([name, text]) => <div key={name}><dt>{name}</dt><dd>{text}</dd></div>)}</dl>}
      {photo && <p className="sub">Photo: {photo.shows}. {photo.credit}</p>}
    </>
  );
}
