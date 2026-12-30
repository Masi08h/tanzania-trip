import type { ReactNode } from 'react';
import type { PartOfDay, Suggestion } from '../../data/suggestions';
import type { Idea, Stop } from '../../data/types';
import { mapsLink } from '../../lib/googleMaps';
import { GlutenLabel } from '../gluten/GlutenLabel';

/** One place to consider, with links to look into it. */
export function SuggestionRow({ suggestion, stop, best, status, children }: { suggestion: Pick<Suggestion, 'name' | 'note' | 'price' | 'link' | 'kind'> & Pick<Idea, 'gluten'>; stop?: Stop; best?: PartOfDay[]; /** Where it already is on the calendar. */ status?: string; children: ReactNode }) {
  const { name, note, price, link, kind } = suggestion;
  return (
    <li className="idea">
      <div className="suggestion-text">
        <span className="idea-name">{name}</span>
        {status && <span className="when">{status}</span>}
        <span className="sub">{[note, price].filter(Boolean).join(' ')}</span>
        {best && <span className="sub">Best in the {best.join(' or ')}.</span>}
        {kind === 'food' && <GlutenLabel place={suggestion} />}
        {suggestion.gluten?.note && <span className="sub">{suggestion.gluten.note}</span>}
        <span className="row">
          <a className="plain-link" href={mapsLink(suggestion, stop)} target="_blank" rel="noreferrer" aria-label={`Hours, photos and reviews of ${name}`}>Hours, photos and reviews</a>
          {link && <a className="plain-link" href={link} target="_blank" rel="noreferrer" aria-label={`More about ${name}`}>More info</a>}
        </span>
      </div>
      {children}
    </li>
  );
}
