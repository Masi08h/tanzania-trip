import type { Trip } from './types';

export const emptyTrip: Trip = { stops: [], people: [], ideas: [], votes: [], skips: [], slots: [], options: [], times: [], timeVotes: [], ballots: [], absences: [], shares: [], outings: [] };

/** Made-up route shown on first open, until the real one is decided. */
export const sampleTrip: Trip = {
  ...emptyTrip,
  stops: [
    { id: 's1', name: 'Arusha', arrive: '2027-05-28', leave: '2027-05-30', note: 'Arrive and rest.' },
    { id: 's2', name: 'Serengeti', arrive: '2027-05-30', leave: '2027-06-03', note: 'Game drives.' },
    { id: 's3', name: 'Zanzibar', arrive: '2027-06-03', leave: '2027-06-09', note: 'Beach and Stone Town.' },
  ],
};

/** Same text for the same values, whatever order they're stored in. */
const fingerprint = (item: object) => JSON.stringify(Object.entries(item).sort(([a], [b]) => (a < b ? -1 : 1)));
const sampleItems = new Set(Object.values(sampleTrip).flat().map(fingerprint));
/** True for a sample item nobody has changed. A stop that has ideas counts as changed. */
export const isSampleItem = (trip: Trip, item: { id: string }) =>
  sampleItems.has(fingerprint(item)) && !trip.ideas.some((idea) => idea.stopId === item.id);
export const hasSample = (trip: Trip) => Object.values(trip).flat().some((item) => isSampleItem(trip, item));
