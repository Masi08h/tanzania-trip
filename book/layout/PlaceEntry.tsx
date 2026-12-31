import type { ReactNode } from 'react';
import { Icon } from '../../src/components/Icon';
import { photoAt } from '../../src/data/photos';
import { mapsLink } from '../../src/lib/googleMaps';
import { detailsOf, shortAddress } from '../lib/details';
import type { Entry } from '../types';
import { GlutenBadge } from './GlutenBadge';
import { PhotoSpot } from './PhotoSpot';

/**
 * `feature` has a photo as wide as the page. `top` has a large one on the left, and `flipped` on the right.
 * `short` fits in a column, and `wide` is a short one across the page.
 */
export type EntrySize = 'feature' | 'top' | 'flipped' | 'short' | 'wide';

const photoWidth: Record<EntrySize, 1920 | 960 | 500> = { feature: 1920, top: 960, flipped: 960, short: 500, wide: 500 };

const Sign = ({ children }: { children: ReactNode }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
);
const signs = {
  price: <Sign><path d="M3 12V4h8l10 10-7.500 7.500zM7.500 8.500v.1" /></Sign>,
  hours: <Icon name="now" size={14} />,
  score: <Sign><path d="M12 3l2.700 5.900 6.300.7-4.700 4.300 1.300 6.300L12 17l-5.600 3.200 1.300-6.300L3 9.600l6.300-.7z" fill="currentColor" /></Sign>,
};

/** Everything about one place. */
export function PlaceEntry({ entry, size }: { entry: Entry; size: EntrySize }) {
  const { id, kind, icon, photo, closed, splurge, website, price, hours, score, glutenDegree } = detailsOf(entry);
  const isLarge = size !== 'short' && size !== 'wide';
  // Photos of food are nearly always of something similar, which the section's heading says. Elsewhere that's the exception.
  const caption = photo.isPlace === (kind === 'food') ? photo.shows : '';
  const keys = Object.entries({ price, hours, score }).filter((fact): fact is [keyof typeof signs, string] => Boolean(fact[1]));
  return (
    <article className={`entry ${size}`} id={id}>
      <figure>
        <PhotoSpot link={photoAt(photo, photoWidth[size])} icon={icon} />
        {isLarge && caption && <figcaption>{caption}</figcaption>}
      </figure>
      <header>
        <div className="name-line"><h4>{entry.place}</h4>{kind === 'food' && <GlutenBadge known={glutenDegree} />}</div>
        {entry.at && <p className="sub">{entry.at}</p>}
        {isLarge && <Keys keys={keys} />}
        {(closed || splurge) && <p className="tags">{closed && <span className="tag">{closed}</span>}{splurge && <span className="tag quiet">A splurge</span>}</p>}
      </header>
      <div className="words">
        {!isLarge && <Keys keys={keys} />}
        <p>{entry.text}</p>
      </div>
      <div className="extra">
        {entry.careful && <p className="careful"><Icon name="warn" size={15} /><span>{entry.careful}</span></p>}
        {entry.gluten && <p className="gluten"><strong>Gluten.</strong> {entry.gluten}</p>}
        <p className="links">
          <a href={mapsLink({ name: entry.place })}><Icon name="map" size={14} />Map</a>
          {website && <a href={website}><Icon name="out" size={14} />{shortAddress(website)}</a>}
        </p>
        {!isLarge && caption && <p className="caption">Photo: {caption}</p>}
      </div>
    </article>
  );
}

/** What people look for first, in one line. */
const Keys = ({ keys }: { keys: [keyof typeof signs, string][] }) => keys.length > 0 && <ul className="keys">{keys.map(([name, text]) => <li key={name}>{signs[name]}<span>{text}</span></li>)}</ul>;
