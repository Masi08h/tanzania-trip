import type { Trip } from '../data/types';

export const absenceId = (eventId: string, personId: string) => `${eventId}:${personId}`;

/** Everyone comes to everything unless they say they're not. */
export function whoComes({ people, absences }: Trip, eventId: string) {
  const isAway = (id: string) => absences.some((absence) => absence.id === absenceId(eventId, id));
  return { coming: people.filter(({ id }) => !isAway(id)), away: people.filter(({ id }) => isAway(id)) };
}
