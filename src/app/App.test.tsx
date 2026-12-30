import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { Idea } from '../data/types';
import { createTripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

afterEach(() => void vi.useRealTimers());

const idea: Idea = { id: 'i1', stopId: 's1', kind: 'food', name: 'Spice cafe', note: '', price: '', link: '', addedBy: '' };

function open(page = 'explore') {
  window.location.hash = `#${page}`;
  localStorage.clear();
  const store = createTripStore({ storage: { load: () => null, save: () => {} } });
  render(<TripProvider store={store}><App /></TripProvider>);
  return { store, user: userEvent.setup() };
}
const button = (name: string) => screen.getByRole('button', { name });
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text);

test('opens on Explore and moves between pages', async () => {
  open('');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Explore');
  await goTo('days');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Days');
  expect(screen.getByRole('link', { name: 'Days' }).getAttribute('aria-current')).toBe('page');
});

async function goTo(page: string) {
  await act(async () => { window.location.hash = `#${page}`; window.dispatchEvent(new HashChangeEvent('hashchange')); });
}

async function sayWho(user: ReturnType<typeof userEvent.setup>, name: string) {
  await type('Your name', name);
  await user.click(button('Continue'));
}

test('asks for a name once, adds an idea, then undoes it', async () => {
  const { user, store } = open();
  await user.click(button('Add an idea'));
  await sayWho(user, 'Ana');
  await user.click(button('Add idea'));
  expect(screen.getByRole('alert').textContent).toBe('Type a name first.');
  await type('Name', 'Coffee tour');
  await user.click(button('Things to do'));
  await user.click(button('Add idea'));
  expect(store.get().ideas[0]).toMatchObject({ name: 'Coffee tour', kind: 'todo', stopId: 's1', addedBy: store.get().people[0].id });
  await user.click(button('Undo'));
  expect(store.get().ideas).toEqual([]);
});

test('votes once per person, and taking a vote back works', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Vote for Spice cafe, 0 votes'));
  await sayWho(user, 'Ana');
  expect(button('Vote for Spice cafe, 1 vote').getAttribute('aria-pressed')).toBe('true');
  await goTo('family');
  await user.click(button('Change'));
  await type('Someone else', 'Ben');
  await user.click(button('Continue'));
  await goTo('explore');
  await user.click(button('Vote for Spice cafe, 1 vote'));
  expect(screen.getByText('Ana, Ben')).toBeTruthy();
  await user.click(button('Vote for Spice cafe, 2 votes'));
  expect(button('Vote for Spice cafe, 1 vote').getAttribute('aria-pressed')).toBe('false');
});

test('adds a thing to do to a day', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(screen.getByRole('button', { name: /^Coffee tour/ }));
  await user.click(button('Add to a day'));
  await user.click(button('Add to this day'));
  expect(store.get().dayPlans.at(-1)).toMatchObject({ title: 'Coffee tour', date: '2027-05-28', ideaId: 'i1' });
  expect(screen.getByText('28 May')).toBeTruthy();
});

test('chooses dinner from the food ideas, then clears it', async () => {
  const { user, store } = open('days');
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Choose dinner for Fri 28 May'));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-28:dinner', title: 'Spice cafe', ideaId: 'i1' }]);
  expect(screen.getByText('Chosen by Ana')).toBeTruthy();
  await user.click(button('Change dinner for Fri 28 May'));
  await user.click(button('Clear dinner'));
  expect(button('Choose dinner for Fri 28 May')).toBeTruthy();
});

test('removes the sample but keeps what we added or changed', async () => {
  const { user, store } = open('days');
  store.put('ideas', idea);
  store.put('stops', { ...store.get().stops[0], leave: '2027-05-31' });
  await user.click(await screen.findByRole('button', { name: 'Remove the sample' }));
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Arusha']);
  expect(store.get().ideas).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Remove the sample' })).toBeNull();
});

test('rejects a stop that ends before it starts', async () => {
  const { user, store } = open('days');
  await user.click(button('Add a stop'));
  await type('Place', 'Tarangire');
  await type('Arrive', '2027-06-05');
  await type('Leave', '2027-06-02');
  await user.click(button('Add stop'));
  expect(screen.getByRole('alert').textContent).toContain('before');
  expect(store.get().stops).toHaveLength(3);
});

test('adds a researched suggestion, and stops offering it', async () => {
  const { user, store } = open();
  await user.click(button('Add an idea'));
  await sayWho(user, 'Ana');
  await user.click(button('Things to do'));
  await user.click(button('Add Shanga workshop'));
  expect(store.get().ideas).toMatchObject([{ name: 'Shanga workshop', kind: 'todo', stopId: 's1' }]);
  await user.click(button('Add an idea'));
  await user.click(button('Things to do'));
  expect(screen.queryByRole('button', { name: 'Add Shanga workshop' })).toBeNull();
  expect(button('Add Arusha National Park')).toBeTruthy();
});

