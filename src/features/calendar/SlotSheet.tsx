import { useState } from 'react';
import { Dialog } from '../../components/Dialog';
import { More } from '../../components/More';
import { localNow, onDay } from '../../lib/dates';
import { checkedPlace } from '../../lib/gluten';
import { choiceOf, choose, voteSummary } from '../../lib/ideas';
import { keepAnswers, needsMe, optionsOf, pickTime, removeSlot, suggestPlace, timesOf, turnout, type Entry } from '../../lib/slots';
import { useToast } from '../../state/ToastContext';
import { useTrip, useTripStore } from '../../state/TripContext';
import { GlutenLabel } from '../gluten/GlutenLabel';
import { Answers } from '../ideas/Answers';
import { Faces } from '../people/Faces';
import { useMe } from '../people/MeProvider';
import { NextVote } from './NextVote';
import { SuggestPlace } from './SuggestPlace';
import { TimeForm } from './TimeForm';

interface SlotSheetProps {
  entry: Entry;
  onOpenEntry: (entry: Entry) => void;
  onOpenIdea: (ideaId: string) => void;
  onEdit: () => void;
  onClose: () => void;
}

/** A slot the family is still deciding: first its time, if anyone questioned it, then what fills it. */
export function SlotSheet({ entry, onOpenEntry, onOpenIdea, onEdit, onClose }: SlotSheetProps) {
  const trip = useTrip();
  const store = useTripStore();
  const toast = useToast();
  const { me, asMe } = useMe();
  const [adding, setAdding] = useState<'place' | 'time' | null>(null);

  const { slot, label, phase } = entry;
  const times = timesOf(trip, slot.id);
  const options = optionsOf(trip, slot.id);
  const { answered, of } = turnout(trip, slot);
  const isMyTurn = needsMe(trip, entry, me?.id);
  const hasAnsweredAll = options.length > 0 && options.every((idea) => choiceOf(trip, idea.id, me?.id));

  if (adding === 'time') return <TimeForm entry={entry} onClose={() => setAdding(null)} />;
  if (adding === 'place') {
    return (
      <SuggestPlace
        entry={entry}
        onSuggest={(idea, by, isNew) => {
          const changes = suggestPlace(trip, slot, idea, by.id);
          toast(`${idea.name} suggested`, store.change(isNew ? [{ collection: 'ideas', id: idea.id, item: idea }, ...changes] : changes));
        }}
        onClose={() => setAdding(null)}
      />
    );
  }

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
                  <span className="time">{time}</span>
                  <Faces people={voters} label={`Picked by ${voters.map(({ name }) => name).join(', ')}`} />
                </button>
              );
            })}
          </div>
          {options.length > 0 && <p className="sub">You vote on the place once the time is set.</p>}
        </>
      ) : (
        <>
          <p className="sub">{slot.time ? `At ${slot.time}` : 'Any time'}</p>
          {!options.length && <p>Nobody has suggested anything yet.</p>}
          {phase === 'voting' && answered === of && <p>Nobody wants these. Try suggesting something else.</p>}
          <ol className="options">
            {options.map((idea, index) => (
              <li key={idea.id}>
                <div className="section">
                  <button className="text-link idea-name" onClick={() => onOpenIdea(idea.id)}>{idea.name}</button>
                  {index === 0 && phase === 'leading' && options.length > 1 && <span className="tag quiet">Leading</span>}
                  <Faces people={[...idea.lovers, ...idea.happy]} label={voteSummary(idea)} />
                </div>
                {idea.kind === 'food' && <GlutenLabel place={checkedPlace(trip, idea)} />}
                {idea.gluten?.note && <p className="sub">{idea.gluten.note}</p>}
                <Answers mine={choiceOf(trip, idea.id, me?.id)} about={idea.name} onAnswer={(choice) => asMe((person) => store.change(choose(idea.id, person.id, choice)))} />
              </li>
            ))}
          </ol>
          {isMyTurn && hasAnsweredAll && (
            <button className="btn primary" onClick={() => asMe((person) => store.change(keepAnswers(slot, person.id)))}>These are my answers</button>
          )}
          <button className={`btn ${options.length ? '' : 'primary'}`} onClick={() => setAdding('place')}>Suggest {options.length ? 'another' : 'a'} place</button>
        </>
      )}
      {phase !== 'empty' && of > 0 && <p className="sub" role="status">{answered} of {of} {of === 1 ? 'has' : 'have'} {phase === 'time' ? 'picked' : 'answered'}.</p>}
      <NextVote slotId={slot.id} onOpen={onOpenEntry} />
      <More label="More">
        <div className="choices roomy">
          <button className="btn" onClick={() => setAdding('time')}>Suggest another time</button>
          <button className="btn" onClick={onEdit}>Move to another day</button>
          <button className="btn" onClick={() => { toast(`${label} taken off`, store.change(removeSlot(trip, slot))); onClose(); }}>Take off the calendar</button>
        </div>
      </More>
      <button className="btn quiet" onClick={onClose}>Close</button>
    </Dialog>
  );
}
