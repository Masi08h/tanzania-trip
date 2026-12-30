import { warningFor } from '../../lib/gluten';
import type { Entry } from '../../lib/slots';
import { useTrip } from '../../state/TripContext';
import { GlutenWarning } from '../gluten/GlutenLabel';

/** Goes with anything we'd eat, wherever it's shown, until its kitchen is confirmed. */
export function FoodWarning({ entry }: { entry: Entry }) {
  const level = warningFor(useTrip(), entry);
  return level ? <GlutenWarning level={level} /> : null;
}
