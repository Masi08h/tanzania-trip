import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Slot, Trip } from '../data/types';
import { applyChanges } from '../state/tripStore';
import { laterStops, moveRoute } from './moveRoute';

const slot = (id: string, date: string, kind: Slot['kind'] = 'dinner'): Slot => ({ id, date, time: '', kind, title: id });
const trip: Trip = {
  ...sampleTrip,
  slots: [slot('Game drive', '2027-05-31', 'activity'), slot('Lukmaan', '2027-06-04'), slot('Forodhani', '2027-06-05')],
};
const [arusha, serengeti, zanzibar] = trip.stops;
const after = (before: Parameters<typeof moveRoute>[1], next: Parameters<typeof moveRoute>[2], moveLater: boolean) =>
  applyChanges(trip, moveRoute(trip, before, next, moveLater).changes);
const dates = (result: Trip) => ({
  stops: result.stops.map(({ arrive, leave }) => `${arrive.slice(5)} ${leave.slice(5)}`),
  slots: result.slots.map(({ id, date }) => `${date.slice(5)} ${id}`),
});

test('a longer stay pushes later stops along, with everything planned there', () => {
  const result = after(arusha, { ...arusha, leave: '2027-05-31' }, true);
  expect(dates(result)).toEqual({
    stops: ['05-28 05-31', '05-31 06-04', '06-04 06-10'],
    slots: ['06-01 Game drive', '06-05 Lukmaan', '06-06 Forodhani'],
  });
});

test('without moving later stops, only this one changes', () => {
  expect(dates(after(arusha, { ...arusha, leave: '2027-05-29' }, false))).toEqual({ ...dates(trip), stops: ['05-28 05-29', '05-30 06-03', '06-03 06-09'] });
});

test('moving a whole stay takes its slots, but changing one end leaves them', () => {
  expect(dates(after(zanzibar, { ...zanzibar, arrive: '2027-06-05', leave: '2027-06-11' }, false)).slots).toEqual(['05-31 Game drive', '06-06 Lukmaan', '06-07 Forodhani']);
  expect(dates(after(zanzibar, { ...zanzibar, arrive: '2027-06-02' }, false)).slots).toEqual(dates(trip).slots);
});

test('a new stop in the middle makes room for itself', () => {
  const tarangire = { id: 'new', name: 'Tarangire', arrive: '2027-05-30', leave: '2027-06-01', note: '' };
  expect(laterStops(trip, undefined, tarangire)).toMatchObject({ days: 2, needed: true });
  expect(dates(after(undefined, tarangire, true)).stops).toEqual(['05-28 05-30', '06-01 06-05', '06-05 06-11', '05-30 06-01']);
  expect(laterStops(trip, undefined, { ...tarangire, arrive: '2027-06-09', leave: '2027-06-11' }).stops).toEqual([]);
});

test('stops without dates move nothing', () => {
  expect(laterStops(trip, serengeti, { ...serengeti, arrive: '', leave: '' }).stops).toEqual([]);
});

test('a slot keeps its id when it moves, so its votes and who is going stay with it', () => {
  const { changes, movedSlots } = moveRoute(trip, arusha, { ...arusha, leave: '2027-05-31' }, true);
  expect(movedSlots).toBe(3);
  expect(applyChanges(trip, changes).slots.map(({ id }) => id)).toEqual(trip.slots.map(({ id }) => id));
});
