import { More } from '../../components/More';
import { SlidingList } from '../../components/SlidingList';
import type { Idea, IdeaKind, Stop } from '../../data/types';
import { glutenFree } from '../../lib/gluten';
import { beenTo, plannedFor, rankedIdeas, voteSummary } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { GlutenFilter, useGlutenFilter } from '../gluten/GlutenFilter';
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
  const [onlyGlutenFree] = useGlutenFilter();
  const all = rankedIdeas(trip, stop.id, kind);
  const isFiltered = kind === 'food' && onlyGlutenFree;
  const ideas = isFiltered ? glutenFree(all) : all;
  const been = beenTo(trip, stop.id, kind);

  return (
    <section aria-label={`${label} in ${stop.name}`}>
      <h3>{label}</h3>
      {kind === 'food' && all.length > 0 && <GlutenFilter />}
      {isFiltered && all.length > 0 && !ideas.length && <p className="sub">None of these are known to have gluten-free food. Open a place to record what they tell you.</p>}
      {!all.length && !been.length && <p className="sub">{empty}</p>}
      <SlidingList items={ideas}>
        {(idea) => {
          const planned = plannedFor(trip, idea.id);
          return (
            <div className="idea">
              <VoteButton idea={idea} />
              <button className="idea-text" onClick={() => onOpen(idea)}>
                <span className="idea-name">{idea.name}</span>
                <span className="sub">{voteSummary(idea)}</span>
                {kind === 'food' && <GlutenLabel place={idea} />}
              </button>
              {planned[0] && <span className="pill">{planned[0]}</span>}
            </div>
          );
        }}
      </SlidingList>
      {been.length > 0 && (
        <More label={`Visited (${been.length})`}>
          {been.map((idea) => <button key={idea.id} className="idea-text" onClick={() => onOpen(idea)}>{idea.name}</button>)}
        </More>
      )}
    </section>
  );
}
