import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { Idea, Slot } from '../data/types';
import type { SavedPlace } from '../lib/here';
import { createTripStore, type TripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

afterEach(() => void vi.useRealTimers());

const idea: Idea = { id: 'i1', stopId: 's1', kind: 'food', name: 'Spice cafe', note: '', price: '', link: '', addedBy: '' };

/** Opens a page as someone who has already said where they are. Pass null to be new. */
function open(page = 'calendar', stopId: string | null = 's1') {
  window.location.hash = `#${page}`;
  localStorage.clear();
  const place: SavedPlace = { stopId: stopId ?? '', date: '2026-01-01', follow: false };
  if (stopId) localStorage.setItem('tanzania-trip/place', JSON.stringify(place));
  const store = createTripStore({ storage: { load: () => null, save: () => {} } });
  render(<TripProvider store={store}><App /></TripProvider>);
  return { store, user: userEvent.setup() };
}
const button = (name: string) => screen.getByRole('button', { name });
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text);

const title = () => screen.getByRole('heading', { level: 1 }).textContent;
const dialog = () => within(screen.getByRole('dialog'));
const row = (name: RegExp) => screen.getByRole('button', { name });

async function goTo(page: string) {
  await act(async () => { window.location.hash = `#${page}`; window.dispatchEvent(new HashChangeEvent('hashchange')); });
}

/** Ana is using this phone, and Ben has his own. */
async function anaAndBen(store: TripStore) {
  localStorage.setItem('tanzania-trip/me', 'a');
  await act(async () => { store.put('people', { id: 'a', name: 'Ana' }); store.put('people', { id: 'b', name: 'Ben' }); });
}
async function sayWho(user: ReturnType<typeof userEvent.setup>, name: string) {
  await type('Your name', name);
  await user.click(button('Continue'));
}
/** Taps a blank spot on the time grid. Without a real screen, an hour counts as 48 pixels. */
function tapGrid(date: string, hour: number) {
  const first = Number(document.querySelector('.grid-hours .time')!.textContent!.slice(0, 2));
  fireEvent.click(screen.getByTestId(date), { clientY: (hour - first) * 48 });
}
const settled = (values: Partial<Slot> = {}): Slot => ({ id: 'd1', date: '2027-05-28', time: '19:00', kind: 'dinner', title: '', choice: { ideaId: 'i1' }, ...values });

test('asks where you are first, then opens on that place', async () => {
  const { user } = open('', null);
  expect(title()).toBe('Where are you?');
  expect(screen.queryByRole('navigation')).toBeNull();
  await user.click(button('Serengeti'));
  await goTo('home');
  expect(title()).toContain('Serengeti');
  expect(screen.getByRole('heading', { name: 'An idea for Mon 31 May' })).toBeTruthy();
  await goTo('calendar');
  expect(title()).toBe('Calendar');
  expect(screen.getByRole('heading', { name: '30 May to 5 June' })).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Calendar' }).getAttribute('aria-current')).toBe('page');
});

test('finds the place from the phone, and says so when it is far from all of them', async () => {
  phoneLocation((ok) => ok({ coords: { latitude: -6.16, longitude: 39.19 } } as GeolocationPosition));
  const { user, store } = open('', null);
  await user.click(button('Use my location'));
  await goTo('home');
  expect(title()).toContain('Zanzibar');
  expect(store.get().shares).toEqual([]);
  phoneLocation((ok) => ok({ coords: { latitude: 53.5, longitude: -113.5 } } as GeolocationPosition));
  await goTo('where');
  await user.click(button('Use my location'));
  expect(screen.getByText(/not near one of our stops yet/)).toBeTruthy();
});

