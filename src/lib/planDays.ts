import type { Idea, Meal, Person, Stop, Trip } from '../data/types';
import { kmBetween } from './distance';
import { hasBeen, plannedFor, rankedIdeas, withVotes, type RankedIdea } from './ideas';
import { daysAt, mealId, mealSlots, routeOf, tripDates } from './itinerary';
import { levelOf } from './gluten';

/** Close enough to do on the same day as something else. */
const NEARBY_KM = 15;

export interface PlannedActivity {
  date: string;
  idea: RankedIdea;
}

export interface Draft {
  activities: PlannedActivity[];
  meals: Omit<Meal, 'chosenBy'>[];
  /** Places people voted for that didn't fit. */
  leftOut: RankedIdea[];
}

/**
 * Fills the gaps in the plan from everyone's votes. Changes nothing itself.
 *
 * Activities: one a day, or two if they're close together. Everyone gets something they love before
 * the highest scores fill the rest. Our first day and travel days stay free.
 * Meals: only kitchens confirmed gluten-free, each used once.
 */
export function planDays(trip: Trip, today: string): Draft {
  const start = tripDates(trip)?.start;
  const end = tripDates(trip)?.end;
  const route = routeOf(trip.stops);
  const isBusy = (date: string) => trip.dayPlans.some((plan) => plan.date === date);
  const upcoming = (stop: Stop) => daysAt(trip, stop).filter((date) => date >= today && date !== start);
  const freeDays = new Map(route.map((stop) => [stop.id, upcoming(stop).filter((date) => date !== stop.arrive && date !== end && !isBusy(date))]));

  const isOpen = (idea: Idea) => !hasBeen(trip, idea, today) && !plannedFor(trip, idea.id).length;
  const wanted = (stop: Stop, kind: Idea['kind']) => rankedIdeas(trip, stop.id, kind, today).filter((idea) => idea.score > 0 && isOpen(idea));
  let waiting = route.filter((stop) => stop.arrive).flatMap((stop) => wanted(stop, 'todo'));

  const activities: PlannedActivity[] = [];
  function plan(idea: RankedIdea, date = freeDays.get(idea.stopId)!.shift()!) {
    activities.push({ date, idea });
    waiting = waiting.filter((item) => item.id !== idea.id);
  }
  const fits = (idea: RankedIdea) => freeDays.get(idea.stopId)!.length > 0;

  // Everyone gets a turn first, starting with whoever has the fewest places left that could make them happy.
  const loves = (person: Person) => (idea: RankedIdea) => idea.lovers.some(({ id }) => id === person.id);
  const alreadyPlanned = trip.dayPlans.flatMap(({ ideaId }) => trip.ideas.filter((idea) => idea.id === ideaId)).map((idea) => withVotes(trip, idea));
  const hasTurn = (person: Person) => [...alreadyPlanned, ...activities.map(({ idea }) => idea)].some(loves(person));
  for (;;) {
    const next = trip.people
      .filter((person) => !hasTurn(person))
      .map((person) => ({ options: waiting.filter((idea) => fits(idea) && loves(person)(idea)) }))
      .filter(({ options }) => options.length)
      .sort((a, b) => a.options.length - b.options.length)[0];
    if (!next) break;
    const pleases = (idea: RankedIdea) => idea.lovers.filter((person) => !hasTurn(person)).length;
    plan([...next.options].sort((a, b) => pleases(b) - pleases(a) || b.score - a.score)[0]);
  }

  // Then the highest scores, and last, anything close to what's already on a day.
  for (const idea of [...waiting].sort((a, b) => b.score - a.score)) if (fits(idea)) plan(idea);
  for (const idea of [...waiting]) {
    const near = activities.find(({ date, idea: other }) => {
      const km = kmBetween(idea, other);
      return km !== undefined && km <= NEARBY_KM && activities.filter((item) => item.date === date).length === 1;
    });
    if (near) plan(idea, near.date);
  }

  const meals = route.flatMap((stop) => {
    const kitchens = wanted(stop, 'food').filter((idea) => levelOf(idea) === 'kitchen');
    const empty = [...mealSlots].reverse().flatMap(({ slot }) => upcoming(stop).map((date) => ({ id: mealId(date, slot), date, slot })))
      .filter(({ id }) => !trip.meals.some((meal) => meal.id === id));
    return kitchens.slice(0, empty.length).map((idea, index) => ({ ...empty[index], title: idea.name, ideaId: idea.id }));
  });

  return { activities: activities.sort((a, b) => a.date.localeCompare(b.date)), meals, leftOut: waiting };
}
