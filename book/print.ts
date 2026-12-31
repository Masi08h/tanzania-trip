/**
 * `npm run book` prints the guide book to public/guide, for the download page to add the photos to.
 * It uses the Chrome on this computer, or the one at CHROME.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { PDFDocument } from 'pdf-lib';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import type { PhotoPlace, PrintedGuide } from './download/photoPlaces';

const TO = 'public/guide';
/** Paper is measured in points, 72 to an inch. Screens have 96 pixels to an inch. */
const POINTS = 72 / 96;

const server = await createServer({ logLevel: 'warn' });
await server.listen();
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : { channel: 'chrome' });
try {
  const view = await browser.newPage({ viewport: { width: 816, height: 1056 } });
  const failed = new Promise<never>((_, reject) => { view.on('pageerror', reject); });
  await view.goto(`${server.resolvedUrls!.local[0]}book/index.html`);
  await Promise.race([view.waitForSelector('[data-ready]'), failed]);
  await view.evaluate(() => document.fonts.ready);

  /** Anything that runs into the bottom margin would be cut off or cover the page number. */
  const tooLong = await view.evaluate(() => [...document.querySelectorAll('.page')].flatMap((page, index) => {
    const end = page.getBoundingClientRect().bottom - (page.querySelector('footer') ? 58 : 0);
    const over = Math.max(...[...page.querySelectorAll(':not(.sheet, footer, footer *, svg *)')].map((part) => part.getBoundingClientRect().bottom)) - end;
    return over > 1 ? [`page ${index + 1} by ${Math.ceil(over)} pixels`] : [];
  }));
  if (tooLong.length > 0) throw new Error(`Too much on ${tooLong.join(', ')}`);

  const photos: PhotoPlace[] = await view.evaluate((points) => {
    const pages = [...document.querySelectorAll('.page')];
    const rounded = (value: number) => Math.round(value * points * 100) / 100;
    const glassOn = (page: Element) => {
      const sheet = page.querySelector('.sheet')!;
      return { y: rounded(sheet.getBoundingClientRect().top - page.getBoundingClientRect().top), corner: rounded(parseFloat(getComputedStyle(sheet).borderTopLeftRadius)) };
    };
    return [...document.querySelectorAll<HTMLElement>('[data-photo]')].map((spot) => {
      const page = spot.closest('.page')!;
      const [box, edge] = [spot.getBoundingClientRect(), page.getBoundingClientRect()];
      const inPoints = { x: box.left - edge.left, y: box.top - edge.top, width: box.width, height: box.height, corner: parseFloat(getComputedStyle(spot).borderRadius) || 0 };
      const [x, y, width, height, corner] = Object.values(inPoints).map(rounded);
      return { page: pages.indexOf(page), link: spot.dataset.photo!, x, y, width, height, corner, ...('strip' in spot.dataset && { isStrip: true, glass: glassOn(page) }) };
    });
  }, POINTS);

  await mkdir(TO, { recursive: true });
  const printed = await PDFDocument.load(await view.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true, outline: true }));
  printed.setTitle('Tanzania guide', { showInWindowTitleBar: true });
  await writeFile(`${TO}/pages.pdf`, await printed.save()); // a third smaller than Chrome makes it
  const guide: PrintedGuide = { pages: await view.locator('.page').count(), photos };
  await writeFile(`${TO}/photos.json`, `${JSON.stringify(guide)}\n`);
  console.log(`${guide.pages} pages, ${photos.length} photos`);
} finally {
  await browser.close();
  await server.close();
}
