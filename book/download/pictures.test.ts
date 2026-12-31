import { expect, test } from 'vitest';
import { middlePart } from './pictures';

test('a photo is cut from its middle, as large as the box\'s shape allows', () => {
  expect(middlePart({ width: 900, height: 600 }, { width: 100, height: 100 })).toEqual({ x: 150, y: 0, width: 600, height: 600 });
  expect(middlePart({ width: 600, height: 900 }, { width: 200, height: 100 })).toEqual({ x: 0, y: 300, width: 600, height: 300 });
});
