import { act, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { Idea } from '../data/types';
import type { SavedPlace } from '../lib/here';
import { createTripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

afterEach(() => void vi.useRealTimers());

const idea: Idea = { id: 'i1', stopId: 's1', kind: 'food', name: 'Spice cafe', note: '', price: '', link: '', addedBy: '' };

/** Opens a page as someone who has already said where they are. Pass null to be new. */
function open(page = 'vote', stopId: string | null = 's1') {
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

test('asks where you are first, then opens on that place', async () => {
  const { user } = open('', null);
  expect(title()).toBe('Where are you?');
  expect(screen.queryByRole('navigation')).toBeNull();
  await user.click(button('Serengeti'));
  await goTo('home');
  expect(title()).toContain('Serengeti');
  expect(button('Sun 30 May')).toBeTruthy();
  await goTo('vote');
  expect(title()).toMatch(/^Vote: Serengeti/);
  expect(screen.getByRole('link', { name: 'Vote' }).getAttribute('aria-current')).toBe('page');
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

const title = () => screen.getByRole('heading', { level: 1 }).textContent;

async function goTo(page: string) {
  await act(async () => { window.location.hash = `#${page}`; window.dispatchEvent(new HashChangeEvent('hashchange')); });
}

async function sayWho(user: ReturnType<typeof userEvent.setup>, name: string) {
  await type('Your name', name);
  await user.click(button('Continue'));
}

test('asks for a name once, adds an idea, then undoes it', async () => {
  const { user, store } = open();
  await user.click(button('Suggest a place'));
  await sayWho(user, 'Ana');
  await user.click(button('Add place'));
  expect(screen.getByRole('alert').textContent).toBe('Type a name first.');
  await type('Name', 'Coffee tour');
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Things to do' }));
  await user.click(button('Add place'));
  expect(store.get().ideas[0]).toMatchObject({ name: 'Coffee tour', kind: 'todo', stopId: 's1', addedBy: store.get().people[0].id });
  await user.click(button('Undo'));
  expect(store.get().ideas).toEqual([]);
});

test('votes once per person, and taking a vote back works', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Vote on 1 place'));
  await sayWho(user, 'Ana');
  await user.click(button('Love it'));
  await user.click(button('Done'));
  expect(screen.getByRole('img', { name: 'Ana loves it.' }).textContent).toBe('A');
  await goTo('map');
  await user.click(button('Change'));
  await type('Someone else', 'Ben');
  await user.click(button('Continue'));
  await goTo('vote');
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Love it'));
  expect(screen.getByText('Ana and Ben love it.')).toBeTruthy();
  await user.click(button('Love it'));
  expect(screen.getByText('Ana loves it.')).toBeTruthy();
});

test('adds a thing to do to a day', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(screen.getByRole('button', { name: /^Coffee tour/ }));
  await user.click(button('Add to the plan'));
  await user.click(button('Add to this day'));
  expect(store.get().dayPlans.at(-1)).toMatchObject({ title: 'Coffee tour', date: '2027-05-28', ideaId: 'i1' });
  expect(screen.getByText('Planned: 28 May')).toBeTruthy();
});

test('chooses dinner from the food ideas, then clears it', async () => {
  const { user, store } = open('home');
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Pick dinner for Fri 28 May'));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-28:dinner', title: 'Spice cafe', ideaId: 'i1' }]);
  await user.click(button('Spice cafe'));
  await user.click(button('Change or remove'));
  await user.click(button('Clear dinner'));
  expect(button('Pick dinner for Fri 28 May')).toBeTruthy();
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

test('browses suggestions, adds one, then takes it back', async () => {
  const { user, store } = open();
  await user.click(button('Suggest a place'));
  await sayWho(user, 'Ana');
  await user.click(button('See suggestions for Arusha'));
  await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Things to do' }));
  await user.click(button('Add Shanga workshop'));
  expect(store.get().ideas).toMatchObject([{ name: 'Shanga workshop', kind: 'todo', stopId: 's1', addedBy: store.get().people[0].id }]);
  await user.click(button('Remove Shanga workshop'));
  expect(store.get().ideas).toEqual([]);
});

test('picks a suggestion for lunch, and Undo removes the place too', async () => {
  const { user, store } = open('home');
  await user.click(button('Pick lunch for Fri 28 May'));
  await user.click(button("Pick George's Tavern"));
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

test('chooses a food idea for lunch from Vote', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Add to the plan'));
  await userEvent.selectOptions(screen.getByLabelText('Day'), '2027-05-29');
  await user.click(button('Lunch'));
  await user.click(button('Add to this day'));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-29:lunch', ideaId: 'i1', chosenBy: store.get().people[0].id }]);
  expect(screen.getByText('Planned: Lunch, 29 May')).toBeTruthy();
});

test('a plan shows the way there, its notes and who is going', async () => {
  const { user, store } = open('home');
  await act(async () => {
    store.put('people', { id: 'a', name: 'Ana' });
    store.put('people', { id: 'b', name: 'Ben' });
    store.put('ideas', { ...idea, note: 'Book ahead.', lat: -3.37, lng: 36.69 });
    store.put('meals', { id: '2027-05-28:dinner', date: '2027-05-28', slot: 'dinner', title: 'Spice cafe', ideaId: 'i1', chosenBy: '' });
  });
  expect(screen.getByRole('link', { name: 'Directions to Spice cafe, in Google Maps' }).getAttribute('href')).toContain('destination=-3.37,36.69');
  expect(screen.getByRole('img', { name: 'Going: Ana and Ben' }).textContent).toBe('AB');
  await user.click(button('Spice cafe'));
  expect(screen.getByText('Book ahead.')).toBeTruthy();
  await user.click(button("I'm not going"));
  await user.click(button('Ana'));
  expect(screen.getByText(/Not going: Ana/)).toBeTruthy();
  await user.click(button('Close'));
  expect(screen.getByRole('img', { name: 'Going: Ben' })).toBeTruthy();
  await user.click(button('Spice cafe'));
  await user.click(button("I'm going after all"));
  expect(store.get().absences).toEqual([]);
});

test('marks a place as been there, and puts it back', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Mark as visited'));
  expect(store.get().ideas[0].done).toBe(true);
  expect(screen.getByText('Visited (1)')).toBeTruthy();
  await user.click(button('Undo'));
  expect(screen.queryByText('Visited (1)')).toBeNull();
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

test('adds an idea at a time on the day it was opened from', async () => {
  const { user, store } = open('home');
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(button('Add Coffee tour to this day'));
  await type('Time (optional)', '09:30');
  await user.click(button('Add to this day'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Coffee tour', date: '2027-05-28', time: '09:30', ideaId: 'i1' }]);
});

test('goes through places one at a time, and keeps skips apart from votes', async () => {
  const { user, store } = open();
  await act(async () => {
    store.put('ideas', idea);
    store.put('ideas', { ...idea, id: 'i2', name: 'Night market' });
    store.put('ideas', { ...idea, id: 'i3', name: 'Tea house' });
  });
  await user.click(button('Vote on 3 places'));
  await sayWho(user, 'Ana');
  await user.click(button('Love it'));
  await user.click(button('Skip'));
  await user.click(button('Back'));
  expect(button('Skip').getAttribute('aria-pressed')).toBe('true');
  await user.click(button('Skip'));
  await user.click(button('Finish later'));
  expect(store.get().votes).toMatchObject([{ ideaId: 'i1', choice: 'love' }]);
  expect(store.get().skips).toMatchObject([{ ideaId: 'i2' }]);
  expect(button('Vote on 1 place')).toBeTruthy();
});

test('a kitchen only counts as confirmed once both things are ticked', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('checkbox', { name: 'Gluten-free only' }));
  expect(screen.queryByRole('button', { name: /^Spice cafe/ })).toBeNull();
  await act(async () => void store.put('ideas', { ...idea, gluten: { level: 'food', by: '', date: '2027-01-01' } }));
  const askFirst = within(screen.getByRole('heading', { name: 'Ask first' }).closest('section')!);
  expect(askFirst.getByRole('button', { name: /^Spice cafe/ })).toBeTruthy();
  expect(screen.getByText(/No kitchens confirmed yet/)).toBeTruthy();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('checkbox', { name: 'Gluten-free only' }));

  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Update the gluten check'));
  await user.click(button('Kitchen confirmed: separate fryer and prep'));
  await user.click(button('Save'));
  expect(screen.getByRole('alert')).toBeTruthy();
  expect(store.get().ideas[0].gluten).toBeUndefined();
  await user.click(screen.getByRole('checkbox', { name: /separate fryer/ }));
  await user.click(button('Save'));
  await sayWho(user, 'Ana');
  expect(store.get().ideas[0].gluten).toMatchObject({ level: 'kitchen', by: store.get().people[0].id });
});

test('warns about a picked meal until the kitchen is confirmed', async () => {
  const { store } = open('home');
  const warnings = () => screen.queryAllByText('Gluten: ask first').length;
  await act(async () => {
    store.put('ideas', idea);
    store.put('meals', { id: '2027-05-28:dinner', date: '2027-05-28', slot: 'dinner', title: 'Spice cafe', ideaId: 'i1', chosenBy: '' });
  });
  expect(warnings()).toBe(1);
  await act(async () => void store.put('ideas', { ...idea, gluten: { level: 'kitchen', by: '', date: '2027-01-01' } }));
  expect(warnings()).toBe(0);
});

test('fills the gaps from the votes, and one Undo removes it all', async () => {
  const { user, store } = open('week');
  await act(async () => {
    store.put('people', { id: 'a', name: 'Ana' });
    for (const [id, name] of [['w', 'Coffee tour'], ['x', 'Museum']]) {
      store.put('ideas', { ...idea, id, kind: 'todo', name });
      store.put('votes', { id: `${id}:a`, ideaId: id, personId: 'a', choice: 'love' });
    }
  });
  await user.click(button('Fill the gaps from our votes'));
  expect(screen.getByText("Didn't fit: Museum.")).toBeTruthy();
  expect(store.get().dayPlans).toEqual([]);
  await user.click(button('Use this plan'));
  await user.click(button('Ana'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Coffee tour', date: '2027-05-29', ideaId: 'w' }]);
  await user.click(button('Undo'));
  expect(store.get().dayPlans).toEqual([]);
});

test('the calendar opens a day hour by hour, and adds a plan at the hour tapped', async () => {
  const { user, store } = open('trip');
  await user.click(screen.getByRole('button', { name: /^Saturday 29 May\. Arusha/ }));
  await user.click(button('Add a plan at 09:00'));
  await type('What are we doing?', 'Market');
  await user.click(button('Add plan'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Market', date: '2027-05-29', time: '09:00' }]);
  await user.click(button('Day after'));
  expect(screen.getByRole('heading', { name: /Sun 30 May/ })).toBeTruthy();
});

test('today starts with what is next, and leaves out what is over', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 15), toFake: ['Date'] });
  const { user, store } = open('home');
  await act(async () => {
    store.put('dayPlans', { id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail' });
    store.put('dayPlans', { id: 'd2', date: '2027-06-04', time: '09:00', title: 'Swim' });
    store.put('dayPlans', { id: 'd3', date: '2027-06-04', time: '14:30', title: 'Market' });
  });
  // The place saved in January no longer counts: the trip has moved on to Zanzibar.
  expect(title()).toContain('Zanzibar');
  expect(screen.getByRole('link', { name: /^Directions to Market/ })).toBeTruthy();
  expect(screen.getByRole('button', { name: /Dhow sail/ })).toBeTruthy();
  expect(screen.queryByText('Swim')).toBeNull();
  await user.click(button('Tomorrow'));
  expect(screen.getByRole('heading', { name: 'Nothing planned' })).toBeTruthy();
});

test('the week shows every plan, and opens a day on Home', async () => {
  const { user, store } = open('week');
  await act(async () => void store.put('dayPlans', { id: 'd1', date: '2027-05-31', time: '06:00', title: 'Game drive' }));
  expect(screen.getByRole('heading', { name: '28 May to 3 June' })).toBeTruthy();
  await user.click(screen.getByRole('button', { name: /Game drive/ }));
  expect(screen.getByRole('link', { name: 'Directions in Google Maps' }).getAttribute('href')).toContain('Game%20drive%2C%20Serengeti');
  await user.click(button('Close'));
  expect(screen.getByRole('link', { name: /^Mon 31 May/ }).getAttribute('href')).toBe('#home/2027-05-31');
  await goTo('home/2027-05-31');
  expect(screen.getByText('In Serengeti')).toBeTruthy();
});

test('typing the name of one of our places links the plan to it', async () => {
  const { user, store } = open('week');
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(button('Add a plan'));
  await user.click(button('Coffee tour'));
  await user.click(button('Add plan'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Coffee tour', date: '2027-05-28', ideaId: 'i1' }]);
});

test('the calendar warns about a meal whose kitchen nobody has confirmed', async () => {
  const { user, store } = open('trip');
  await act(async () => void store.put('meals', { id: '2027-05-29:dinner', date: '2027-05-29', slot: 'dinner', title: 'Night market', ideaId: '', chosenBy: '' }));
  await user.click(screen.getByRole('button', { name: /^Saturday 29 May.*Kitchen not confirmed for gluten/ }));
  expect(screen.getByRole('button', { name: /Night market.*Kitchen not confirmed/ })).toBeTruthy();
});

test('a place reported unsafe says so, and the gluten filter leaves it out', async () => {
  const { user, store } = open();
  await user.click(button('Suggest a place'));
  await sayWho(user, 'Ana');
  await user.click(button('See suggestions for Arusha'));
  expect(screen.getByText('Not safe: shared fryer or prep')).toBeTruthy();
  await user.click(button("Add George's Tavern"));
  expect(store.get().ideas[0].gluten).toMatchObject({ level: 'unsafe', note: expect.stringContaining('flour') });
  await user.click(within(screen.getByRole('dialog')).getByRole('checkbox', { name: 'Gluten-free only' }));
  expect(within(screen.getByRole('dialog')).queryByText("George's Tavern")).toBeNull();
  expect(within(screen.getByRole('dialog')).getByText('Five Chutneys')).toBeTruthy();
});
