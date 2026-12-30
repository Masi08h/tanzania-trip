import type { ReactNode } from 'react';
import { More } from '../../components/More';
import { isSaved, type Place } from '../../lib/guide';
import { slugOf } from '../../lib/slug';

/** Enough to choose from without a long scroll. */
const FEW = 8;
/** Not worth hiding this many. */
const LAST_FEW = 2;

/** A list of places, best first. A long one shows the first few, and the rest when someone asks. `children` draws one row. */
export function PlaceList({ places, children }: { places: Place[]; children: (place: Place, key: string) => ReactNode }) {
  const first = places.length > FEW + LAST_FEW ? FEW : places.length;
  const rows = (some: Place[]) => <ul className="places">{some.map((place) => children(place, isSaved(place) ? place.id : slugOf(place.name)))}</ul>;
  return (
    <>
      {rows(places.slice(0, first))}
      {first < places.length && <More label={`${places.length - first} more`}>{rows(places.slice(first))}</More>}
    </>
  );
}
