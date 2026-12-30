import type { Position } from '../data/types';

/** Straight-line distance in km. */
export function kmBetween([lat, lng]: Position, [toLat, toLng]: Position) {
  const rad = Math.PI / 180;
  const across = (toLng - lng) * rad * Math.cos(((lat + toLat) / 2) * rad);
  return 6371 * Math.hypot((toLat - lat) * rad, across);
}

/** Zanzibar's main island. */
const isOnZanzibar = ([lat, lng]: Position) => lat > -6.55 && lat < -5.65 && lng > 39.1 && lng < 39.65;

/** How far it is to go somewhere for the day, in km. The mainland looks close to Zanzibar, but there's a sea in between. */
export const kmForTheDay = (from: Position, to: Position) => (isOnZanzibar(from) === isOnZanzibar(to) ? kmBetween(from, to) : Infinity);
