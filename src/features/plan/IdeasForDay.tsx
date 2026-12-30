import type { Idea, Stop } from '../../data/types';
import { plannedFor, rankedIdeas, voteSummary } from '../../lib/ideas';
import { useTrip } from '../../state/TripContext';

const SHOWN = 4;

/** The destination's most loved things to do that aren't planned yet, ready to add to the day. */
export function IdeasForDay({ stop, onAdd }: { stop: Stop; onAdd: (idea: Idea) => void }) {
  const trip = useTrip();
  const ideas = rankedIdeas(trip, stop.id, 'todo').filter((idea) => !plannedFor(trip, idea.id).length).slice(0, SHOWN);

  return (
    <section>
      <h3>Top picks for {stop.name}</h3>
      {!ideas.length && <p className="sub">Nothing waiting. Suggest a place on Places.</p>}
      <ul className="rows">
        {ideas.map((idea) => (
          <li key={idea.id} className="idea">
            <div className="idea-text">
              <span className="idea-name">{idea.name}</span>
              <span className="sub">{voteSummary(idea)}</span>
            </div>
            <button className="btn" aria-label={`Add ${idea.name} to this day`} onClick={() => onAdd(idea)}>Add</button>
          </li>
        ))}
      </ul>
    </section>
  );
}