test('chooses a suggestion for lunch, and Undo removes the idea too', async () => {
  const { user, store } = open('days');
  await user.click(button('Choose lunch for Fri 28 May'));
  await user.click(button("Choose George's Tavern"));
  await sayWho(user, 'Ana');
  expect(store.get().meals[0]).toMatchObject({ title: "George's Tavern", ideaId: store.get().ideas[0].id });
  await user.click(button('Undo'));
  expect([store.get().meals, store.get().ideas]).toEqual([[], []]);
});

function phoneLocation(answer: (ok: PositionCallback, fail: PositionErrorCallback) => void) {
  const geolocation = { getCurrentPosition: answer, watchPosition: () => 1, clearWatch: () => {} };
  Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
}

test('shares the phone\'s location, then stops', async () => {
  phoneLocation((ok) => ok({ coords: { latitude: -6.16, longitude: 39.19 } } as GeolocationPosition));
  const { user, store } = open('family');
  await user.click(button('Share where I am'));
  await sayWho(user, 'Ana');
  await user.click(button('Use my location'));
  expect(store.get().shares).toMatchObject([{ id: store.get().people[0].id, lat: -6.16, lng: 39.19, live: true }]);
  expect(screen.getByText('Location just now')).toBeTruthy();
  await user.click(button('Stop sharing'));
  expect(store.get().shares).toEqual([]);
});

test('explains when location is blocked', async () => {
  phoneLocation((_, fail) => fail({ code: 1, PERMISSION_DENIED: 1 } as GeolocationPositionError));
  const { user, store } = open('family');
  await user.click(button('Share where I am'));
  await sayWho(user, 'Ana');
  await user.click(button('Use my location'));
  expect(screen.getByRole('alert').textContent).toContain("isn't allowed");
  expect(store.get().shares).toEqual([]);
});

test('says where I\'m going, using one of our ideas', async () => {
  const { user, store } = open('family');
  await act(async () => void store.put('ideas', idea));
  await user.click(button("Say where I'm going"));
  await sayWho(user, 'Ana');
  await user.click(button('Spice cafe'));
  await type('Back by (optional)', '18:00');
  await user.click(button('Tell the family'));
  expect(screen.getByText('Going to Spice cafe, back by 18:00')).toBeTruthy();
});

test('chooses a food idea for lunch from Explore', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Add to a day'));
  await userEvent.selectOptions(screen.getByLabelText('Day'), '2027-05-29');
  await user.click(button('Lunch'));
  await user.click(button('Add to this day'));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-29:lunch', ideaId: 'i1', chosenBy: store.get().people[0].id }]);
  expect(screen.getByText('Lunch, 29 May')).toBeTruthy();
});

test('opens the details of a chosen meal from Days', async () => {
  const { user, store } = open('days');
  await act(async () => {
    store.put('ideas', { ...idea, note: 'Book ahead.', lat: -3.37, lng: 36.69 });
    store.put('meals', { id: '2027-05-28:dinner', date: '2027-05-28', slot: 'dinner', title: 'Spice cafe', ideaId: 'i1', chosenBy: '' });
  });
  await user.click(button('Spice cafe'));
  expect(screen.getByText('Book ahead.')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Directions' }).getAttribute('href')).toContain('destination=-3.37,36.69');
});

test('marks a place as been there, and puts it back', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button("We've been here"));
  expect(store.get().ideas[0].done).toBe(true);
  expect(screen.getByText('Been there (1)')).toBeTruthy();
  await user.click(button('Undo'));
  expect(button('Vote for Spice cafe, 0 votes')).toBeTruthy();
});

test('a longer stop moves the ones after it, unless we say not to', async () => {
  const { user, store } = open('days');
  const arrivals = () => store.get().stops.map((stop) => stop.arrive);
  await user.click(button('Edit Arusha'));
  await userEvent.clear(screen.getByLabelText('Leave'));
  await type('Leave', '2027-06-01');
  expect(screen.getByRole('checkbox', { name: /^Move Serengeti and Zanzibar 2 days later/ })).toBeTruthy();
  await user.click(button('Save stop'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-06-01', '2027-06-05']);
  await user.click(button('Undo'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-05-30', '2027-06-03']);

  await user.click(button('Edit Arusha'));
  await userEvent.clear(screen.getByLabelText('Leave'));
  await type('Leave', '2027-06-01');
  await user.click(screen.getByRole('checkbox'));
  await user.click(button('Save stop'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-05-30', '2027-06-03']);
});

test('adds an idea at a time on the day it was opened from', async () => {
  const { user, store } = open('days');
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(screen.getAllByRole('button', { name: 'Add Coffee tour to this day' })[0]);
  await type('Time (optional)', '09:30');
  await user.click(button('Add to this day'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Coffee tour', date: '2027-05-28', time: '09:30', ideaId: 'i1' }]);
});

test('during the trip, today is at the top', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 12), toFake: ['Date'] });
  open('days');
  const top = screen.getAllByRole('heading', { level: 2 })[0];
  expect(top.textContent).toBe('Today, Fri 4 June');
  expect(within(top.closest('section')!).getByRole('button', { name: 'Choose dinner for Fri 4 June' })).toBeTruthy();
});
