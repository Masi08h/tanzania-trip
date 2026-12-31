import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { loadPhotos } from './loadPhotos';

const photo = () => new Response('photo');
/** Runs to the end without really waiting. */
async function load(links: string[]) {
  const loaded: Record<string, boolean> = {};
  const breaks: boolean[] = [];
  const done = loadPhotos(links, { onPhoto: async (link, picture) => { loaded[link] = Boolean(picture); }, onBreak: (isOnBreak) => breaks.push(isOnBreak) });
  await vi.runAllTimersAsync();
  await done;
  return { loaded, breaks };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal('createImageBitmap', async () => ({ width: 1, height: 1 }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

test('every photo is loaded once, and one that\'s gone is passed on without a picture', async () => {
  const ask = vi.fn(async (link: string) => (link === 'gone' ? new Response(null, { status: 404 }) : photo()));
  vi.stubGlobal('fetch', ask);
  expect((await load(['a', 'gone', 'b'])).loaded).toEqual({ a: true, gone: false, b: true });
  expect(ask).toHaveBeenCalledTimes(3);
});

test('when Wikimedia refuses, everything takes a break and then carries on', async () => {
  let refusals = 3;
  vi.stubGlobal('fetch', vi.fn(async () => (refusals-- > 0 ? new Response(null, { status: 429 }) : photo())));
  const { loaded, breaks } = await load(['a', 'b', 'c']);
  expect(loaded).toEqual({ a: true, b: true, c: true });
  expect(breaks.at(-1)).toBe(false);
});

test('it gives up after a few breaks in a row, and says which photos are missing', async () => {
  const ask = vi.fn(async () => { throw new TypeError('Failed to fetch'); });
  vi.stubGlobal('fetch', ask);
  expect((await load(['a', 'b', 'c'])).loaded).toEqual({ a: false, b: false, c: false });
  expect(ask.mock.calls.length).toBeLessThan(12);
});
