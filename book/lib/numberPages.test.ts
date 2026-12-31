import { expect, test } from 'vitest';
import { numberPages } from './numberPages';

test('pages count on from chapter to chapter, and an opener is a page too', () => {
  const block = (id: string) => ({ id, height: 60 });
  const { chapters, numbers, next } = numberPages([
    { id: 'north', hasOpener: true, blocks: () => [block('lake'), block('hill')] },
    { id: 'index', hasOpener: false, blocks: () => [block('names')] },
  ], 100, 4);
  expect(chapters.map(({ id, first, pages }) => [id, first, pages.length])).toEqual([['north', 5, 2], ['index', 7, 1]]);
  expect(Object.fromEntries(numbers)).toEqual({ north: 4, lake: 5, hill: 6, names: 7 });
  expect(next).toBe(8);
});
