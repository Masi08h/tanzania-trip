import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, test, vi } from 'vitest';
import type { Idea } from '../data/types';
import { createTripStore } from '../state/tripStore';
import { TripProvider } from '../state/TripContext';
import { App } from './App';

afterEach(() => void vi.useRealTimers());

const idea: Idea = { id: 'i1', stopId: 's1', kind: 'food', name: 'Spice cafe', note: '', price: '', link: '', addedBy: '' };

function open(page = 'places') {
  window.location.hash = `#${page}`;
  localStorage.clear();
  const store = createTripStore({ storage: { load: () => null, save: () => {} } });
  render(<TripProvider store={store}><App /></TripProvider>);
  return { store, user: userEvent.setup() };
}
const button = (name: string) => screen.getByRole('button', { name });
const type = (label: string, text: string) => userEvent.type(screen.getByLabelText(label), text);

test('opens on Places and moves between pages', async () => {
  open('');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Places');
  await goTo('plan');
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Plan');
  expect(screen.getByRole('link', { name: 'Plan' }).getAttribute('aria-current')).toBe('page');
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
  await user.click(button('Suggest a place'));
  await sayWho(user, 'Ana');
  await user.click(button('Add place'));
  expect(screen.getByRole('alert').textContent).toBe('Type a name first.');
  await type('Name', 'Coffee tour');
  await user.click(button('Things to do'));
  await user.click(button('Add place'));
  expect(store.get().ideas[0]).toMatchObject({ name: 'Coffee tour', kind: 'todo', stopId: 's1', addedBy: store.get().people[0].id });
  await user.click(button('Undo'));
  expect(store.get().ideas).toEqual([]);
});

test('votes once per person, and taking a vote back works', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Love Spice cafe, 0 votes'));
  await sayWho(user, 'Ana');
  expect(button('Love Spice cafe, 1 vote').getAttribute('aria-pressed')).toBe('true');
  await goTo('family');
  await user.click(button('Change'));
  await type('Someone else', 'Ben');
  await user.click(button('Continue'));
  await goTo('places');
  await user.click(button('Love Spice cafe, 1 vote'));
  expect(screen.getByText('Ana and Ben love it.')).toBeTruthy();
  await user.click(button('Love Spice cafe, 2 votes'));
  expect(button('Love Spice cafe, 1 vote').getAttribute('aria-pressed')).toBe('false');
});

test('adds a thing to do to a day', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(screen.getByRole('button', { name: /^Coffee tour/ }));
  await user.click(button('Add to the plan'));
  await user.click(button('Add to this day'));
  expect(store.get().dayPlans.at(-1)).toMatchObject({ title: 'Coffee tour', date: '2027-05-28', ideaId: 'i1' });
  expect(screen.getByText('28 May')).toBeTruthy();
});

test('chooses dinner from the food ideas, then clears it', async () => {
  const { user, store } = open('plan');
  await act(async () => void store.put('ideas', idea));
  await user.click(button('Pick dinner for Fri 28 May'));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-28:dinner', title: 'Spice cafe', ideaId: 'i1' }]);
  expect(screen.getByText('Picked by Ana')).toBeTruthy();
  await user.click(button('Change dinner for Fri 28 May'));
  await user.click(button('Clear dinner'));
  expect(button('Pick dinner for Fri 28 May')).toBeTruthy();
});

test('removes the sample but keeps what we added or changed', async () => {
  const { user, store } = open('plan');
  store.put('ideas', idea);
  store.put('stops', { ...store.get().stops[0], leave: '2027-05-31' });
  await user.click(await screen.findByRole('button', { name: 'Remove the sample' }));
  expect(store.get().stops.map((stop) => stop.name)).toEqual(['Arusha']);
  expect(store.get().ideas).toHaveLength(1);
  expect(screen.queryByRole('button', { name: 'Remove the sample' })).toBeNull();
});

test('rejects a stop that ends before it starts', async () => {
  const { user, store } = open('plan');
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
  await user.click(button('Things to do'));
  await user.click(button('Add Shanga workshop'));
  expect(store.get().ideas).toMatchObject([{ name: 'Shanga workshop', kind: 'todo', stopId: 's1', addedBy: store.get().people[0].id }]);
  await user.click(button('Remove Shanga workshop'));
  expect(store.get().ideas).toEqual([]);
});

