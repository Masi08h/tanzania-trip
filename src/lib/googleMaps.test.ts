import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import { directionsLink, mapsLink } from './googleMaps';

const [arusha] = sampleTrip.stops;

test('directions go to the spot if we know it, or by name if not', () => {
  expect(directionsLink({ name: 'Spice cafe', lat: -3.37, lng: 36.69 }, arusha)).toContain('destination=-3.37,36.69');
  expect(directionsLink({ name: 'Spice & tea' }, arusha)).toContain('destination=Spice%20%26%20tea%2C%20Arusha%2C%20Tanzania');
  expect(directionsLink(arusha, arusha)).toContain('destination=Arusha%2C%20Tanzania');
  expect(mapsLink({ name: 'Spice cafe' }, arusha)).toContain('query=Spice%20cafe%2C%20Arusha');
});
