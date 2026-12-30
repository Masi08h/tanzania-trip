import { More } from '../../components/More';
import { SlidingList } from '../../components/SlidingList';
import type { Idea, IdeaKind, Stop } from '../../data/types';
import { beenTo, plannedFor, rankedIdeas, voteSummary, type RankedIdea } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { FilteredFood } from '../gluten/GlutenFilter';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { ideaKinds } from './ideaKinds';
import { VoteButton } from './VoteButton';

interface IdeaListProps {
  stop: Stop;
  kind: IdeaKind;
  onOpen: (idea: Idea) => void;
}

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
          <div className="idea">
            <VoteButton idea={idea} />
            <button className="idea-text" onClick={() => onOpen(idea)}>
              <span className="idea-name">{idea.name}</span>
              <span className="sub">{voteSummary(idea)}</span>
              {kind === 'food' && <GlutenLabel place={idea} />}
              {planned[0] && <span className="pill">{planned[0]}</span>}
            </button>
          </div>
        );
      }}
    </SlidingList>
  );

  return (
    <section aria-label={`${label} in ${stop.name}`}>
      <h3>{label}</h3>
      {!ideas.length && !been.length && <p className="sub">{empty}</p>}
      {kind === 'food' ? <FilteredFood places={ideas}>{renderList}</FilteredFood> : renderList(ideas)}
      {been.length > 0 && (
        <More label={`Visited (${been.length})`}>
          {been.map((idea) => <button key={idea.id} className="idea-text" onClick={() => onOpen(idea)}>{idea.name}</button>)}
        </More>
      )}
    </section>
  );
}
