import type { ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import type { Place } from '../../lib/guide';
import { GlutenLabel } from '../gluten/GlutenLabel';

interface PlaceRowProps {
  place: Place;
  /** Where it already is on the calendar. */
  status?: string;
  onOpen: () => void;
  /** A button beside it. Without one, an arrow shows there's more. */
  children?: ReactNode;
}

/** A place in a list: enough to choose by. Tapping it shows the rest. */
export function PlaceRow({ place, status, onOpen, children }: PlaceRowProps) {
  const { name, note, price, kind } = place;
  return (
    <li>
      <button className="place" onClick={onOpen}>
        <span className="place-text">
          <span className="idea-name">{name}</span>
          {status && <span className="when">{status}</span>}
          {(note || price) && <span className="sub">{[note, price].filter(Boolean).join(' ')}</span>}
          {kind === 'food' && <GlutenLabel place={place} />}
        </span>
        {!children && <Icon name="right" />}
      </button>
      {children}
    </li>
  );
}
