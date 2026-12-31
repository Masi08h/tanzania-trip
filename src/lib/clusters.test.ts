import { expect, test } from 'vitest';
import type { Position } from '../data/types';
import { comesApart, groupNearby } from './clusters';

test('things that would overlap share a group, and the rest stay apart', () => {
  const spots = [{ x: 0, y: 0, name: 'a' }, { x: 100, y: 0, name: 'b' }, { x: 10, y: 10, name: 'c' }];
  expect(groupNearby(spots, 40).map((group) => group.map(({ name }) => name))).toEqual([['a', 'c'], ['b']]);
  expect(groupNearby(spots, 5)).toHaveLength(3);
  expect(groupNearby([], 40)).toEqual([]);
});

test('going closer is only worth it when most of a group is not on one spot', () => {
  const town: Position = [-3.37, 36.69];
  const [museum, cafe, market]: Position[] = [[-3.371, 36.69], [-3.372, 36.69], [-3.373, 36.69]];
  expect(comesApart([museum, cafe])).toBe(true);
  expect(comesApart([town, town, museum, cafe, market])).toBe(true);
  expect(comesApart([town, town, town, museum, cafe])).toBe(false);
  expect(comesApart([town, town])).toBe(false);
});
