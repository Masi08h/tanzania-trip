import type { GlutenLevel, Idea, Meal, Stop, Trip } from '../data/types';
import { stopOn, type DayEvent } from './itinerary';

export const glutenLabels: Record<GlutenLevel | 'none', string> = {
  kitchen: 'Kitchen confirmed: separate fryer and prep',
  food: 'Gluten-free food, kitchen not confirmed',
  unsafe: 'Not safe: shared fryer or prep',
  none: 'Not checked for gluten',
};

export const levelOf = (place?: Pick<Idea | Stop, 'gluten'>) => place?.gluten?.level ?? 'none';

/**
 * What "Gluten-free only" shows. Only confirmed kitchens count. Places with gluten-free food but an
 * unknown kitchen are kept apart, and places that are unsafe or unchecked are left out.
 */
export function glutenFree<T extends Pick<Idea, 'gluten'>>(places: T[]) {
  const at = (level: GlutenLevel) => places.filter((place) => levelOf(place) === level);
  return { confirmed: at('kitchen'), askFirst: at('food') };
}

/** How safe a chosen meal is. Anything typed in counts as not checked. */
export function mealLevel(trip: Trip, meal: Meal, stop?: Stop) {
  return levelOf(meal.atStay ? stop : trip.ideas.find((idea) => idea.id === meal.ideaId));
}

/** True for a picked meal that needs a warning, wherever it's shown. */
export const isUnconfirmed = (trip: Trip, { meal }: DayEvent, date: string) => meal !== undefined && mealLevel(trip, meal, stopOn(trip, date)) !== 'kitchen';
