import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, test, vi } from 'vitest';
import { suggestions, type Suggestion } from '../../data/suggestions';
import type { Stop } from '../../data/types';
import type { Place } from '../../lib/guide';
import { PlaceDetails } from './PlaceDetails';
import { PlaceList } from './PlaceList';
import { PlaceRow } from './PlaceRow';

const all = suggestions.flatMap(({ items }) => items);
const zanzibar: Stop = { id: 's', name: 'Zanzibar', arrive: '', leave: '', note: '' };
/** A place as if the research had more to say about it. */
function withResearch(name: string, more: Partial<Suggestion>): Suggestion {
  const place = all.find((item) => item.name === name)!;
  return Object.assign(place, more);
}
const photo = { file: 'grill.webp', shows: 'Grilled fish at a market', credit: 'Someone, CC BY 4.0', isPlace: false };
const details = (place: Place) => render(<PlaceDetails place={place} stop={zanzibar} suggestLabel="Suggest it for a day" onSuggest={() => {}} onClose={() => {}} />);

test('a card is short, and its details have the rest', async () => {
  const place = withResearch('Kuza Cave', { price: 'About US$10; tours cost more', why: 'Clear water in a cave.', mayJune: 'Rocks are slippery when wet.', hours: 'Daily, 8 am to 6 pm', caution: 'No lifeguard.', closed: undefined });
  const onOpen = vi.fn();
  render(<ul><PlaceRow place={place} stop={zanzibar} onOpen={onOpen} /></ul>);
  const card = screen.getByRole('listitem');
  expect(card.textContent).toContain('About US$10 · Jambiani and Makunduchi, about 40 km away');
  for (const text of ['Clear water', 'slippery', '8 am', 'lifeguard', 'tours cost more']) expect(card.textContent).not.toContain(text);
  await userEvent.click(within(card).getByRole('button', { name: /^Kuza Cave/ }));
  expect(onOpen).toHaveBeenCalled();

  details(place);
  const dialog = within(screen.getByRole('dialog'));
  for (const text of ['Clear water in a cave.', 'Rocks are slippery when wet.', 'Daily, 8 am to 6 pm', 'No lifeguard.', /tours cost more/]) expect(dialog.getByText(text)).toBeTruthy();
  expect(dialog.getByRole('link', { name: 'Website' }).getAttribute('href')).toContain('kuzacave.com');
});

test('a picture of something else says so, and every picture says who took it', () => {
  const { unmount } = details(withResearch('Lukmaan Restaurant', { photo }));
  expect(screen.getByText('Not this restaurant')).toBeTruthy();
  expect(screen.getByRole('img', { name: 'Grilled fish at a market' }).getAttribute('src')).toContain('places/grill.webp');
  expect(screen.getByText('Photo: Grilled fish at a market. Someone, CC BY 4.0')).toBeTruthy();
  unmount();
  details(withResearch('Lukmaan Restaurant', { photo: { ...photo, isPlace: true } }));
  expect(screen.queryByText('Not this restaurant')).toBeNull();
});

test('without a picture or anything known, nothing looks missing', () => {
  const place = withResearch('Africafe', { photo: undefined, mayJune: undefined, hours: undefined, price: '', caution: undefined });
  details(place);
  expect(screen.queryByRole('img')).toBeNull();
  for (const text of ['May and June', 'Hours', 'Not found']) expect(screen.queryByText(text)).toBeNull();
  render(<ul><PlaceRow place={place} onOpen={() => {}} /></ul>);
  expect(document.querySelector('.place-thumb svg')).toBeTruthy();
});

test('a long list shows the first few, and never hides just one or two', () => {
  const show = (count: number) => render(<PlaceList places={all.slice(0, count)}>{(place, key) => <li key={key}>{place.name}</li>}</PlaceList>);
  const { unmount } = show(30);
  const more = screen.getByText('22 more').closest('details')!;
  expect([more.open, more.querySelectorAll('li').length]).toEqual([false, 22]);
  unmount();
  show(10);
  expect(screen.queryByText(/more$/)).toBeNull();
});