test('a family fills in a dinner together: suggest, vote, settled', async () => {
  const { user, store } = open('calendar');
  await anaAndBen(store);
  await user.click(row(/^Fri 28 May.*Dinner\. Nothing planned/));
  await user.click(button('Suggestions'));
  await user.click(button("Choose Khan's Barbeque"));
  // Choosing goes back to the card with the name filled in, so the time can still be changed.
  expect((screen.getByLabelText('What') as HTMLInputElement).value).toBe("Khan's Barbeque");
  expect(screen.queryByRole('heading', { name: 'Suggestions for Arusha' })).toBeNull();
  await user.click(button('Suggest'));
  await user.click(button('Ana'));
  expect(screen.getByText("Khan's Barbeque suggested. Everyone votes on it.")).toBeTruthy();
  // Ana suggested it, so she's taken to love it. Ben still has to answer.
  await user.click(row(/^Fri 28 May.*Khan's Barbeque/));
  expect(dialog().getByText('1 of 2 have answered.')).toBeTruthy();
  expect(dialog().getByRole('button', { name: 'Love it' }).getAttribute('aria-pressed')).toBe('true');
  const [place] = store.get().ideas;
  await act(async () => {
    store.put('votes', { id: `${place.id}:b`, ideaId: place.id, personId: 'b', choice: 'ok' });
    store.put('ballots', { id: '2027-05-28:dinner:b', slotId: '2027-05-28:dinner', personId: 'b', at: Date.now() + 1000 });
  });
  expect(store.get().slots).toMatchObject([{ id: '2027-05-28:dinner', choice: { ideaId: place.id } }]);
  expect(dialog().getByRole('link', { name: 'Directions in Google Maps' }).getAttribute('href')).toContain("Khan's%20Barbeque%2C%20Arusha");
  await goTo('home');
  expect(screen.getByRole('button', { name: "Khan's Barbeque" })).toBeTruthy();
});

test('another time is voted on before the place', async () => {
  const { user, store } = open('calendar');
  await anaAndBen(store);
  await act(async () => { store.put('ideas', idea); store.put('slots', settled({ choice: undefined })); store.put('options', { id: 'd1:i1', slotId: 'd1', ideaId: 'i1', addedBy: 'b', at: 1 }); });
  await user.click(row(/19:00.*Dinner.*Vote/));
  await user.click(button('Change'));
  await userEvent.clear(screen.getByLabelText('Starts'));
  await type('Starts', '18:00');
  // It moves as a whole, so it still lasts as long.
  expect((screen.getByLabelText('Ends') as HTMLInputElement).value).toBe('19:30');
  await user.click(button('Save'));
  await user.click(button('Ana'));
  expect(dialog().getByText('First, when? Pick the time that suits you.')).toBeTruthy();
  expect(dialog().queryByRole('button', { name: 'Love it' })).toBeNull();
  await act(async () => void store.put('timeVotes', { id: 'd1:b', slotId: 'd1', personId: 'b', time: '18:00', at: Date.now() + 1000 }));
  expect(store.get().slots[0].time).toBe('18:00');
  expect(store.get().times).toEqual([]);
  expect(dialog().getByRole('button', { name: 'Love it' })).toBeTruthy();
});

test('Home and the tab count the votes waiting, and open them one after another', async () => {
  const { user, store } = open('home');
  await anaAndBen(store);
  await act(async () => {
    store.put('ideas', idea);
    store.put('ideas', { ...idea, id: 'i2', name: 'Tea house' });
    for (const [id, date, ideaId] of [['d1', '2027-05-28', 'i1'], ['d2', '2027-05-29', 'i2']]) {
      store.put('slots', settled({ id, date, choice: undefined }));
      store.put('options', { id: `${id}:${ideaId}`, slotId: id, ideaId, addedBy: 'b', at: 1 });
    }
  });
  expect(screen.getByRole('link', { name: 'Calendar, 2 votes waiting' })).toBeTruthy();
  await user.click(button('2 things need your vote'));
  await user.click(button('Ana'));
  await user.click(dialog().getByRole('button', { name: 'Not for me' }));
  expect(store.get().skips).toMatchObject([{ ideaId: 'i1', personId: 'a' }]);
  await user.click(button('Next vote: Dinner, Sat 29 May'));
  await user.click(dialog().getByRole('button', { name: 'Love it' }));
  expect(dialog().getByText('1 of 2 have answered.')).toBeTruthy();
  expect(screen.queryByRole('button', { name: /^Next vote/ })).toBeNull();
});

test('typing your own idea adds it, and Undo takes it back', async () => {
  const { user, store } = open('calendar');
  await user.click(row(/^Fri 28 May.*Lunch\. Nothing planned/));
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  expect(screen.getByRole('alert').textContent).toBe('Type a name, or choose a suggestion.');
  expect(document.activeElement).toBe(screen.getByLabelText('What'));
  await type('What', 'Picnic');
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  await sayWho(user, 'Ana');
  expect(store.get().ideas).toMatchObject([{ name: 'Picnic', kind: 'food', stopId: 's1' }]);
  expect(store.get().options).toMatchObject([{ slotId: '2027-05-28:lunch' }]);
  await user.click(button('Undo'));
  expect([store.get().ideas, store.get().options]).toEqual([[], []]);
});

test('tapping a blank spot adds something there: an idea to vote on, or something already decided', async () => {
  const { user, store } = open('calendar');
  await anaAndBen(store);
  tapGrid('2027-05-29', 15);
  expect([screen.getByLabelText('Starts'), screen.getByLabelText('Ends')].map((box) => (box as HTMLInputElement).value)).toEqual(['15:00', '17:00']);
  expect((screen.getByLabelText('Day') as HTMLSelectElement).value).toBe('2027-05-29');
  await user.click(button('Suggestions'));
  await user.click(button('Choose Shanga workshop'));
  await user.click(button('Suggest'));
  await user.click(button('Ana'));
  expect(store.get().slots).toMatchObject([{ date: '2027-05-29', time: '15:00', length: 120, kind: 'activity' }]);
  expect(store.get().slots[0].choice).toBeUndefined();
  expect(row(/Sat 29 May, 15:00 to 17:00\. Shanga workshop/)).toBeTruthy();

  tapGrid('2027-05-30', 15);
  await user.click(screen.getByRole('checkbox', { name: /^Already decided/ }));
  await type('What', 'Flight');
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  expect(store.get().slots[1]).toMatchObject({ title: 'Flight', time: '15:00', choice: { ideaId: '' } });
  expect(store.get().options).toHaveLength(1);
});

test('suggestions put food first at a mealtime, and choosing some fills that meal', async () => {
  const { user, store } = open('calendar');
  tapGrid('2027-05-29', 11.5);
  await user.click(button('Suggestions'));
  const headings = () => dialog().getAllByRole('heading', { level: 3 }).map(({ textContent }) => textContent);
  expect(headings()).toEqual(['Places to eat', 'Things to do']);
  // A place opens for its details, and can be chosen from there.
  await user.click(row(/^The Blue Heron/));
  await user.click(button('Choose it'));
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  await sayWho(user, 'Ana');
  expect(store.get().slots).toMatchObject([{ id: '2027-05-29:lunch', time: '11:30' }]);
});

test('somewhere with no research still gets suggestions, marked as general', async () => {
  const { user, store } = open('calendar');
  await act(async () => void store.put('stops', { ...store.get().stops[0], name: 'Dodoma' }));
  tapGrid('2027-05-29', 15);
  await user.click(button('Suggestions'));
  expect(dialog().getByText('Nothing is researched for Dodoma yet. These work anywhere.')).toBeTruthy();
  await user.click(button('Choose Watch the sunset'));
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  await sayWho(user, 'Ana');
  expect(store.get().ideas).toMatchObject([{ name: 'Watch the sunset', atStay: true }]);
});

test('Change swaps a plan for something else, and once others have voted it joins the vote', async () => {
  const { user, store } = open('calendar');
  await act(async () => { store.put('people', { id: 'a', name: 'Ana' }); store.put('ideas', idea); store.put('slots', settled()); });
  localStorage.setItem('tanzania-trip/me', 'a');
  const swapFor = async (name: string) => {
    await user.click(button('Change'));
    await user.click(button('Suggestions'));
    await user.click(button(`Choose ${name}`));
    await user.click(button('Save'));
  };
  await user.click(row(/^Fri 28 May.*Spice cafe/));
  await swapFor('The Blue Heron');
  await user.click(button('Ana'));
  const names = () => store.get().options.map(({ ideaId }) => store.get().ideas.find(({ id }) => id === ideaId)!.name);
  expect(names()).toEqual(['The Blue Heron']);
  expect(dialog().getByRole('heading', { name: 'The Blue Heron' })).toBeTruthy();
  await act(async () => void store.put('people', { id: 'b', name: 'Ben' }));
  await swapFor("Khan's Barbeque");
  expect(names()).toEqual(['The Blue Heron', "Khan's Barbeque"]);
  expect(store.get().slots[0].choice).toBeUndefined();
});

test('takes a dinner off the calendar, and puts it back', async () => {
  const { user, store } = open('calendar');
  const dinners = () => screen.queryAllByRole('button', { name: /19:00.*Dinner/ }).length;
  const before = dinners();
  await user.click(row(/^Fri 28 May.*Dinner/));
  await user.click(button('Take off the calendar'));
  expect(dinners()).toBe(before - 1);
  await user.click(button('Add'));
  await user.click(button('Put dinner back'));
  expect(dinners()).toBe(before);
  expect(store.get().slots).toEqual([]);
});

test('moves something and changes how long it lasts, without dragging', async () => {
  const { user, store } = open('calendar');
  await act(async () => { store.put('ideas', idea); store.put('slots', settled()); });
  await user.click(row(/19:00 to 20:30.*Spice cafe/));
  await user.click(button('Change'));
  await userEvent.clear(screen.getByLabelText('Ends'));
  await type('Ends', '18:00');
  await user.click(button('Save'));
  expect(screen.getByRole('alert').textContent).toBe('It has to end after it starts.');
  await userEvent.clear(screen.getByLabelText('Ends'));
  await type('Ends', '21:00');
  await user.click(button('Save'));
  await sayWho(user, 'Ana');
  expect(store.get().slots).toMatchObject([{ time: '19:00', length: 120 }]);
});

test('Home plans a day, and one tap puts it all to the vote', async () => {
  const { user, store } = open('home');
  await anaAndBen(store);
  expect(screen.getByRole('heading', { name: 'An idea for Fri 28 May' })).toBeTruthy();
  const dinner = () => screen.getByRole('button', { name: /^19:00/ }).textContent;
  const first = dinner();
  await user.click(screen.getAllByRole('button', { name: /^Swap/ }).at(-1)!);
  expect(dinner()).not.toBe(first);
  await user.click(button('Put this day to the vote'));
  await user.click(button('Ana'));
  expect(store.get().slots.map(({ id }) => id)).toEqual(['2027-05-28:lunch', '2027-05-28:dinner']);
  expect(store.get().votes.map(({ choice }) => choice)).toEqual(['ok', 'ok']);
  // The next day is up now.
  expect(screen.getByRole('heading', { name: 'An idea for Sat 29 May' })).toBeTruthy();
  await user.click(button('Undo'));
  expect([store.get().slots, store.get().ideas]).toEqual([[], []]);
});

test('Ideas says what a place is like, and suggests from there', async () => {
  const { user, store } = open('ideas');
  expect(screen.getByText(/main base for northern safaris/)).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Back' }).getAttribute('href')).toBe('#calendar');
  await user.click(row(/^Lake Duluti canoeing/));
  expect(screen.getByRole('link', { name: 'More info' })).toBeTruthy();
  await user.click(button('Suggest it for a day'));
  // Saturday is the only full day in Arusha, so that's where there's room.
  expect((screen.getByLabelText('Day') as HTMLSelectElement).value).toBe('2027-05-29');
  await user.click(button('Suggest it'));
  await sayWho(user, 'Ana');
  expect(store.get().slots).toMatchObject([{ id: '2027-05-29:activity' }]);
  expect(screen.getByText('On the calendar, 29 May')).toBeTruthy();
});

test('Home plans where we are before showing a plan further along', async () => {
  const { store } = open('home', 's2');
  await act(async () => { store.put('ideas', { ...idea, stopId: 's3' }); store.put('slots', settled({ date: '2027-06-04' })); });
  expect(screen.getByRole('heading', { name: 'An idea for Mon 31 May' })).toBeTruthy();
  expect(screen.queryByText('Spice cafe')).toBeNull();
  await act(async () => void store.put('slots', settled({ id: 'd2', date: '2027-05-31' })));
  expect(screen.getByRole('button', { name: 'Spice cafe' })).toBeTruthy();
});

test('on your own, a day goes straight on the calendar, and says so', async () => {
  const { user, store } = open('home');
  await user.click(button('Add this day to the calendar'));
  await sayWho(user, 'Ana');
  expect(screen.getByText('Added to the calendar')).toBeTruthy();
  expect(store.get().slots.every(({ choice }) => choice)).toBe(true);
});

test('Ideas has a way on before there are any places', async () => {
  const { store } = open('ideas');
  await act(async () => { for (const { id } of store.get().stops) store.remove('stops', id); });
  expect(screen.getByRole('link', { name: 'Add places and dates' }).getAttribute('href')).toBe('#trip');
});

test('what is next has a photo, who is going and the way there', async () => {
  const { user, store } = open('home');
  await anaAndBen(store);
  await act(async () => {
    store.put('ideas', { ...idea, note: 'Book ahead.', lat: -3.37, lng: 36.69 });
    store.put('slots', settled());
  });
  expect(screen.getByText('Fri 28 May, 19:00')).toBeTruthy();
  expect(document.querySelector('.next-plan img')?.getAttribute('src')).toBeTruthy();
  expect(screen.getByRole('link', { name: 'Directions to Spice cafe, in Google Maps' }).getAttribute('href')).toContain('destination=-3.37,36.69');
  expect(screen.getByRole('img', { name: 'Going: Ana and Ben' }).textContent).toBe('AB');
  await user.click(button('Spice cafe'));
  expect(screen.getByText('Book ahead.')).toBeTruthy();
  await user.click(button("I'm not going"));
  await user.click(button('Ana'));
  expect(screen.getByText(/Not going: Ana/)).toBeTruthy();
  await user.click(button("I'm going after all"));
  expect(store.get().absences).toEqual([]);
});

test('today starts with what is on now, then follows the trip', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 15), toFake: ['Date'] });
  const { store } = open('home');
  await act(async () => {
    const fixed = (id: string, time: string) => store.put('slots', settled({ id, date: '2027-06-04', time, kind: 'activity', title: id, choice: { ideaId: '' } }));
    fixed('Dhow sail', '16:30');
    fixed('Swim', '09:00');
    fixed('Market', '14:30');
  });
  // The place saved in January no longer counts: the trip has moved on to Zanzibar.
  expect(title()).toContain('Zanzibar');
  expect(screen.getByText('Now')).toBeTruthy();
  expect(screen.getByRole('link', { name: /^Directions to Market/ })).toBeTruthy();
  expect(row(/16:30.*Dhow sail/)).toBeTruthy();
  expect(screen.queryByText('Swim')).toBeNull();
});

