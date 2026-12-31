import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { sampleTrip } from '../data/sampleTrip';
import { suggestions } from '../data/suggestions';
import { keepPhotos, photosFor } from './keepPhotos';

const links = ['https://upload.wikimedia.org/500px-a.jpg', 'https://upload.wikimedia.org/500px-b.jpg', 'https://upload.wikimedia.org/500px-c.jpg'];
const saved = new Map<string, Response>();
const ask = vi.fn<(link: string) => Promise<Response>>();
const keep = (isDone = () => false) => keepPhotos(links, isDone, 0);

beforeEach(() => {
  saved.clear();
  localStorage.clear();
  ask.mockReset().mockImplementation(async () => new Response('picture'));
  vi.stubGlobal('fetch', ask);
  vi.stubGlobal('caches', { open: async () => ({ match: async (link: string) => saved.get(link), put: async (link: string, reply: Response) => void saved.set(link, reply) }) });
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

test('saves each picture once, one after another', async () => {
  let open = 0;
  ask.mockImplementation(async () => { expect(++open).toBe(1); await Promise.resolve(); open--; return new Response('picture'); });
  await keep();
  await keep();
  expect([...saved.keys()]).toEqual(links);
  expect(ask).toHaveBeenCalledTimes(3);
});

test('stops for the day when it is asked to, and keeps what it has', async () => {
  ask.mockResolvedValueOnce(new Response('picture')).mockResolvedValueOnce(new Response('', { status: 429 }));
  await keep();
  await keep();
  expect([...saved.keys()]).toEqual(links.slice(0, 1));
  expect(ask).toHaveBeenCalledTimes(2);
  // Another day it carries on.
  localStorage.setItem('tanzania-trip/photos-paused', '2020-01-01');
  await keep();
  expect(saved.size).toBe(3);
});

test('stops without internet, or once the route has changed', async () => {
  ask.mockRejectedValue(new TypeError('no internet'));
  await keep();
  expect(ask).toHaveBeenCalledTimes(1);
  await keep(() => true);
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
  await keep();
  expect(ask).toHaveBeenCalledTimes(1);
  expect(saved.size).toBe(0);
});

test('only wants small pictures of places on our route, each once', () => {
  const wanted = photosFor(sampleTrip.stops);
  const all = new Set(suggestions.flatMap(({ items }) => items).flatMap(({ photo }) => photo?.link ?? []));
  expect(new Set(wanted).size).toBe(wanted.length);
  expect(wanted.length).toBeLessThan(all.size);
  for (const link of wanted) expect(link).toContain('/500px-');
});
