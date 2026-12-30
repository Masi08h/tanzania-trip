import type { GlutenCheck, GlutenLevel, Idea, Trip } from '../data/types';
import { hasPlan, type Entry } from './slots';
import { researchOn } from './suggestions';

export const glutenLabels: Record<GlutenLevel | 'none', string> = {
  kitchen: 'Kitchen confirmed: separate fryer and prep',
  food: 'Gluten-free food, kitchen not confirmed',
  unsafe: 'Not safe: shared fryer or prep',
  none: 'Not checked for gluten',
};

export type Checked = Partial<Pick<Idea, 'name' | 'from' | 'gluten'>>;

/** The gluten check that counts: one of us asking comes first, then the newest research, even for a place saved before that changed. */
export function checkOf({ name, from, gluten }: Checked = {}): GlutenCheck | undefined {
  const research = !gluten?.by && name ? researchOn({ name, from }) : undefined;
  return research ? research.gluten : gluten;
}
export const levelOf = (place?: Checked) => checkOf(place)?.level ?? 'none';

/**
 * What "Gluten-free only" shows. Only confirmed kitchens count. Places with gluten-free food but an
 * unknown kitchen are kept apart, and places that are unsafe or unchecked are left out.
 */
export function glutenFree<T extends Checked>(places: T[]) {
  const at = (level: GlutenLevel) => places.filter((place) => levelOf(place) === level);
  return { confirmed: at('kitchen'), askFirst: at('food') };
}

/** A place's own check, or the one for where we're staying if that's where we'd eat. */
export const checkedPlace = ({ stops }: Trip, idea: Idea) => (idea.atStay ? stops.find((stop) => stop.id === idea.stopId) : idea);

/** How safe the food in a slot is, or undefined if there's nothing to warn about. Anything typed in counts as not checked. */
export function warningFor(trip: Trip, entry: Entry): GlutenLevel | 'none' | undefined {
  const { idea, kind } = entry;
  if (!hasPlan(entry) || (kind === 'activity' && idea?.kind !== 'food')) return undefined;
  const level = levelOf(idea && checkedPlace(trip, idea));
  return level === 'kitchen' ? undefined : level;
}
