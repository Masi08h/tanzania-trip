import { Icon } from '../../components/Icon';
import { photoUrl, pictureFor } from '../../data/photos';
import type { Idea, Stop } from '../../data/types';
import type { Place } from '../../lib/guide';
import { researchOn } from '../../lib/suggestions';

/** A small picture for a card. Until a place has one, its own sign fills the space. */
export function PlaceThumb({ place }: { place: Place }) {
  const { photo, icon = place.kind } = researchOn(place) ?? {};
  return (
    <span className="place-thumb">
      {photo ? <img src={photoUrl(photo)} alt="" width={96} height={72} loading="lazy" decoding="async" /> : <Icon name={icon} size={28} />}
    </span>
  );
}

interface PlacePictureProps {
  /** Without one, or without a photo of it, it's a picture of the area. */
  place?: Pick<Idea, 'name' | 'from'>;
  stop?: Stop;
}

/** The wide picture on top of a card. One that isn't of the place itself says so. */
export function PlacePicture({ place, stop }: PlacePictureProps) {
  const { photo, kind } = (place && researchOn(place)) ?? {};
  return (
    <figure className="picture">
      <img src={photo ? photoUrl(photo) : pictureFor(stop?.name).large} alt={photo?.shows ?? ''} />
      {photo && !photo.isPlace && <figcaption>Not this {kind === 'food' ? 'restaurant' : 'place'}</figcaption>}
    </figure>
  );
}
