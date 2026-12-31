import { expect, test } from 'vitest';
import { detailsOf, glutenDegreeOf, scoreOf, shortAddress } from './details';

test('a score names the site it\'s from, and says when it\'s for something wider', () => {
  expect(scoreOf({ rating: { score: 4.7, count: 1075, where: 'Google, shown on Wanderlog' } })).toBe('4.7 on Google (1,075)');
  expect(scoreOf({ rating: { score: 5, count: 90, where: 'Tripadvisor (shown on Wanderlog)' } })).toBe('5.0 on Tripadvisor (90)');
  expect(scoreOf({ rating: { score: 4.8, count: 1033, where: 'Tripadvisor (whole property)' } })).toBe('4.8 on Tripadvisor (1,033, whole property)');
  expect(scoreOf({})).toBeUndefined();
});

test('web addresses are short enough to type', () => {
  expect(shortAddress('http://www.georges.co.tz/')).toBe('georges.co.tz');
  expect(shortAddress('https://www.utengule.com/zanzibar-coffee-house')).toBe('utengule.com/zanzibar-coffee-house');
  expect(shortAddress('https://emersonzanzibar.com/emerson-spice-hotel-stone-town/')).toBe('emersonzanzibar.com');
});

test('the book\'s own words come first, and empty ones leave a fact out', () => {
  expect(detailsOf({ place: 'Darajani Market', text: '', hours: '' }).hours).toBe('');
  expect(detailsOf({ place: 'Darajani Market', text: '' }).hours).toContain('early morning');
});

test('a gluten badge never says more than the research does', () => {
  const check = { by: '', date: '' };
  expect(glutenDegreeOf({})).toBe('nothing');
  expect(glutenDegreeOf({ gluten: { ...check, level: 'food' } })).toBe('tag');
  expect(glutenDegreeOf({ gluten: { ...check, level: 'food', degree: 'menu' } })).toBe('menu');
  expect(glutenDegreeOf({ gluten: { ...check, level: 'unsafe', degree: 'menu' } })).toBe('risk');
});
