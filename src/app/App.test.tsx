import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import type { Idea } from '../data/types';
import { createTripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

const idea: Idea = { id: 'i1', stopId: 's1', kind: 'food', name: 'Spice cafe', note: '', price: '', link: '', addedBy: '' };

function open(page = 'plan') {
  window.location.hash = `#${page}`;
  localStorage.clear();
  const store = createTripStore({ load: () => null, save: () => {} });
  render(<TripProvider store={store}><App /></TripProvider>);
  return { store, user: userEvent.setup() };
}
const button = (name: string) => screen.getByRole('button', { name });
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text);

test('opens on Plan and moves between pages', async () => {
  open('');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Plan');
  await act(async () => { window.location.hash = '#bookings'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Bookings');
  expect(screen.getByRole('link', { name: 'Bookings' }).getAttribute('aria-current')).toBe('page');
});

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
  await user.click(button('Change'));
  await type('Someone else', 'Ben');
  await user.click(button('Continue'));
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
  await user.click(button('Add plan'));
  expect(store.get().dayPlans.at(-1)).toMatchObject({ title: 'Coffee tour', date: '2027-05-28', ideaId: 'i1' });
  expect(screen.getByText('28 May')).toBeTruthy();
});

test('chooses dinner from the food ideas, then clears it', async () => {
  const { user, store } = open('today');
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Choose dinner'));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-28:dinner', title: 'Spice cafe', ideaId: 'i1' }]);
  expect(screen.getByText('Chosen by Ana')).toBeTruthy();
  await user.click(button('Change dinner'));
  await user.click(button('Clear dinner'));
  expect(button('Choose dinner')).toBeTruthy();
});

test('removes the sample but keeps what we added or changed', async () => {
  const { user, store } = open();
  store.put('ideas', idea);
  store.put('stops', { ...store.get().stops[0], leave: '2027-05-31' });
  await user.click(await screen.findByRole('button', { name: 'Remove the sample' }));
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Arusha']);
  expect(store.get().ideas).toHaveLength(1);
  expect(store.get().bookings).toEqual([]);
  expect(screen.queryByRole('button', { name: 'Remove the sample' })).toBeNull();
});

test('rejects a stop that ends before it starts', async () => {
  const { user, store } = open();
  await user.click(button('Add a stop'));
  await type('Place', 'Tarangire');
  await type('Arrive', '2027-06-05');
  await type('Leave', '2027-06-02');
  await user.click(button('Add stop'));
  expect(screen.getByRole('alert').textContent).toContain('before');
  expect(store.get().stops).toHaveLength(3);
});

test('adds a tour booking', async () => {
  const { user, store } = open('bookings');
  await user.click(button('Add a booking'));
  await user.click(button('Tour'));
  await type('Name', 'Spice farm');
  await type('Date', '2027-06-06');
  await user.click(button('Save booking'));
  expect(store.get().bookings.at(-1)).toMatchObject({ kind: 'tour', title: 'Spice farm', date: '2027-06-06' });
  expect(screen.getByText('Spice farm')).toBeTruthy();
});

test('edits and deletes a booking', async () => {
  const { user } = open('bookings');
  await user.click(button('Edit Sunset dhow sail'));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Delete' }));
  expect(screen.queryByText('Sunset dhow sail')).toBeNull();
});

test('ticks a packing item', async () => {
  const { user } = open('packing');
  await user.click(screen.getByRole('checkbox', { name: 'Passports' }));
  expect(screen.getByRole('heading', { name: '1 of 4 packed' })).toBeTruthy();
});
