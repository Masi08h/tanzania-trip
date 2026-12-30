import { expect, test } from 'vitest';
import { groupNearby } from './clusters';

test('things that would overlap share a group, and the rest stay apart', () => {
  const spots = [{ x: 0, y: 0, name: 'a' }, { x: 100, y: 0, name: 'b' }, { x: 10, y: 10, name: 'c' }];
  expect(groupNearby(spots, 40).map((group) => group.map(({ name }) => name))).toEqual([['a', 'c'], ['b']]);
  expect(groupNearby(spots, 5)).toHaveLength(3);
  expect(groupNearby([], 40)).toEqual([]);
});
