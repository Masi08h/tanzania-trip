import { Card } from '../../components/Card';
import { ago, directionsLink, initial, type Whereabouts } from '../../lib/family';
import { useMe } from '../people/MeProvider';

interface FamilyCardProps {
  everyone: Whereabouts[];
  now: number;
  onGoing: () => void;
  onFind: (personId: string) => void;
}

/** Who is where, and where they're heading. */
export function FamilyCard({ everyone, now, onGoing, onFind }: FamilyCardProps) {
  const { me, switchPerson } = useMe();
  const myOuting = everyone.find(({ person }) => person.id === me?.id)?.outing;

  return (
    <Card title="Family" aside={<button className="btn" onClick={onGoing}>{myOuting ? "Change where I'm going" : "Say where I'm going"}</button>}>
      {!everyone.length && <p className="sub">Nobody has shared anything yet.</p>}
      <ul className="rows">
        {everyone.map(({ person, share, outing }) => (
          <li key={person.id} className="family-row">
            <span className={`pin ${share ? '' : 'off'}`} aria-hidden="true">{initial(person.name)}</span>
            <div className="family-text">
              <div className="idea-name">{person.name}{person.id === me?.id && ' (you)'}</div>
              {outing && <div>Going to {outing.place}{outing.backBy && `, back by ${outing.backBy}`}</div>}
              <div className="sub">{share ? `${share.live ? 'Location' : 'Spot picked'} ${ago(share.updatedAt, now)}` : 'Not sharing location'}</div>
              {share && (
                <div className="row">
                  <button className="btn" aria-label={`Show ${person.name} on the map`} onClick={() => onFind(person.id)}>Show</button>
                  {person.id !== me?.id && <a className="btn" href={directionsLink(share)} target="_blank" rel="noreferrer" aria-label={`Directions to ${person.name}`}>Directions</a>}
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
      {me && (
        <div className="row voting-as">
          <span className="sub">You are {me.name}</span>
          <button className="btn quiet" onClick={switchPerson}>Change</button>
        </div>
      )}
    </Card>
  );
}
