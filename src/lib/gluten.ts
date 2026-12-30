import type { GlutenLevel, Idea, Meal, Stop, Trip } from '../data/types';

export const glutenLabels: Record<GlutenLevel | 'none', string> = {
  kitchen: 'Kitchen confirmed: separate fryer and prep',
  food: 'Gluten-free food, kitchen not confirmed',
  none: 'Not checked for gluten',
};

export const levelOf = (place?: Pick<Idea | Stop, 'gluten'>) => place?.gluten?.level ?? 'none';

/** Shown by "Gluten-free only". Confirmed kitchens come first, and places nobody has checked are left out. */
export function glutenFree<T extends Pick<Idea, 'gluten'>>(places: T[]): T[] {
  return [...places.filter((place) => levelOf(place) === 'kitchen'), ...places.filter((place) => levelOf(place) === 'food')];
}

/** How safe a chosen meal is. Anything typed in counts as not checked. */
export function mealLevel(trip: Trip, meal: Meal, stop?: Stop) {
  return levelOf(meal.atStay ? stop : trip.ideas.find((idea) => idea.id === meal.ideaId));
}