test('voting again keeps the answers but asks for them to be confirmed', async () => {
  const { user, store } = open('home');
  await anaAndBen(store);
  await act(async () => {
    store.put('ideas', idea);
    store.put('slots', settled());
    store.put('options', { id: 'd1:i1', slotId: 'd1', ideaId: 'i1', addedBy: 'a', at: 1 });
    store.put('votes', { id: 'i1:a', ideaId: 'i1', personId: 'a', choice: 'love' });
  });
  await user.click(button('Spice cafe'));
  await user.click(button('Vote again'));
  expect(store.get().slots[0].choice).toBeUndefined();
  await user.click(button('Close'));
  await user.click(button('1 thing needs your vote'));
  await user.click(button('Ana'));
  await user.click(button('These are my answers'));
  expect(dialog().getByText('1 of 2 have answered.')).toBeTruthy();
});

test('a kitchen only counts as confirmed once both things are ticked', async () => {
  const { user, store } = open('home');
  const warnings = () => screen.queryAllByText('Gluten: ask first').length;
  await act(async () => { store.put('ideas', idea); store.put('slots', settled()); });
  expect(warnings()).toBe(1);
  await user.click(button('Spice cafe'));
  await user.click(button('About this place'));
  await user.click(button('Update the gluten check'));
  await user.click(button('Kitchen confirmed: separate fryer and prep'));
  await user.click(button('Save'));
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(store.get().ideas[0].gluten).toBeUndefined();
  await user.click(screen.getByRole('checkbox', { name: /separate fryer/ }));
  await user.click(button('Save'));
  await sayWho(user, 'Ana');
  expect(store.get().ideas[0].gluten).toMatchObject({ level: 'kitchen', by: store.get().people[0].id });
  expect(warnings()).toBe(0);
});

