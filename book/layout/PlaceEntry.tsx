import { Icon } from '../../src/components/Icon';
import { photoAt } from '../../src/data/photos';
import { mapsLink } from '../../src/lib/googleMaps';
import { detailsOf, shortAddress } from '../lib/details';
import type { Entry } from '../types';
import { askedWords, GlutenMark, TickBox } from './GlutenMark';
import { PhotoSpot } from './PhotoSpot';

/** `top` has a large photo beside its words. `short` fits in a column, and `wide` is a short one across the page. */
export type EntrySize = 'top' | 'short' | 'wide';

/** Everything about one place. */
export function PlaceEntry({ entry, size }: { entry: Entry; size: EntrySize }) {
  const { id, kind, icon, photo, closed, splurge, website, price, hours, score, glutenLevel } = detailsOf(entry);
  // Photos of food are nearly always of something similar, which the section's heading says. Elsewhere that's the exception.
  const caption = photo.isPlace === (kind === 'food') ? photo.shows : '';
  const facts = Object.entries({ Price: price, Hours: hours, Web: website && <a href={website}>{shortAddress(website)}</a> }).filter(([, fact]) => fact);
  return (
    <article className={`entry ${size}`} id={id}>
      <figure>
        <PhotoSpot link={photoAt(photo, size === 'top' ? 960 : 500)} icon={icon} />
        {size === 'top' && caption && <figcaption>{caption}</figcaption>}
      </figure>
      <header>
        <h4><a href={mapsLink({ name: entry.place })}>{entry.place}<Icon name="map" size={14} /></a></h4>
        {(entry.at || score) && <p className="sub">{[entry.at, score].filter(Boolean).join('. ')}</p>}
        {(closed || splurge) && <p className="tags">{closed && <span className="tag">{closed}</span>}{splurge && <span className="tag quiet">A splurge</span>}</p>}
      </header>
      <div className="words">
        <p>{entry.text}</p>
        {entry.careful && <p className="careful"><Icon name="warn" size={15} /><span>{entry.careful}</span></p>}
        {facts.length > 0 && <dl className="facts">{facts.map(([name, fact]) => <div key={name}><dt>{name}</dt><dd>{fact}</dd></div>)}</dl>}
        {kind === 'food'
          ? <div><GlutenMark known={glutenLevel}>{entry.gluten}</GlutenMark><TickBox>{askedWords}</TickBox></div>
          : entry.gluten && <p className="mark"><span><strong>Gluten.</strong> {entry.gluten}</span></p>}
        {size !== 'top' && caption && <p className="caption">Photo: {caption}</p>}
      </div>
    </article>
  );
}