test('picks a suggestion for lunch, and Undo removes the place too', async () => {
  const { user, store } = open('plan');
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

test('chooses a food idea for lunch from Places', async () => {
  const { user, store } = open();
  await act(async () => void store.put('ideas', idea));
  await user.click(screen.getByRole('button', { name: /^Spice cafe/ }));
  await user.click(button('Add to the plan'));
  await userEvent.selectOptions(screen.getByLabelText('Day'), '2027-05-29');
  await user.click(button('Lunch'));
  await user.click(button('Add to this day'));
  await sayWho(user, 'Ana');
  expect(store.get().meals).toMatchObject([{ id: '2027-05-29:lunch', ideaId: 'i1', chosenBy: store.get().people[0].id }]);
  expect(screen.getByText('Lunch, 29 May')).toBeTruthy();
});

test('opens the details of a chosen meal from Plan', async () => {
  const { user, store } = open('plan');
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
  await user.click(button('Mark as visited'));
  expect(store.get().ideas[0].done).toBe(true);
  expect(screen.getByText('Visited (1)')).toBeTruthy();
  await user.click(button('Undo'));
  expect(button('Love Spice cafe, 0 votes')).toBeTruthy();
});

test('a longer stop moves the ones after it, unless we say not to', async () => {
  const { user, store } = open('plan');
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
  const { user, store } = open('plan');
  await act(async () => void store.put('ideas', { ...idea, kind: 'todo', name: 'Coffee tour' }));
  await user.click(screen.getAllByRole('button', { name: 'Add Coffee tour to this day' })[0]);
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
  const { store } = open('plan');
  const warnings = () => screen.queryAllByText('Kitchen not confirmed for gluten').length;
  await act(async () => {
    store.put('ideas', idea);
    store.put('meals', { id: '2027-05-28:dinner', date: '2027-05-28', slot: 'dinner', title: 'Spice cafe', ideaId: 'i1', chosenBy: '' });
  });
  expect(warnings()).toBe(1);
  await act(async () => void store.put('ideas', { ...idea, gluten: { level: 'kitchen', by: '', date: '2027-01-01' } }));
  expect(warnings()).toBe(0);
});

test('plans our days from the votes, and one Undo removes it all', async () => {
  const { user, store } = open('plan');
  await act(async () => {
    store.put('people', { id: 'a', name: 'Ana' });
    for (const [id, name] of [['w', 'Coffee tour'], ['x', 'Museum']]) {
      store.put('ideas', { ...idea, id, kind: 'todo', name });
      store.put('votes', { id: `${id}:a`, ideaId: id, personId: 'a', choice: 'love' });
    }
  });
  await user.click(button('Plan our days'));
  expect(screen.getByText("Didn't fit: Museum.")).toBeTruthy();
  expect(store.get().dayPlans).toEqual([]);
  await user.click(button('Use this plan'));
  await user.click(button('Ana'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Coffee tour', date: '2027-05-29', ideaId: 'w' }]);
  await user.click(button('Undo'));
  expect(store.get().dayPlans).toEqual([]);
});

test('the calendar opens a day hour by hour, and adds a plan at the hour tapped', async () => {
  const { user, store } = open('plan');
  await user.click(button('Show calendar'));
  await user.click(screen.getByRole('button', { name: /^Saturday 29 May\. Arusha/ }));
  await user.click(button('Add a plan at 09:00'));
  await type('What are we doing?', 'Market');
  await user.click(button('Add plan'));
  expect(store.get().dayPlans).toMatchObject([{ title: 'Market', date: '2027-05-29', time: '09:00' }]);
  await user.click(button('Day after'));
  expect(screen.getByRole('heading', { name: /Sun 30 May/ })).toBeTruthy();
});

test('Now appears from the day before we leave, and shows what is next', async () => {
  const at = (day: number, hour: number) => vi.useFakeTimers({ now: new Date(2027, day > 20 ? 4 : 5, day, hour), toFake: ['Date'] });
  at(26, 12);
  open('');
  expect(screen.queryByRole('link', { name: 'Now' })).toBeNull();
  cleanup();

  at(4, 12);
  const { user, store } = open('');
  await act(async () => {
    store.put('people', { id: 'a', name: 'Ana' });
    store.put('dayPlans', { id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail' });
  });
  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Now');
  const next = within(screen.getByRole('heading', { name: 'Next' }).closest('section')!);
  expect(next.getByText('Dhow sail')).toBeTruthy();
  await user.click(next.getByRole('button', { name: 'Not coming' }));
  await user.click(button('Ana'));
  expect(next.getByText('Going: nobody. Not coming: Ana.')).toBeTruthy();
  expect(button('Pick dinner')).toBeTruthy();
});

test('the calendar warns about a meal whose kitchen nobody has confirmed', async () => {
  const { user, store } = open('plan');
  await act(async () => void store.put('meals', { id: '2027-05-29:dinner', date: '2027-05-29', slot: 'dinner', title: 'Night market', ideaId: '', chosenBy: '' }));
  await user.click(button('Show calendar'));
  await user.click(screen.getByRole('button', { name: /^Saturday 29 May.*Kitchen not confirmed for gluten/ }));
  expect(screen.getByRole('button', { name: /Night market.*Kitchen not confirmed/ })).toBeTruthy();
});

test('Now shows directions to what is next, and only what comes after it below', async () => {
  vi.useFakeTimers({ now: new Date(2027, 5, 4, 15), toFake: ['Date'] });
  const { store } = open('');
  await act(async () => {
    store.put('ideas', { ...idea, stopId: 's3', kind: 'todo', name: 'Dhow sail', lat: -6.1, lng: 39.2 });
    store.put('dayPlans', { id: 'd1', date: '2027-06-04', time: '16:30', title: 'Dhow sail', ideaId: 'i1' });
    store.put('dayPlans', { id: 'd2', date: '2027-06-04', time: '09:00', title: 'Swim' });
    store.put('dayPlans', { id: 'd3', date: '2027-06-04', time: '21:00', title: 'Stargazing' });
  });
  expect(screen.getByRole('link', { name: 'Directions' }).getAttribute('href')).toContain('destination=-6.1,39.2');
  expect(screen.getAllByText('Dhow sail')).toHaveLength(1);
  expect(screen.queryByText('Swim')).toBeNull();
  expect(screen.getByText('Stargazing')).toBeTruthy();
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
