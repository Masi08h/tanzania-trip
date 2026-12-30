import type { PageProps } from '../../app/pages';
import { Card } from '../../components/Card';
import { Icon } from '../../components/Icon';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { routeOf } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useHere } from './HereProvider';

/** Asked on first open, and whenever someone taps the place at the top. `param` is the page to go back to. */
export function WherePage({ param }: PageProps) {
  const { stop, isNew, choose, findMe, finding, problem } = useHere();
  const route = routeOf(useTrip().stops);
  const back = `#${param || 'home'}`;
  const done = () => { window.location.hash = back; };

  return (
    <Screen title="Where are you?" photo={photos.sunrise} back={isNew ? undefined : back} layout="narrow">
      <Card>
        <button className="btn primary" disabled={finding} onClick={() => findMe(done)}>{finding ? 'Finding you…' : 'Use my location'}</button>
        <p className="sub centred">Stays on this phone. Your family won't see it.</p>
        {problem && <p role="alert" className="error">{problem}</p>}
        <ul className="menu">
          {route.map((item) => {
            const isShown = !isNew && item.id === stop?.id;
            return (
              <li key={item.id}>
                <button className="menu-row name" aria-pressed={isShown} onClick={() => { choose(item.id); done(); }}>{item.name}{isShown && <Icon name="ok" />}</button>
              </li>
            );
          })}
          <li><a className="menu-row" href="#trip">See the whole trip<Icon name="right" /></a></li>
        </ul>
      </Card>
    </Screen>
  );
}