test('gluten shows while voting but never decides who wins', async () => {
  const { user, store } = open('calendar');
  await user.click(row(/^Fri 28 May.*Dinner/));
  await user.click(button('Suggestions'));
  expect(dialog().getAllByText('Not safe: shared fryer or prep').length).toBeGreaterThan(0);
  await user.click(screen.getByRole('checkbox', { name: 'Gluten-free only' }));
  expect(dialog().queryByText("George's Tavern")).toBeNull();
  expect(dialog().getByText('Five Chutneys')).toBeTruthy();
  await user.click(screen.getByRole('checkbox', { name: 'Gluten-free only' }));
  await user.click(button("Choose George's Tavern"));
  await user.click(dialog().getByRole('button', { name: 'Add' }));
  await sayWho(user, 'Ana');
  // Ana is the only one here, so her vote settles it. The warning stays.
  expect(store.get().slots[0].choice).toEqual({ ideaId: store.get().ideas[0].id });
  await user.click(row(/George's Tavern/));
  expect(dialog().getByText('Not safe: shared fryer or prep')).toBeTruthy();
});

test('a place can be suggested for another day from its details', async () => {
  const { user, store } = open('home');
  await act(async () => { store.put('ideas', idea); store.put('slots', settled()); });
  await user.click(button('Spice cafe'));
  await user.click(button('About this place'));
  await user.click(button('Suggest it for a day'));
  await userEvent.selectOptions(screen.getByLabelText('Day'), '2027-05-29');
  await user.click(button('Lunch'));
  await user.click(button('Suggest it'));
  await sayWho(user, 'Ana');
  expect(store.get().options).toMatchObject([{ slotId: '2027-05-29:lunch', ideaId: 'i1' }]);
});

test('the month warns about gluten, and opens a day hour by hour', async () => {
  const { user, store } = open('calendar/month');
  await act(async () => { store.put('ideas', idea); store.put('slots', settled({ date: '2027-05-29' })); });
  await user.click(row(/^Saturday 29 May\. Arusha\. Spice cafe\. Lunch to decide\. Kitchen not confirmed/));
  expect(row(/Spice cafe.*Gluten: ask first/)).toBeTruthy();
  tapGrid('2027-05-29', 9);
  expect((screen.getByLabelText('Starts') as HTMLInputElement).value).toBe('09:00');
  await user.click(button('Cancel'));
  await user.click(button('Later'));
  expect(screen.getByRole('heading', { level: 2, name: /Sun 30 May/ })).toBeTruthy();
});

test('the menu holds the ideas, the route and a copy, and Today goes back to now', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 15), toFake: ['Date'] });
  const { user } = open('calendar/2027-05-28');
  expect(screen.getByRole('heading', { name: '28 May to 3 June' })).toBeTruthy();
  await user.click(button('More'));
  expect(dialog().getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(['#ideas', '#trip']);
  await user.click(button('Close'));
  await user.click(button('Today'));
  await act(async () => void window.dispatchEvent(new HashChangeEvent('hashchange')));
  expect(screen.getByRole('heading', { name: '3 to 9 June' })).toBeTruthy();
  // Nothing to go back to any more.
  expect(screen.queryByRole('button', { name: 'Today' })).toBeNull();
});

