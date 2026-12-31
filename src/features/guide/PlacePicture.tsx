import { useState } from 'react';
import { Icon } from '../../components/Icon';
import { LinkedPicture } from '../../components/LinkedPicture';
import { photoAt, type Photo } from '../../data/photos';
import type { Idea } from '../../data/types';
import type { Place } from '../../lib/guide';
import { researchOn } from '../../lib/suggestions';

/** A small picture for a card, over the place's own sign. Without a picture, or without internet, the sign fills the space. */
export function PlaceThumb({ place }: { place: Place }) {
  const { photo, icon = place.kind } = researchOn(place) ?? {};
  return (
    <span className="place-thumb">
      <Icon name={icon} size={28} />
      {photo && <LinkedPicture key={photo.link} sources={[photoAt(photo, 500)]} alt="" isLazy />}
    </span>
  );
}

interface PlacePictureProps {
  place?: Pick<Idea, 'name' | 'from'>;
  /** Shown when the place has no picture, or it won't load. */
  area?: Photo;
  /** Told when its picture won't load. */
  onGone?: () => void;
}

/** The wide picture on top of a card. One that isn't of the place itself says so. */
export function PlacePicture({ place, area, onGone }: PlacePictureProps) {
  const { photo, kind } = (place && researchOn(place)) ?? {};
  /** The link that wouldn't load. */
  const [gone, setGone] = useState('');
  if (!photo || photo.link === gone) return area ? <figure className="picture"><img src={area.large} alt="" /></figure> : null;
  return (
    <figure className="picture">
      <LinkedPicture key={photo.link} sources={[photoAt(photo, 960), photoAt(photo, 500)]} alt={photo.shows} onGone={() => { setGone(photo.link); onGone?.(); }} />
      {!photo.isPlace && <figcaption>Not this {kind === 'food' ? 'restaurant' : 'place'}</figcaption>}
    </figure>
  );
}
