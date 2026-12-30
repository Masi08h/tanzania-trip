import { emptyTrip } from '../data/sampleTrip';
import type { SyncStatus } from '../state/AccountContext';
import { applyChanges, type Change, type TripStore } from '../state/tripStore';

/** The shared database, as far as syncing cares. */
export interface Remote {
  /** Every item, as changes that add it. */
  fetchAll(): Promise<Change[]>;
  /** 'retry' means there's no connection right now. 'refused' means it will never be accepted. */
  send(change: Change): Promise<'sent' | 'retry' | 'refused'>;
  /** Calls `onConnect` each time the live connection opens, including after a drop. */
  listen(events: { onChange: (change: Change) => void; onConnect: () => void }): () => void;
}

/** Unsent changes, kept on the device so closing the app doesn't lose them. */
export interface OutboxStorage {
  load(): Change[];
  save(changes: Change[]): void;
}

export interface SyncState {
  status: SyncStatus;
  /** True once the family's trip has been fetched. */
  loaded: boolean;
}

const RETRY_AFTER = 10_000;
const REFUSED_SHOWN_FOR = 8_000;
const keyOf = ({ collection, id }: Change) => `${collection}/${id}`;

/**
 * Keeps this device and the shared database the same.
 * Changes show here at once, wait in the outbox until they're sent, and the last change to an item wins.
 */
export function createSync(remote: Remote, outboxStorage: OutboxStorage) {
  const outbox = new Map(outboxStorage.load().map((change) => [keyOf(change), change]));
  const listeners = new Set<() => void>();
  let state: SyncState = { status: 'ok', loaded: false };
  let store: TripStore;
  let sending = false;
  let fetching = false;
  /** Goes up with every change, to notice one that arrives during a fetch. */
  let activity = 0;
  let retry: ReturnType<typeof setTimeout> | undefined;

  function setState(next: Partial<SyncState>) {
    state = { ...state, ...next };
    listeners.forEach((listener) => listener());
  }
  const saveOutbox = () => outboxStorage.save([...outbox.values()]);

  /** Sends what's waiting, oldest first. */
  async function send() {
    if (sending) return;
    sending = true;
    clearTimeout(retry);
    let result: Awaited<ReturnType<Remote['send']>> = 'sent';
    let refused = false;
    while (outbox.size) {
      const [key, change] = outbox.entries().next().value!;
      result = await remote.send(change);
      if (result === 'retry') break;
      if (result === 'refused') refused = true;
      // It may have been changed again while sending. If so, the newer one still has to go.
      if (outbox.get(key) === change) outbox.delete(key);
      activity++;
      saveOutbox();
    }
    sending = false;
    if (result === 'retry') {
      setState({ status: 'waiting' });
      retry = setTimeout(send, RETRY_AFTER);
    } else {
      setState({ status: refused ? 'refused' : 'ok' });
    }
    if (refused) {
      setTimeout(() => { if (state.status === 'refused') setState({ status: 'ok' }); }, REFUSED_SHOWN_FOR);
      void fetchTrip();
    }
  }

  /** Replaces the trip with the shared one, plus anything not sent yet. */
  async function fetchTrip() {
    if (fetching) return;
    fetching = true;
    try {
      let items: Change[];
      let before: number;
      do {
        before = activity;
        items = await remote.fetchAll();
      } while (before !== activity);
      store.replace(applyChanges(applyChanges(emptyTrip, items), [...outbox.values()]));
      setState({ loaded: true });
    } catch {
      // No connection. The saved trip stays on screen, and reconnecting fetches again.
    } finally {
      fetching = false;
    }
  }

  const refresh = () => { void send(); void fetchTrip(); };
  const refreshIfVisible = () => { if (document.visibilityState === 'visible') refresh(); };

  return {
    getState: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    /** Give this to the store as `onChange`. */
    queue(changes: Change[]) {
      for (const { collection, id, item } of changes) {
        const change = { collection, id, item };
        outbox.delete(keyOf(change)); // so it goes to the back
        outbox.set(keyOf(change), change);
      }
      activity++;
      saveOutbox();
      void send();
    },
    start(tripStore: TripStore) {
      store = tripStore;
      const stopListening = remote.listen({
        onConnect: refresh,
        onChange(change) {
          activity++;
          if (!outbox.has(keyOf(change))) store.receive([change]);
        },
      });
      refresh();
      window.addEventListener('online', refresh);
      document.addEventListener('visibilitychange', refreshIfVisible);
      return () => {
        stopListening();
        clearTimeout(retry);
        window.removeEventListener('online', refresh);
        document.removeEventListener('visibilitychange', refreshIfVisible);
      };
    },
  };
}
