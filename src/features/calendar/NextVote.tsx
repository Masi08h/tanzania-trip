import { localNow, onDay } from '../../lib/dates';
import type { Entry } from '../../lib/slots';
import { useVotesWaiting } from './useVotesWaiting';

/** Goes straight to the next vote, so someone can do them all in one go. */
export function NextVote({ slotId, onOpen }: { slotId: string; onOpen: (entry: Entry) => void }) {
  const waiting = useVotesWaiting();
  // While this one still needs an answer, that comes first.
  if (!waiting.length || waiting.some(({ id }) => id === slotId)) return null;
  const [next] = waiting;
  return <button className="btn" onClick={() => onOpen(next)}>Next vote: {next.label}, {onDay(next.date, localNow().date)}</button>;
}
