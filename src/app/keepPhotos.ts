import { photoAt } from '../data/photos';
import type { Stop } from '../data/types';
import { localNow } from '../lib/dates';
import { placesAt } from '../lib/nearby';

/** Where vite.config.ts looks for a saved picture before asking for it again. */
const SAVED = 'place-photos';
const PAUSED = 'tanzania-trip/photos-paused';
/** How long to wait between pictures, in milliseconds. They come from someone else's free server, so there's no hurry. */
const REST = 3000;
const TOO_MANY = 429;

/** The small pictures of every place that goes with our stops, in the order we visit them. */
export const photosFor = (stops: Stop[]): string[] =>
  [...new Set(stops.flatMap((stop) => placesAt(stops, stop)).flatMap(({ photo }) => (photo ? [photoAt(photo, 500)] : [])))];

const today = () => localNow().date;
function isPaused() {
  try { return localStorage.getItem(PAUSED) === today(); } catch { return false; }
}
function pause() {
  try { localStorage.setItem(PAUSED, today()); } catch { /* it asks again next time, one picture at a time */ }
}

/**
 * Saves pictures on the phone for when there's no internet: one at a time, and none twice. If the server says that's
 * too many, it stops for the day. Without internet it stops as well, and carries on another time.
 */
export async function keepPhotos(links: string[], isDone: () => boolean, rest = REST) {
  if (isPaused()) return;
  const saved = await caches.open(SAVED);
  for (const link of links) {
    if (await saved.match(link, { ignoreVary: true })) continue;
    if (isDone() || !navigator.onLine) return;
    const reply = await fetch(link).catch(() => undefined);
    if (!reply) return;
    if (reply.status === TOO_MANY) return pause();
    if (reply.ok) await saved.put(link, reply);
    await new Promise((resolve) => setTimeout(resolve, rest));
  }
}
