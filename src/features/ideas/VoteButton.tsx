import { Icon } from '../../components/Icon';
import { count } from '../../lib/dates';
import { voteId, type RankedIdea } from '../../lib/ideas';
import { useTripStore } from '../../state/TripContext';
import { useMe } from '../people/MeProvider';

export function VoteButton({ idea }: { idea: RankedIdea }) {
  const store = useTripStore();
  const { me, asMe } = useMe();
  const voted = me !== undefined && idea.voters.some((person) => person.id === me.id);

  function toggle() {
    asMe(({ id: personId }) => {
      const id = voteId(idea.id, personId);
      if (store.get().votes.some((vote) => vote.id === id)) store.remove('votes', id);
      else store.put('votes', { id, ideaId: idea.id, personId });
    });
  }

  return (
    <button className={`btn vote ${voted ? 'on' : ''}`} aria-pressed={voted} aria-label={`Vote for ${idea.name}, ${count(idea.voters.length, 'vote')}`} onClick={toggle}>
      <Icon name="up" />{idea.voters.length}
    </button>
  );
}
