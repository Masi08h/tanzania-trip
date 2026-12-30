import { useState } from 'react';
import { Choices } from '../../components/Choices';
import { Dialog } from '../../components/Dialog';
import type { Suggestion } from '../../data/suggestions';
import type { IdeaKind, Stop } from '../../data/types';
import { ideaFrom } from '../../lib/ideas';
import { putIdeaOnMap } from '../../lib/locate';
import { addedAs, suggestionsFor } from '../../lib/suggestions';
import { useTrip, useTripStore } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { ideaKinds } from './ideaKinds';
import { SuggestionRow } from './SuggestionRow';

interface SuggestionsProps {
  stop: Stop;
  startKind: IdeaKind;
  /** Person id. */
  addedBy: string;
  /** Goes back to adding a place by name. */
  onBack: () => void;
  onClose: () => void;
}

/** Researched places to browse. It stays open, so people can add several. */
export function Suggestions({ stop, startKind, addedBy, onBack, onClose }: SuggestionsProps) {
  const trip = useTrip();
  const store = useTripStore();
  const [kind, setKind] = useState(startKind);

  const all = suggestionsFor(stop, kind);

  function add(suggestion: Suggestion) {
    const idea = ideaFrom(suggestion, stop.id, addedBy);
    store.put('ideas', idea);
    void putIdeaOnMap(store, idea, stop);
  }

  const renderList = (shown: Suggestion[]) => (
    <ul className="rows">
      {shown.map((item) => {
        const added = addedAs(trip, stop, item);
        return (
          <SuggestionRow key={item.name} suggestion={item} stop={stop}>
            {added
              ? <button className="btn on" aria-label={`Remove ${item.name}`} onClick={() => store.remove('ideas', added.id)}>Added</button>
              : <button className="btn" aria-label={`Add ${item.name}`} onClick={() => add(item)}>Add</button>}
          </SuggestionRow>
        );
      })}
    </ul>
  );

  return (
    <Dialog title={`Suggestions for ${stop.name}`} onClose={onClose}>
      <Choices label="Type of place" value={kind} options={ideaKinds} onChange={setKind} />
      {!all.length && <p className="sub">Nothing researched for {stop.name} yet. Add your own instead.</p>}
      {kind === 'food' ? <FilteredFood places={all}>{renderList}</FilteredFood> : renderList(all)}
      <button className="btn primary" onClick={onClose}>Done</button>
      <button className="btn quiet" onClick={onBack}>Add your own instead</button>
    </Dialog>
  );
}
