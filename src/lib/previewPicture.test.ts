import { afterEach, expect, test, vi } from 'vitest';
import { onRequestGet } from '../../functions/picture/[place]';
import { suggestions } from '../data/suggestions';
import { previewPicture } from './previewPicture';
import { slugOf } from './slug';

const page = 'https://cafe.example/menu/';
const find = (html: string) => previewPicture(html, page);

test('finds the picture a page offers for previews, however it is written', () => {
  expect(find('<meta property="og:image" content="https://cafe.example/a.jpg">')).toBe('https://cafe.example/a.jpg');
  expect(find("<META content='https://cafe.example/a.jpg' property='og:image' />")).toBe('https://cafe.example/a.jpg');
  expect(find('<meta name=twitter:image content=https://cafe.example/b.jpg>')).toBe('https://cafe.example/b.jpg');
  expect(find('<link rel="image_src" href="https://cafe.example/c.jpg">')).toBe('https://cafe.example/c.jpg');
});

test('gives a full and secure address', () => {
  expect(find('<meta property="og:image" content="../photos/a.jpg?w=1&amp;h=2">')).toBe('https://cafe.example/photos/a.jpg?w=1&h=2');
  expect(find('<meta property="og:image" content="http://cafe.example/a.jpg">')).toBe('https://cafe.example/a.jpg');
});

test('skips what is no use, and prefers the main one', () => {
  expect(find('<meta name="twitter:image" content="/small.jpg"><meta property="og:image" content="/big.jpg">')).toBe('https://cafe.example/big.jpg');
  expect(find('<meta property="og:image" content=""><meta name="twitter:image" content="/b.jpg">')).toBe('https://cafe.example/b.jpg');
  expect(find('<meta property="og:image" content="data:image/png;base64,AAAA">')).toBeUndefined();
  expect(find('<meta property="og:image:width" content="1200"><p>og:image</p>')).toBeUndefined();
  expect(find('')).toBeUndefined();
});

const { name, website } = suggestions.flatMap(({ items }) => items).find((item) => item.website)!;
const ask = vi.fn<typeof fetch>();
/** What Cloudflare answers for /picture/<place>. */
const visit = (place: string) => { vi.stubGlobal('fetch', ask); return onRequestGet({ params: { place } }); };
afterEach(() => { vi.unstubAllGlobals(); ask.mockReset(); });

test("its address sends the browser on to the picture on the place's own website", async () => {
  ask.mockResolvedValue(new Response('<meta property="og:image" content="https://cafe.example/a.jpg">'));
  const reply = await visit(slugOf(name));
  expect([reply.status, reply.headers.get('Location')]).toEqual([302, 'https://cafe.example/a.jpg']);
  expect(ask.mock.calls[0][0]).toBe(website);
});

test('it only looks at the websites in our own list', async () => {
  expect((await visit('somewhere-else')).status).toBe(404);
  expect((await visit('https://example.com')).status).toBe(404);
  expect(ask).not.toHaveBeenCalled();
});

test('it says there is none when the website is down, or offers none', async () => {
  ask.mockRejectedValueOnce(new Error('down')).mockResolvedValueOnce(new Response('', { status: 500 })).mockResolvedValueOnce(new Response('<p>Hello</p>'));
  for (let time = 0; time < 3; time++) expect((await visit(slugOf(name))).status).toBe(404);
});
