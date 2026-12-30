import { Dialog } from '../../components/Dialog';
import { clock, localNow, onDay } from '../../lib/dates';
import { checkedPlace, checkOf } from '../../lib/gluten';
import { choiceOf, choose, voteSummary } from '../../lib/ideas';
import { keepAnswers, needsMe, optionsOf, pickTime, timesOf, turnout, type Entry } from '../../lib/slots';
import { useTrip, useTripStore } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { Answers } from '../ideas/Answers';
import { Faces } from '../people/Faces';
import { useMe } from '../people/MeProvider';
import { NextVote } from './NextVote';

interface SlotSheetProps {
  entry: Entry;
  onOpenEntry: (entry: Entry) => void;
  onOpenIdea: (ideaId: string) => void;
  onChange: () => void;
  /** Puts something else up against what's there. */
  onRival: () => void;
  onClose: () => void;
}

/** A slot the family is still deciding: first its time, if anyone questioned it, then what fills it. */
export function SlotSheet({ entry, onOpenEntry, onOpenIdea, onChange, onRival, onClose }: SlotSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const { me, asMe } = useMe();

  const { slot, label, phase } = entry;
  const times = timesOf(trip, slot.id);
  const options = optionsOf(trip, slot.id);
  const { answered, of } = turnout(trip, slot);
  const isMyTurn = needsMe(trip, entry, me?.id);
  const hasAnsweredAll = options.length > 0 && options.every((idea) => choiceOf(trip, idea.id, me?.id));

  return (
    <Dialog title={`${label}, ${onDay(slot.date, localNow().date)}`} onClose={onClose}>
      {phase === 'time' ? (
        <>
          <p>First, when? Pick the time that suits you.</p>
          <div className="form" role="group" aria-label="Time">
            {times.map(({ time, voters }) => {
              const isMine = voters.some(({ id }) => id === me?.id);
              return (
                <button key={time} className={`btn wide ${isMine ? 'on' : ''}`} aria-pressed={isMine} onClick={() => asMe((person) => store.change(pickTime(slot, person.id, time)))}>
                  <span className="time">{clock(time)}</span>
                  <Faces people={voters} label={`Picked by ${voters.map(({ name }) => name).join(', ')}`} />
                </button>
              );
            })}
          </div>
          {options.length > 0 && <p className="sub">You vote on the place once the time is set.</p>}
        </>
      ) : (
        <>
          <p className="sub">{entry.time ? `At ${clock(entry.time)}` : 'Any time'}</p>
          {phase === 'voting' && answered === of && <p>Nobody wants these. Suggest something else.</p>}
          <ol className="options">
            {options.map((idea, index) => (
              <li key={idea.id}>
                <div className="section">
                  <button className="text-link idea-name" onClick={() => onOpenIdea(idea.id)}>{idea.name}</button>
                  {index === 0 && phase === 'leading' && options.length > 1 && <span className="tag quiet">Leading</span>}
                  <Faces people={[...idea.lovers, ...idea.happy]} label={voteSummary(idea)} />
                </div>
                {idea.kind === 'food' && <GlutenLabel place={checkedPlace(trip, idea)} />}
                {checkOf(idea)?.note && <p className="sub">{checkOf(idea)!.note}</p>}
                <Answers mine={choiceOf(trip, idea.id, me?.id)} about={idea.name} onAnswer={(choice) => asMe((person) => store.change(choose(idea.id, person.id, choice)))} />
              </li>
            ))}
          </ol>
          {isMyTurn && hasAnsweredAll && (
            <button className="btn primary" onClick={() => asMe((person) => store.change(keepAnswers(slot, person.id)))}>These are my answers</button>
          )}
        </>
      )}
      {of > 0 && <p className="sub" role="status">{answered} of {of} {of === 1 ? 'has' : 'have'} {phase === 'time' ? 'picked' : 'answered'}.</p>}
      <div className="tools">
        <button className="btn" onClick={onChange}>Change</button>
        {phase !== 'time' && <button className="btn" onClick={onRival}>Suggest another</button>}
      </div>
      <NextVote slotId={slot.id} onOpen={onOpenEntry} />
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