test('during the trip the map says where our plans put us', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 19, 30), toFake: ['Date'] });
  const { store } = open('map');
  // It opened there, so there's nothing to go back to.
  expect(screen.queryByRole('button', { name: /^Planned/ })).toBeNull();
  await act(async () => { store.put('ideas', { ...idea, stopId: 's3' }); store.put('slots', settled({ date: '2027-06-04' })); });
  expect(button('Planned now: Spice cafe')).toBeTruthy();
});

test('something else for a slot keeps its name as written, and Back returns to the card', async () => {
  const { user, store } = open('calendar');
  await anaAndBen(store);
  await act(async () => {
    store.put('ideas', { ...idea, kind: 'todo' });
    store.put('slots', settled({ kind: 'activity', title: 'Friday walk', time: '15:00', choice: undefined }));
    store.put('options', { id: 'd1:i1', slotId: 'd1', ideaId: 'i1', addedBy: 'b', at: 1 });
  });
  await user.click(row(/Friday walk/));
  await user.click(button('Suggest another'));
  await user.click(button('Back'));
  expect(screen.getByRole('heading', { name: 'Something else for Friday walk' })).toBeTruthy();
});

test('removes the sample but keeps what we added or changed', async () => {
  const { user, store } = open('trip');
  store.put('ideas', idea);
  store.put('stops', { ...store.get().stops[0], leave: '2027-05-31' });
  await user.click(await screen.findByRole('button', { name: 'Remove the sample' }));
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Arusha']);
  expect(store.get().ideas).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Remove the sample' })).toBeNull();
});

