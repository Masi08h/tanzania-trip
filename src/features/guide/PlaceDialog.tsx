import type { ReactNode } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Place } from '../../lib/guide';
import { PlacePicture } from './PlacePicture';
import { usePicture } from './usePicture';

interface PlaceDialogProps {
  place: Place;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** The card with everything about a place: its picture on top, and who it's from at the end. */
export function PlaceDialog({ place, closeLabel, onClose, children }: PlaceDialogProps) {
  const picture = usePicture(place);
  return (
    <Dialog title={place.name} picture={picture && <PlacePicture picture={picture} />} onClose={onClose}>
      {children}
      {picture && <p className="sub">Photo: {picture.shows}. <a href={picture.page} target="_blank" rel="noreferrer">{picture.credit}</a></p>}
      <button className="btn quiet" onClick={onClose}>{closeLabel}</button>
    </Dialog>
  );
}
