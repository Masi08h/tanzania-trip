import { Icon } from '../../components/Icon';
import { LinkedPicture } from '../../components/LinkedPicture';
import { photoAt, type Photo } from '../../data/photos';
import type { Place } from '../../lib/guide';
import { researchOn } from '../../lib/suggestions';
import type { Picture } from './usePicture';

/** A small picture for a card, over the place's own sign. Without a picture, or without internet, the sign fills the space. */
export function PlaceThumb({ place }: { place: Place }) {
  const { photo, icon = place.kind } = researchOn(place) ?? {};
  return (
    <span className="place-thumb">
      <Icon name={icon} size={28} />
      {photo && <LinkedPicture key={photo.link} sources={[photoAt(photo, 500)]} alt="" canKeep isLazy />}
    </span>
  );
}

interface PlacePictureProps {
  /** From `usePicture`. */
  picture?: Picture;
  /** Shown when the place has no picture, or it won't load. */
  area?: Photo;
}

/** The wide picture on top of a card. One that isn't of the place itself says so. */
export function PlacePicture({ picture, area }: PlacePictureProps) {
  if (!picture) return area ? <figure className="picture"><img src={area.large} alt="" /></figure> : null;
  const { sources, shows, caption, canKeep, onGone } = picture;
  return (
    <figure className="picture">
      <LinkedPicture key={sources[0]} sources={sources} alt={shows} canKeep={canKeep} onGone={onGone} />
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
