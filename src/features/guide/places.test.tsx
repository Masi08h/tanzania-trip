import { act, fireEvent, render, screen, within } from '@testing-library/react';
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
const photo = { link: 'https://upload.wikimedia.org/thumb/960px-Grill.jpg', page: 'https://commons.wikimedia.org/wiki/File:Grill.jpg', shows: 'Grilled fish at a market', credit: 'Someone, CC BY 4.0', isPlace: false };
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
  expect(screen.getByRole('img', { name: 'Grilled fish at a market' }).getAttribute('src')).toContain('960px-Grill.jpg');
  expect(screen.getByRole('link', { name: 'Someone, CC BY 4.0' }).getAttribute('href')).toBe(photo.page);
  unmount();
  details(withResearch('Lukmaan Restaurant', { photo: { ...photo, isPlace: true } }));
  expect(screen.queryByText('Not this restaurant')).toBeNull();
});

test('without internet the details use the copy from the list, and if there is none it all looks as if there never was a picture', () => {
  const place = withResearch('Lukmaan Restaurant', { photo });
  details(place);
  const picture = () => screen.queryByRole('img', { name: 'Grilled fish at a market' });
  fireEvent.error(picture()!);
  expect(picture()!.getAttribute('src')).toContain('500px-Grill.jpg');
  fireEvent.error(picture()!);
  expect([picture(), screen.queryByText('Not this restaurant'), screen.queryByText(/^Photo:/)]).toEqual([null, null, null]);

  render(<ul><PlaceRow place={place} onOpen={() => {}} /></ul>);
  const thumb = document.querySelector('.place-thumb')!;
  expect(thumb.querySelector('img')!.getAttribute('src')).toContain('500px-Grill.jpg');
  fireEvent.error(thumb.querySelector('img')!);
  expect([thumb.querySelector('img'), Boolean(thumb.querySelector('svg'))]).toEqual([null, true]);
});

test("a picture from the place's own website takes over from a stand-in once it has loaded, but never from a picture of the place", () => {
  const asked: { src: string; onload: (() => void) | null }[] = [];
  vi.stubGlobal('Image', class { src = ''; onload = null; constructor() { asked.push(this); } });
  const { unmount } = details(withResearch('Lukmaan Restaurant', { photo, website: 'https://lukmaan.example', websitePicture: true }));
  expect(screen.getByText('Not this restaurant')).toBeTruthy();
  expect(asked.map(({ src }) => src)).toEqual(['picture/lukmaan-restaurant']);
  act(() => asked[0].onload!());
  expect(screen.getByRole('img', { name: 'Lukmaan Restaurant' }).getAttribute('src')).toBe('picture/lukmaan-restaurant');
  expect(screen.queryByText('Not this restaurant')).toBeNull();
  expect(screen.getByRole('link', { name: 'Their own website' }).getAttribute('href')).toBe('https://lukmaan.example');
  unmount();

  details(withResearch('Lukmaan Restaurant', { photo: { ...photo, isPlace: true } })).unmount();
  details(withResearch('Lukmaan Restaurant', { photo, websitePicture: undefined }));
  expect(asked).toHaveLength(1);
  vi.unstubAllGlobals();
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
