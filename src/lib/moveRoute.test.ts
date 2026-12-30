import { expect, test } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import type { Meal, Trip } from '../data/types';
import { applyChanges } from '../state/tripStore';
import { laterStops, moveRoute } from './moveRoute';

const meal = (date: string, title: string): Meal => ({ id: `${date}:dinner`, date, slot: 'dinner', title, ideaId: '', chosenBy: '' });
const trip: Trip = {
  ...sampleTrip,
  dayPlans: [{ id: 'drive', date: '2027-05-31', time: '06:00', title: 'Game drive' }, { id: 'swim', date: '2027-06-05', time: '', title: 'Swim' }],
  meals: [meal('2027-06-04', 'Lukmaan'), meal('2027-06-05', 'Forodhani')],
};
const [arusha, serengeti, zanzibar] = trip.stops;
const after = (before: Parameters<typeof moveRoute>[1], next: Parameters<typeof moveRoute>[2], moveLater: boolean) =>
  applyChanges(trip, moveRoute(trip, before, next, moveLater).changes);
const dates = (result: Trip) => ({
  stops: result.stops.map(({ arrive, leave }) => `${arrive.slice(5)} ${leave.slice(5)}`),
  plans: result.dayPlans.map(({ date }) => date.slice(5)),
  meals: result.meals.map(({ id, title }) => `${id.slice(5)} ${title}`).sort(),
});

test('a longer stay pushes later stops along, with everything planned there', () => {
  const result = after(arusha, { ...arusha, leave: '2027-05-31' }, true);
  expect(dates(result)).toEqual({
    stops: ['05-28 05-31', '05-31 06-04', '06-04 06-10'],
    plans: ['06-01', '06-06'],
    meals: ['06-05:dinner Lukmaan', '06-06:dinner Forodhani'],
  });
});

test('without moving later stops, only this one changes', () => {
  expect(dates(after(arusha, { ...arusha, leave: '2027-05-29' }, false))).toEqual({ ...dates(trip), stops: ['05-28 05-29', '05-30 06-03', '06-03 06-09'] });
});

test('moving a whole stay takes its plans, but changing one end leaves them', () => {
  expect(dates(after(zanzibar, { ...zanzibar, arrive: '2027-06-05', leave: '2027-06-11' }, false)).meals).toEqual(['06-06:dinner Lukmaan', '06-07:dinner Forodhani']);
  expect(dates(after(zanzibar, { ...zanzibar, arrive: '2027-06-02' }, false)).meals).toEqual(dates(trip).meals);
});

test('a new stop in the middle makes room for itself', () => {
  const tarangire = { id: 'new', name: 'Tarangire', arrive: '2027-05-30', leave: '2027-06-01', note: '' };
  expect(laterStops(trip, undefined, tarangire)).toMatchObject({ days: 2, needed: true });
  expect(dates(after(undefined, tarangire, true)).stops).toEqual(['05-28 05-30', '06-01 06-05', '06-05 06-11', '05-30 06-01']);
  expect(laterStops(trip, undefined, { ...tarangire, arrive: '2027-06-09', leave: '2027-06-11' }).stops).toEqual([]);
});

test('a meal that lands on one already chosen is kept as a plan', () => {
  const busy = { ...trip, meals: [...trip.meals, meal('2027-06-02', 'Camp')] };
  const { changes } = moveRoute(busy, zanzibar, { ...zanzibar, arrive: '2027-06-01', leave: '2027-06-07' }, false);
  const result = applyChanges(busy, changes);
  expect(result.meals.map(({ title }) => title).sort()).toEqual(['Camp', 'Forodhani']);
  expect(result.dayPlans.at(-1)).toMatchObject({ title: 'Lukmaan', date: '2027-06-02', time: '19:00' });
});

test('stops without dates move nothing', () => {
  expect(laterStops(trip, serengeti, { ...serengeti, arrive: '', leave: '' }).stops).toEqual([]);
});

test("someone who isn't coming to a meal still isn't after it moves", () => {
  const away = { ...trip, absences: [{ id: '2027-06-04:dinner:a', eventId: '2027-06-04:dinner', personId: 'a' }] };
  const { changes } = moveRoute(away, arusha, { ...arusha, leave: '2027-05-31' }, true);
  expect(applyChanges(away, changes).absences).toContainEqual({ id: '2027-06-05:dinner:a', eventId: '2027-06-05:dinner', personId: 'a' });
});
