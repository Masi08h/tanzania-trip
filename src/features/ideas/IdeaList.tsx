import { More } from '../../components/More';
import { SlidingList } from '../../components/SlidingList';
import type { Idea, IdeaKind, Stop } from '../../data/types';
import { beenTo, plannedFor, rankedIdeas, voteSummary, type RankedIdea } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { Faces } from '../people/Faces';
import { ideaKinds } from './ideaKinds';

interface IdeaListProps {
  stop: Stop;
  kind: IdeaKind;
  onOpen: (idea: Idea) => void;
}

/** A destination's places of one kind, most loved first, with the initials of whoever wants to go. */
export function IdeaList({ stop, kind, onOpen }: IdeaListProps) {
  const trip = useTrip();
  const { label, empty } = ideaKinds.find((item) => item.value === kind)!;
  const ideas = rankedIdeas(trip, stop.id, kind);
  const been = beenTo(trip, stop.id, kind);

  const renderList = (shown: RankedIdea[]) => (
    <SlidingList items={shown}>
      {(idea) => {
        const planned = plannedFor(trip, idea.id);
        return (
          <button className="idea" onClick={() => onOpen(idea)}>
            <span className="idea-text">
              <span className="idea-name">{idea.name}</span>
              {kind === 'food' && <GlutenLabel place={idea} />}
              {planned[0] && <span className="sub">Planned: {planned[0]}</span>}
            </span>
            <Faces people={[...idea.lovers, ...idea.happy]} label={voteSummary(idea)} />
          </button>
        );
      }}
    </SlidingList>
  );

  return (
    <section aria-label={`${label} in ${stop.name}`}>
      <h2 className="not-on-phone">{label}</h2>
      {!ideas.length && !been.length && <p className="sub">{empty}</p>}
      {kind === 'food' ? <FilteredFood places={ideas}>{renderList}</FilteredFood> : renderList(ideas)}
      {been.length > 0 && (
        <More label={`Visited (${been.length})`}>
          {been.map((idea) => <button key={idea.id} className="menu-row" onClick={() => onOpen(idea)}>{idea.name}</button>)}
        </More>
      )}
    </section>
  );
}
