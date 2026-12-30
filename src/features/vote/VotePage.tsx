import { useState } from 'react';
import { Card } from '../../components/Card';
import { Choices } from '../../components/Choices';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import type { IdeaKind } from '../../data/types';
import { count } from '../../lib/dates';
import { routeOf } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaForm } from '../ideas/IdeaForm';
import { ideaKinds } from '../ideas/ideaKinds';
import { IdeaList } from '../ideas/IdeaList';
import { IdeaSheet } from '../ideas/IdeaSheet';
import { QuickVote } from '../ideas/QuickVote';
import { useMe } from '../people/MeProvider';
import { useHere } from '../where/HereProvider';
import { useUnvoted } from './useUnvoted';

/** The places we might go, most loved first, and voting on them. */
export function VotePage() {
  const trip = useTrip();
  const { me, asMe } = useMe();
  const { stop } = useHere();
  const unvoted = useUnvoted();
  const ideas = useEditor('ideas', 'Place');
  /** A phone shows one list at a time. A computer has room for both. */
  const [kind, setKind] = useState<IdeaKind>('food');
  const [voting, setVoting] = useState(false);
  const [openId, setOpenId] = useState('');

  if (!stop) {
    return (
      <Screen title="Vote" photo={photos.stoneTown} layout="narrow">
        <Card title="No places yet">
          <p>Add the first place you'll stay. Then everyone can suggest things to do there.</p>
          <a className="btn primary" href="#trip">Plan the route</a>
        </Card>
      </Screen>
    );
  }

  const suggest = () => asMe((person) => ideas.add({ stopId: stop.id, kind, addedBy: person.id }));
  const hasVotes = unvoted.length > 0;

  return (
    <>
      <Screen
        title={stop.name}
        titleHref="#where/vote"
        page="Vote"
        photo={photos.stoneTown}
        action={hasVotes ? { label: `Vote on ${count(unvoted.length, 'place')}`, onClick: () => asMe(() => setVoting(true)) } : { label: 'Suggest a place', onClick: suggest }}
      >
        <Card>
          <div className="phone-only"><Choices label="Type of place" value={kind} options={ideaKinds} onChange={setKind} /></div>
          <div className="idea-lists">
            {ideaKinds.map(({ value }) => (
              <div key={value} className={value === kind ? '' : 'not-on-phone'}><IdeaList stop={stop} kind={value} onOpen={(idea) => setOpenId(idea.id)} /></div>
            ))}
          </div>
          {hasVotes && <div className="tools"><button className="btn" onClick={suggest}>Suggest a place</button></div>}
        </Card>
      </Screen>
      {openId && <IdeaSheet ideaId={openId} onClose={() => setOpenId('')} />}
      {voting && me && <QuickVote me={me} ideas={unvoted} onClose={() => setVoting(false)} />}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={routeOf(trip.stops)} />}
    </>
  );
}
