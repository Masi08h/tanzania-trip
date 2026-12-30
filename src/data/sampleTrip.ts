import type { Trip } from './types';

/** Made-up trip shown on first open, so every page has something on it. */
export const sampleTrip: Trip = {
  stops: [
    { id: 's1', name: 'Arusha', arrive: '2027-05-28', leave: '2027-05-30', note: 'Arrive and rest.' },
    { id: 's2', name: 'Serengeti', arrive: '2027-05-30', leave: '2027-06-03', note: 'Game drives.' },
    { id: 's3', name: 'Zanzibar', arrive: '2027-06-03', leave: '2027-06-09', note: 'Beach and Stone Town.' },
  ],
  people: [],
  ideas: [],
  votes: [],
  meals: [],
  bookings: [
    { id: 'b1', kind: 'flight', title: '', place: '', from: 'Kilimanjaro', to: 'Zanzibar', date: '2027-06-03', endDate: '', time: '10:15', confirmation: 'Sample' },
    { id: 'b2', kind: 'stay', title: 'Sample beach lodge', place: 'Nungwi, Zanzibar', from: '', to: '', date: '2027-06-03', endDate: '2027-06-09', time: '', confirmation: 'Sample' },
    { id: 'b3', kind: 'tour', title: 'Sunset dhow sail', place: 'Nungwi beach', from: '', to: '', date: '2027-06-04', endDate: '', time: '16:30', confirmation: 'Sample' },
  ],
  dayPlans: [
    { id: 'd1', date: '2027-05-28', time: '15:00', title: 'Walk around town' },
    { id: 'd2', date: '2027-06-04', time: '09:00', title: 'Morning swim' },
  ],
  packing: ['Passports', 'Sunscreen', 'Binoculars', 'Chargers'].map((name, i) => ({ id: `p${i + 1}`, name, packed: false })),
};

export const emptyTrip: Trip = { stops: [], people: [], ideas: [], votes: [], meals: [], bookings: [], dayPlans: [], packing: [] };

const sampleItems = new Set(Object.values(sampleTrip).flat().map((item) => JSON.stringify(item)));
/** True for a sample item nobody has changed. A stop that has ideas counts as changed. */
export const isSampleItem = (trip: Trip, item: { id: string }) =>
  sampleItems.has(JSON.stringify(item)) && !trip.ideas.some((idea) => idea.stopId === item.id);
export const hasSample = (trip: Trip) => Object.values(trip).flat().some((item) => isSampleItem(trip, item));
