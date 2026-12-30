import { Icon } from '../../components/Icon';
import { count } from '../../lib/dates';
import { choiceOf, choose, type RankedIdea } from '../../lib/ideas';
import { useTrip, useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

/** Tap to love it, tap again to take that back. The other answers are in the idea's details. */
export function VoteButton({ idea }: { idea: RankedIdea }) {
  const store = useTripStore();
  const { me, asMe } = useMe();
  const mine = choiceOf(useTrip(), idea.id, me?.id);
  const voted = mine === 'love' || mine === 'ok';
  const votes = idea.lovers.length + idea.happy.length;

  const toggle = () => asMe(({ id }) => {
    const now = choiceOf(store.get(), idea.id, id);
    store.change(choose(idea.id, id, now === 'love' || now === 'ok' ? undefined : 'love'));
  });

  return (
    <button className={`btn vote ${voted ? 'on' : ''}`} aria-pressed={voted} aria-label={`Love ${idea.name}, ${count(votes, 'vote')}`} onClick={toggle}>
      <Icon name={mine === 'ok' ? 'ok' : 'love'} />{votes}
    </button>
  );
}
