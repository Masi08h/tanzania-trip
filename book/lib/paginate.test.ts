import { expect, test } from 'vitest';
import { paginate, paginateWell, type Block } from './paginate';

const full = (id: string, height: number): Block => ({ id, height });
const half = (id: string, height: number): Block => ({ id, height, half: true });
const heading = (block: Block): Block => ({ ...block, heading: true });

test('blocks fill a page in order, and the next one starts when they no longer fit', () => {
  expect(paginate([full('a', 60), full('b', 30), full('c', 20)], 100)).toEqual([
    { rows: [[['a']], [['b']]], spare: 10 },
    { rows: [[['c']]], spare: 80 },
  ]);
});

test('half-width blocks share two columns that end about level, read down the left one first', () => {
  expect(paginate([half('a', 40), half('b', 20), half('c', 30), half('d', 30)], 100)[0]).toEqual({ rows: [[['a', 'b'], ['c', 'd']]], spare: 40 });
});

test('columns carry on over the page', () => {
  const pages = paginate([full('a', 50), half('b', 40), half('c', 40), half('d', 40)], 100);
  expect(pages.map(({ rows }) => rows)).toEqual([[[['a']], [['b'], ['c']]], [[['d'], []]]]);
});

test('a heading stays with what follows it, at the end of a page and of a column', () => {
  expect(paginate([full('a', 70), heading(full('b', 20)), full('c', 20)], 100)[1].rows).toEqual([[['b']], [['c']]]);
  expect(paginate([full('a', 70), heading(full('b', 10)), heading(half('c', 10)), half('d', 20)], 100)[1].rows).toEqual([[['b']], [['c', 'd'], []]]);
  const columns = paginate([half('a', 40), heading(half('b', 10)), half('c', 30), half('d', 10)], 100)[0].rows[0];
  expect(columns).toEqual([['a'], ['b', 'c', 'd']]);
});

test('something taller than a page is an error, so it can\'t go missing', () => {
  expect(() => paginate([full('a', 120)], 100)).toThrow('taller than a page');
});

test('photos get a little shorter when that saves a page, and no more than it takes', () => {
  const withWords = (shorter: number) => [full('photo', 100 - shorter), full('words', 30)];
  expect(paginateWell(withWords, 100)).toMatchObject({ shorter: 48, pages: [{ spare: 18 }] });
  expect(paginateWell((shorter) => [full('photo', 100 - shorter)], 100).shorter).toBe(0);
});
