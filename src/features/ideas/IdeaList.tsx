import { SlidingList } from '../../components/SlidingList';
import type { Idea, IdeaKind, Stop } from '../../data/types';
import { beenTo, plannedFor, rankedIdeas } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';
import { ideaKinds } from './ideaKinds';
import { VoteButton } from './VoteButton';

interface IdeaListProps {
  stop: Stop;
  kind: IdeaKind;
  onAdd: () => void;
  onOpen: (idea: Idea) => void;
}

export function IdeaList({ stop, kind, onAdd, onOpen }: IdeaListProps) {
  const trip = useTrip();
  const { label, empty } = ideaKinds.find((item) => item.value === kind)!;
  const ideas = rankedIdeas(trip, stop.id, kind);
  const been = beenTo(trip, stop.id, kind);

  return (
    <section aria-label={`${label} in ${stop.name}`}>
      <div className="section">
        <h3>{label}</h3>
        <button className="btn quiet" aria-label={`Add to ${label} in ${stop.name}`} onClick={onAdd}>Add</button>
      </div>
      {!ideas.length && !been.length && <p className="sub">{empty}</p>}
      <SlidingList items={ideas}>
        {(idea) => {
          const planned = plannedFor(trip, idea.id);
          return (
            <div className="idea">
              <VoteButton idea={idea} />
              <button className="idea-text" onClick={() => onOpen(idea)}>
                <span className="idea-name">{idea.name}</span>
                <span className="sub">{idea.voters.map((person) => person.name).join(', ') || 'No votes yet'}</span>
              </button>
              {planned[0] && <span className="pill">{planned[0]}</span>}
            </div>
          );
        }}
      </SlidingList>
      {been.length > 0 && (
        <details className="been">
          <summary>Been there ({been.length})</summary>
          {been.map((idea) => <button key={idea.id} className="idea-text" onClick={() => onOpen(idea)}>{idea.name}</button>)}
        </details>
      )}
    </section>
  );
}
