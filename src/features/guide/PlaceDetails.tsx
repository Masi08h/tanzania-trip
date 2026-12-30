import { Dialog } from '../../components/Dialog';
import type { Stop } from '../../data/types';
import { checkOf } from '../../lib/gluten';
import { bestTimes, type Place } from '../../lib/guide';
import { howFar, researchOn } from '../../lib/suggestions';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { PlaceCaution, PlaceFacts } from './PlaceFacts';
import { PlaceLinks } from './PlaceLinks';
import { PlacePicture } from './PlacePicture';

interface PlaceDetailsProps {
  place: Place;
  stop?: Stop;
  suggestLabel: string;
  /** Missing when it's too far from our stops to do on any of our days. */
  onSuggest?: () => void;
  onClose: () => void;
}

/** Everything we know about a place before anyone has suggested it. */
export function PlaceDetails({ place, stop, suggestLabel, onSuggest, onClose }: PlaceDetailsProps) {
  const best = bestTimes(place);
  const gluten = checkOf(place);
  const facts = [place.price, best && `Best in the ${best.join(' or ')}`, howFar(stop, place)].filter(Boolean).join(' · ');
  return (
    <Dialog title={place.name} picture={researchOn(place)?.photo && <PlacePicture place={place} />} onClose={onClose}>
      {place.note && <p>{place.note}</p>}
      {facts && <p className="sub">{facts}</p>}
      {place.kind === 'food' && (
        <div>
          <GlutenLabel place={place} />
          {gluten?.note && <p>{gluten.note}</p>}
        </div>
      )}
      <PlaceCaution place={place} />
      {onSuggest && <button className="btn primary" onClick={onSuggest}>{suggestLabel}</button>}
      <PlaceFacts place={place} />
      <PlaceLinks place={place} stop={stop} />
      <button className="btn quiet" onClick={onClose}>Back</button>
    </Dialog>
  );
}
