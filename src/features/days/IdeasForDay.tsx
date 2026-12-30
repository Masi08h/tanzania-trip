import type { Idea, Stop } from '../../data/types';
import { count } from '../../lib/dates';
import { plannedFor, rankedIdeas } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

const SHOWN = 4;

/** The stop's most-voted things to do that aren't planned yet, ready to add to the day. */
export function IdeasForDay({ stop, onAdd }: { stop: Stop; onAdd: (idea: Idea) => void }) {
  const trip = useTrip();
  const ideas = rankedIdeas(trip, stop.id, 'todo').filter((idea) => !plannedFor(trip, idea.id).length).slice(0, SHOWN);

  return (
    <section>
      <h3>Top ideas for {stop.name}</h3>
      {!ideas.length && <p className="sub">Nothing left to add. Suggest more on Explore.</p>}
      <ul className="rows">
        {ideas.map((idea) => (
          <li key={idea.id} className="idea">
            <div className="idea-text">
              <span className="idea-name">{idea.name}</span>
              <span className="sub">{count(idea.voters.length, 'vote')}</span>
            </div>
            <button className="btn" aria-label={`Add ${idea.name} to this day`} onClick={() => onAdd(idea)}>Add</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
