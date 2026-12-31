import { useState, type ReactNode } from 'react';
import { Dialog } from '../../components/Dialog';
import type { Place } from '../../lib/guide';
import { researchOn } from '../../lib/suggestions';
import { PlacePicture } from './PlacePicture';

interface PlaceDialogProps {
  place: Place;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

/** The card with everything about a place: its picture on top, and who took it at the end. */
export function PlaceDialog({ place, closeLabel, onClose, children }: PlaceDialogProps) {
  const [isGone, setIsGone] = useState(false);
  const photo = isGone ? undefined : researchOn(place)?.photo;
  return (
    <Dialog title={place.name} picture={photo && <PlacePicture place={place} onGone={() => setIsGone(true)} />} onClose={onClose}>
      {children}
      {photo && <p className="sub">Photo: {photo.shows}. <a href={photo.page} target="_blank" rel="noreferrer">{photo.credit}</a></p>}
      <button className="btn quiet" onClick={onClose}>{closeLabel}</button>
    </Dialog>
  );
}