test('rejects a stop that ends before it starts', async () => {
  const { user, store } = open('trip');
  await user.click(button('Add a destination'));
  await type('Place', 'Tarangire');
  await type('Arrive', '2027-06-05');
  await type('Leave', '2027-06-02');
  await user.click(button('Add destination'));
  expect(screen.getByRole('alert').textContent).toContain('before');
  expect(store.get().stops).toHaveLength(3);
});

test('a longer stop moves the ones after it, unless we say not to', async () => {
  const { user, store } = open('trip');
  const arrivals = () => store.get().stops.map((stop) => stop.arrive);
  await user.click(button('Edit Arusha'));
  await userEvent.clear(screen.getByLabelText('Leave'));
  await type('Leave', '2027-06-01');
  expect(screen.getByRole('checkbox', { name: /^Move Serengeti and Zanzibar 2 days later/ })).toBeTruthy();
  await user.click(button('Save destination'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-06-01', '2027-06-05']);
  await user.click(button('Undo'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-05-30', '2027-06-03']);

  await user.click(button('Edit Arusha'));
  await userEvent.clear(screen.getByLabelText('Leave'));
  await type('Leave', '2027-06-01');
  await user.click(screen.getByRole('checkbox'));
  await user.click(button('Save destination'));
  expect(arrivals()).toEqual(['2027-05-28', '2027-05-30', '2027-06-03']);
});

function phoneLocation(answer: (ok: PositionCallback, fail: PositionErrorCallback) => void) {
  const geolocation = { getCurrentPosition: answer, watchPosition: () => 1, clearWatch: () => {} };
  Object.defineProperty(navigator, 'geolocation', { value: geolocation, configurable: true });
}

test('shares the phone\'s location, then stops', async () => {
  phoneLocation((ok) => ok({ coords: { latitude: -6.16, longitude: 39.19 } } as GeolocationPosition));
  const { user, store } = open('map');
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
  const { user, store } = open('map');
  await user.click(button('Share where I am'));
  await sayWho(user, 'Ana');
  await user.click(button('Use my location'));
  expect(screen.getByRole('alert').textContent).toContain("isn't allowed");
  expect(store.get().shares).toEqual([]);
});

test('says where I\'m going, using one of our ideas', async () => {
  const { user, store } = open('map');
  await act(async () => void store.put('ideas', idea));
  await user.click(button("Say where I'm going"));
  await sayWho(user, 'Ana');
  await user.click(button('Spice cafe'));
  await type('Back by (optional)', '18:00');
  await user.click(button('Tell the family'));
  expect(screen.getByText('Going to Spice cafe, back by 18:00')).toBeTruthy();
});

test('the map has every researched place, and tapping one offers the way there and a vote', async () => {
  const { user, store } = open('map');
  const pin = screen.getAllByRole('button', { name: /Lake Duluti canoeing/ })[0];
  await user.click(pin);
  // Without a real screen everything is in one spot, so it may ask which one first.
  const choice = screen.queryByRole('region', { name: 'Places here' });
  if (choice) await user.click(within(choice).getByRole('button', { name: 'Lake Duluti canoeing' }));
  const card = () => within(screen.getByRole('region', { name: 'Lake Duluti canoeing' }));
  expect(card().getByRole('link', { name: 'Directions' }).getAttribute('href')).toContain('google.com/maps/dir');
  await user.click(card().getByRole('button', { name: 'Suggest' }));
  await user.click(button('Suggest it'));
  await sayWho(user, 'Ana');
  expect(store.get().ideas).toMatchObject([{ name: 'Lake Duluti canoeing', from: 'lake-duluti-canoeing' }]);
  // It's one of ours now, and its card is still open.
  expect(card().getByText('On the calendar, 29 May')).toBeTruthy();
});

test('places that share a pin open as a list, with a way back to it', async () => {
  const { user } = open('map');
  await user.click(screen.getByRole('button', { name: /places:.*The Blue Heron/ }));
  const list = () => within(screen.getByRole('region', { name: 'Places here' }));
  await user.click(list().getByRole('button', { name: 'The Blue Heron' }));
  const card = within(screen.getByRole('region', { name: 'The Blue Heron' }));
  await user.click(card.getByRole('button', { name: 'Back to the list' }));
  expect(list().getByRole('button', { name: "George's Tavern" })).toBeTruthy();
});

test('a place too far from our stops is on the map, but cannot go on a day', async () => {
  const { user } = open('map');
  await user.click(screen.getByRole('button', { name: 'Kilwa Kisiwani ruins' }));
  const card = within(screen.getByRole('region', { name: 'Kilwa Kisiwani ruins' }));
  expect(card.getByText(/too far from where we're staying/)).toBeTruthy();
  expect(card.queryByRole('button', { name: 'Suggest' })).toBeNull();
  await user.click(card.getByRole('button', { name: 'Details' }));
  expect(dialog().queryByRole('button', { name: 'Suggest it for a day' })).toBeNull();
});

test('a second activity on a day can be extra, or go up against the first', async () => {
  const { user, store } = open('ideas');
  await anaAndBen(store);
  await user.click(row(/^Lake Duluti canoeing/));
  await user.click(button('Suggest it for a day'));
  // Only the open slot so far, so there's nothing to ask.
  expect(screen.queryByLabelText('That day already has an activity')).toBeNull();
  await user.click(button('Suggest it'));
  await user.click(button('Ana'));
  await user.click(row(/^Shanga workshop/));
  await user.click(button('Suggest it for a day'));
  await userEvent.selectOptions(screen.getByLabelText('Day'), '2027-05-29');
  const choice = screen.getByLabelText('That day already has an activity');
  expect([...choice.querySelectorAll('option')].map(({ textContent }) => textContent)).toEqual(['Do this as well', 'Vote on it against Lake Duluti canoeing']);
  await userEvent.selectOptions(choice, 'Vote on it against Lake Duluti canoeing');
  await user.click(button('Suggest it'));
  expect(store.get().options.map(({ slotId }) => slotId)).toEqual(['2027-05-29:activity', '2027-05-29:activity']);
});
