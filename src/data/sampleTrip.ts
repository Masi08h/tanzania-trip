import type { Trip } from './types';

/** Made-up trip shown on first open, so every page has something on it. */
export const sampleTrip: Trip = {
  stops: [
    { id: 's1', name: 'Arusha', arrive: '2027-05-28', leave: '2027-05-30', note: 'Arrive and rest.' },
    { id: 's2', name: 'Serengeti', arrive: '2027-05-30', leave: '2027-06-03', note: 'Game drives.' },
    { id: 's3', name: 'Zanzibar', arrive: '2027-06-03', leave: '2027-06-09', note: 'Beach and Stone Town.' },
  ],
  ideas: [],
  bookings: [
    { id: 'b1', kind: 'flight', title: '', place: '', from: 'Kilimanjaro', to: 'Zanzibar', date: '2027-06-03', endDate: '', time: '10:15', confirmation: 'Sample' },
    { id: 'b2', kind: 'stay', title: 'Sample beach lodge', place: 'Nungwi, Zanzibar', from: '', to: '', date: '2027-06-03', endDate: '2027-06-09', time: '', confirmation: 'Sample' },
    { id: 'b3', kind: 'tour', title: 'Sunset dhow sail', place: 'Nungwi beach', from: '', to: '', date: '2027-06-04', endDate: '', time: '16:30', confirmation: 'Sample' },
  ],
  dayPlans: [
    { id: 'd1', date: '2027-05-28', time: '19:00', title: 'Dinner at the hotel' },
    { id: 'd2', date: '2027-06-04', time: '09:00', title: 'Breakfast' },
    { id: 'd3', date: '2027-06-04', time: '19:30', title: 'Family dinner' },
  ],
  packing: ['Passports', 'Sunscreen', 'Binoculars', 'Chargers'].map((name, i) => ({ id: `p${i + 1}`, name, packed: false })),
};

export const emptyTrip: Trip = { stops: [], ideas: [], bookings: [], dayPlans: [], packing: [] };

const sampleItems = new Set(Object.values(sampleTrip).flat().map((item) => JSON.stringify(item)));
/** True for a sample item that nobody has changed. */
export const isSampleItem = (item: object) => sampleItems.has(JSON.stringify(item));
export const hasSample = (trip: Trip) => Object.values(trip).flat().some(isSampleItem);
