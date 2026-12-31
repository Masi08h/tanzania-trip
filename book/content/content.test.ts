import { expect, test } from 'vitest';
import { regions } from './index';

const words = JSON.stringify(regions.map(({ photo: _, ...region }) => region));

test('no kitchen is called safe: only asking there can tell', () => {
  expect(words).not.toMatch(/\b(is|are) (gluten[- ]free|safe)\b/i);
});

test('the words stay plain, and say nothing about who is travelling', () => {
  expect(words).not.toMatch(/[\u2013\u2014]|not just|nestled|vibrant|stunning|breathtaking|must-visit|boasts|hidden gem/i);
  expect(words).not.toMatch(/\bour (family|trip|group)\b|\bmy (son|daughter|brother|mum|dad)\b/i);
});
