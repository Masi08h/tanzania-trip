import { useState } from 'react';
import { Card } from '../../components/Card';
import { Screen } from '../../components/Screen';
import { photos } from '../../data/photos';
import { hasSample } from '../../data/sampleTrip';
import type { Idea, IdeaKind } from '../../data/types';
import { localNow } from '../../lib/dates';
import { byDate, stopOn } from '../../lib/itinerary';
import { useTrip } from '../../state/TripContext';
import { useEditor } from '../../state/useEditor';
import { IdeaDetails } from '../ideas/IdeaDetails';
import { IdeaForm } from '../ideas/IdeaForm';
import { useMe } from '../people/MeProvider';
import { DayPlanForm } from '../today/DayPlanForm';
import { RouteStop } from './RouteStop';
import { SampleNote } from './SampleNote';
import { StopForm } from './StopForm';

export function PlanPage() {
  const trip = useTrip();
  const { me, asMe, switchPerson } = useMe();
  const stops = useEditor('stops', 'Stop');
  const ideas = useEditor('ideas', 'Idea');
  const dayPlans = useEditor('dayPlans', 'Plan');
  const route = [...trip.stops].sort((a, b) => byDate(a.arrive, b.arrive));

  // One stop is open at a time, starting with where we are now, or the first one.
  const [openId, setOpenId] = useState(() => (stopOn(trip, localNow().date) ?? route[0])?.id ?? '');
  const [detailsId, setDetailsId] = useState('');
  const details = trip.ideas.find((idea) => idea.id === detailsId);
  const stopOf = (idea: Idea) => trip.stops.find((stop) => stop.id === idea.stopId);

  const addIdea = (stopId: string, kind: IdeaKind = 'food') => asMe((person) => ideas.add({ stopId, kind, addedBy: person.id }));
  const mainStop = route.find((stop) => stop.id === openId) ?? route[0];

  return (
    <>
      <Screen
        title="Plan"
        photo={photos.sunrise}
        action={mainStop ? { label: 'Add an idea', onClick: () => addIdea(mainStop.id) } : { label: 'Add a stop', onClick: () => stops.add() }}
      >
        {hasSample(trip) && <SampleNote />}
        <Card title="Our route" aside={mainStop && <button className="btn" onClick={() => stops.add()}>Add a stop</button>}>
          {route.length ? (
            <ol className="route">
              {route.map((stop) => (
                <RouteStop
                  key={stop.id}
                  stop={stop}
                  open={stop.id === openId}
                  onToggle={() => setOpenId(stop.id === openId ? '' : stop.id)}
                  onEdit={() => stops.edit(stop)}
                  onAddIdea={(kind) => addIdea(stop.id, kind)}
                  onOpenIdea={(idea) => setDetailsId(idea.id)}
                />
              ))}
            </ol>
          ) : (
            <p className="sub">No stops yet. Add the first place you'll stay.</p>
          )}
          {me && (
            <div className="row voting-as">
              <span className="sub">Voting as {me.name}</span>
              <button className="btn quiet" onClick={switchPerson}>Change</button>
            </div>
          )}
        </Card>
      </Screen>
      {details && (
        <IdeaDetails
          idea={details}
          stop={stopOf(details)}
          onClose={() => setDetailsId('')}
          onEdit={() => { setDetailsId(''); ideas.edit(details); }}
          onAddToDay={() => { setDetailsId(''); dayPlans.add({ title: details.name, ideaId: details.id, date: stopOf(details)?.arrive ?? '' }); }}
        />
      )}
      {ideas.isOpen && <IdeaForm editor={ideas} stops={route} />}
      {dayPlans.isOpen && <DayPlanForm editor={dayPlans} day="" />}
      {stops.isOpen && <StopForm editor={stops} />}
    </>
  );
}
