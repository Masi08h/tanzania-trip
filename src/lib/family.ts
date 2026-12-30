import type { Outing, Person, Share, Trip } from '../data/types';
import { count } from './dates';

export interface Whereabouts {
  person: Person;
  share?: Share;
  outing?: Outing;
}

/** Everyone, with their location if it hasn't run out and their outing if it's for today. */
export function whereEveryoneIs({ people, shares, outings }: Trip, now: number, today: string): Whereabouts[] {
  return people.map((person) => ({
    person,
    share: shares.find((share) => share.id === person.id && share.expiresAt > now),
    outing: outings.find((outing) => outing.id === person.id && outing.date === today),
  }));
}

/** 'just now', '5 minutes ago' or '2 hours ago' */
export function ago(then: number, now: number) {
  const minutes = Math.floor((now - then) / 60_000);
  if (minutes < 1) return 'just now';
  return minutes < 60 ? `${count(minutes, 'minute')} ago` : `${count(Math.floor(minutes / 60), 'hour')} ago`;
}

export const directionsLink = ({ lat, lng }: Pick<Share, 'lat' | 'lng'>) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

/** The letter shown on someone's pin. */
export const initial = (name: string) => name.trim().charAt(0).toUpperCase();
