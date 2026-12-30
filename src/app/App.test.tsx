import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test } from 'vitest';
import { createTripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

function open(page = 'plan') {
  window.location.hash = `#${page}`;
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

test('adds an idea, then undoes it', async () => {
  const { user } = open();
  await user.click(button('Add an idea'));
  await user.click(button('Add idea'));
  expect(screen.getByRole('alert').textContent).toBe('Type an idea first.');
  await type('Place or activity', 'Balloon ride');
  await user.click(button('Add idea'));
  expect(button('Balloon ride')).toBeTruthy();
  await user.click(button('Undo'));
  expect(screen.queryByRole('button', { name: 'Balloon ride' })).toBeNull();
});

test('removes the sample but keeps what we added or changed', async () => {
  const { user, store } = open();
  store.put('ideas', { id: 'i1', text: 'Balloon ride' });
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
