import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { emptyTrip } from '../data/sampleTrip';
import type { Idea } from '../data/types';
import { createTripStore, type Change } from '../state/tripStore';
import { createSync, type Remote } from './sync';

/** A pretend shared database that several devices can connect to. */
function createServer() {
  const rows = new Map<string, Change>();
  const devices = new Set<(change: Change) => void>();
  return {
    rows,
    put(change: Change) {
      const key = `${change.collection}/${change.id}`;
      if (change.item) rows.set(key, change);
      else rows.delete(key);
      devices.forEach((tell) => tell(change));
    },
    devices,
  };
}

function createDevice(server: ReturnType<typeof createServer>, saved: Change[] = []) {
  const net = { online: true, refuse: false, connect: () => {}, beforeFetchReturns: async () => {} };
  let outbox = saved;
  const remote: Remote = {
    async fetchAll() {
      if (!net.online) throw new Error('offline');
      const items = [...server.rows.values()];
      await net.beforeFetchReturns();
      return items;
    },
    async send(change) {
      if (!net.online) return 'retry';
      if (net.refuse) return 'refused';
      server.put(change);
      return 'sent';
    },
    listen({ onChange, onConnect }) {
      const hear = (change: Change) => { if (net.online) onChange(change); };
      server.devices.add(hear);
      net.connect = onConnect;
      return () => void server.devices.delete(hear);
    },
  };
  const sync = createSync(remote, { load: () => outbox, save: (changes) => { outbox = changes; } });
  const store = createTripStore({ storage: { load: () => null, save: () => {} }, start: emptyTrip, onChange: sync.queue });
  const stop = sync.start(store);
  return { net, sync, store, stop, outbox: () => outbox, names: () => store.get().ideas.map((idea) => idea.name) };
}

const idea = (id: string, name = id): Idea => ({ id, stopId: 's1', kind: 'food', name, note: '', price: '', link: '', addedBy: 'a' });
const settle = () => vi.advanceTimersByTimeAsync(1);

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

test('a change on one phone shows on the other', async () => {
  const server = createServer();
  const [ana, ben] = [createDevice(server), createDevice(server)];
  await settle();
  const undo = ana.store.put('ideas', idea('Market'));
  await settle();
  expect(ben.names()).toEqual(['Market']);
  undo();
  await settle();
  expect(ben.names()).toEqual([]);
});

test('changes made without signal are kept and sent later', async () => {
  const server = createServer();
  const [ana, ben] = [createDevice(server), createDevice(server)];
  await settle();
  ana.net.online = false;
  ana.store.put('ideas', idea('Market'));
  await settle();
  expect(ana.names()).toEqual(['Market']);
  expect(ana.sync.getState().status).toBe('waiting');
  ben.store.put('ideas', idea('Beach'));
  await settle();

  ana.net.online = true;
  ana.net.connect();
  await settle();
  expect(ana.sync.getState().status).toBe('ok');
  expect(ana.names().sort()).toEqual(['Beach', 'Market']);
  expect(ben.names().sort()).toEqual(['Beach', 'Market']);
  expect(ana.outbox()).toEqual([]);
});

test('unsent changes survive closing the app', async () => {
  const server = createServer();
  const ana = createDevice(server);
  ana.net.online = false;
  ana.store.put('ideas', idea('Market'));
  await settle();
  ana.stop();
  const reopened = createDevice(server, ana.outbox());
  await settle();
  expect(reopened.names()).toEqual(['Market']);
  expect(server.rows.size).toBe(1);
});

test('it keeps trying on its own', async () => {
  const server = createServer();
  const ana = createDevice(server);
  await settle();
  ana.net.online = false;
  ana.store.put('ideas', idea('Market'));
  await settle();
  ana.net.online = true;
  await vi.advanceTimersByTimeAsync(10_000);
  expect(server.rows.size).toBe(1);
});

test('a refused change is undone and explained', async () => {
  const server = createServer();
  const ana = createDevice(server);
  await settle();
  ana.net.refuse = true;
  ana.store.put('ideas', idea('Market'));
  await settle();
  expect(ana.names()).toEqual([]);
  expect(ana.sync.getState().status).toBe('refused');
});

test('a change that arrives during a fetch is not lost', async () => {
  const server = createServer();
  const ana = createDevice(server);
  await settle();
  let once = true;
  ana.net.beforeFetchReturns = async () => {
    if (once) { once = false; server.put({ collection: 'ideas', id: 'late', item: idea('late', 'Late idea') }); }
  };
  ana.net.connect();
  await settle();
  expect(ana.names()).toEqual(['Late idea']);
});

test('things removed while away are removed here too', async () => {
  const server = createServer();
  const [ana, ben] = [createDevice(server), createDevice(server)];
  ana.store.put('ideas', idea('Market'));
  await settle();
  ben.net.online = false;
  ana.store.remove('ideas', 'Market');
  await settle();
  expect(ben.names()).toEqual(['Market']);
  ben.net.online = true;
  ben.net.connect();
  await settle();
  expect(ben.names()).toEqual([]);
});
