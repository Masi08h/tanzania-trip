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

/** Dark enough for white letters. */
const colours = ['#0b6e70', '#a8430a', '#1e4e9c', '#7a2e6e', '#2b6a3d', '#8a2434'];

/** Someone's own colour. It's the same on every phone, because it goes by everyone's ids. */
export function colourOf(people: Person[], id: string) {
  const ids = people.map((person) => person.id).sort();
  return colours[Math.max(0, ids.indexOf(id)) % colours.length];
}

/** The letter shown on someone's pin. */
export const initial = (name: string) => name.trim().charAt(0).toUpperCase();
