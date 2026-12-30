import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import { byDate } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaForm } from './IdeaForm';
import { RouteStop } from './RouteStop';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';

export function PlanPage() {
  const trip = useTrip();
  const ideas = useEditor('ideas', 'Idea');
  const stops = useEditor('stops', 'Stop');
  const route = [...trip.stops].sort((a, b) => byDate(a.arrive, b.arrive));

  return (
    <>
      <Screen title="Plan" photo={photos.sunrise} layout="split" action={{ label: 'Add an idea', onClick: ideas.add }}>
        {hasSample(trip) && <SampleNote />}
        <Card title="Our route" aside={<button className="btn" onClick={stops.add}>Add a stop</button>}>
          {route.length ? (
            <ol className="route">
              {route.map((stop) => <RouteStop key={stop.id} stop={stop} onEdit={() => stops.edit(stop)} />)}
            </ol>
          ) : (
            <p className="sub">No stops yet. Add the first place you'll stay.</p>
          )}
        </Card>
        <Card title="Ideas">
          {trip.ideas.length ? (
            [...trip.ideas].reverse().map((idea) => (
              <button key={idea.id} className="btn wide" onClick={() => ideas.edit(idea)}>{idea.text}</button>
            ))
          ) : (
            <p className="sub">No ideas yet. Add somewhere to go or something to do.</p>
          )}
        </Card>
      </Screen>
      {ideas.isOpen && <IdeaForm editor={ideas} />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
