import { suggestions } from '../../src/data/suggestions';
import { previewPicture } from '../../src/lib/previewPicture';
import { slugOf } from '../../src/lib/slug';

/*
 * Cloudflare runs this for /picture/<place>. It finds the picture a place's own website offers for link previews and
 * sends the browser there, because a browser can't read other websites itself. It only ever looks at the websites in
 * our own list, and it doesn't keep or pass on any picture.
 */

/** How long a phone may remember the answer, in seconds. */
const DAY = 24 * 60 * 60;
/** How long to wait for a slow website, in milliseconds. */
const PATIENCE = 6000;

const websites = new Map(suggestions.flatMap(({ items }) => items).flatMap(({ name, website }): [string, string][] => (website ? [[slugOf(name), website]] : [])));

async function pictureOn(website: string): Promise<string | undefined> {
  try {
    const page = await fetch(website, {
      headers: { Accept: 'text/html', 'User-Agent': 'TanzaniaTrip link preview (+https://tanzania-trip.pages.dev)' },
      signal: AbortSignal.timeout(PATIENCE),
    });
    return page.ok ? previewPicture(await page.text(), page.url || website) : undefined;
  } catch {
    return undefined;
  }
}

export async function onRequestGet({ params }: { params: { place: string } }): Promise<Response> {
  const website = websites.get(params.place);
  const picture = website && await pictureOn(website);
  const headers = { 'Cache-Control': `public, max-age=${DAY}` };
  return picture ? new Response(null, { status: 302, headers: { ...headers, Location: picture } }) : new Response('No picture', { status: 404, headers });
}
