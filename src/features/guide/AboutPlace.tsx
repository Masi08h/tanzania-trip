import { Card } from '../../components/Card';
import type { Stop } from '../../data/types';
import { aboutPlace } from '../../lib/suggestions';

/** What a guide would tell us on arrival. Nothing for a place we haven't researched. */
export function AboutPlace({ stop }: { stop?: Stop }) {
  const place = stop && aboutPlace(stop);
  if (!place) return null;
  return (
    <Card title="Good to know">
      <p>{place.about}</p>
      {place.tips.map((tip) => <p key={tip} className="sub">{tip}</p>)}
    </Card>
  );
}
