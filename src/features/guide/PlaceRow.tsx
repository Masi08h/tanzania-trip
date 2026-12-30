import type { ReactNode } from 'react';
import type { Stop } from '../../data/types';
import type { Place } from '../../lib/guide';
import { PlaceSummary } from './PlaceSummary';
import { PlaceThumb } from './PlacePicture';

interface PlaceRowProps {
  place: Place;
  /** Where we're staying, to say how far it is. */
  stop?: Stop;
  /** Where it already is on the calendar. */
  status?: string;
  onOpen: () => void;
  /** A button under its picture. */
  children?: ReactNode;
}

/** A place in a list: enough to choose by. Tapping it shows the rest. */
export function PlaceRow({ place, stop, status, onOpen, children }: PlaceRowProps) {
  return (
    <li>
      <button type="button" className="place" onClick={onOpen}>
        <span className="idea-name">{place.name}</span>
        {status && <span className="when">{status}</span>}
        <PlaceSummary place={place} stop={stop} />
      </button>
      <div className="place-side"><PlaceThumb place={place} />{children}</div>
    </li>
  );
}
