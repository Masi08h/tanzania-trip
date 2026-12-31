import type { Area } from '../../src/data/suggestions';
import { glutenDegreeOf } from './details';
import type { Region } from '../types';

const todoEntries = ({ todo }: Region) => [...todo.top, ...todo.more];
const foodEntries = ({ food }: Region) => [...food.top, ...food.groups.flatMap(({ entries }) => entries)];
/** Every entry of a region, in the order it's printed. */
export const entriesOf = (region: Region) => [...todoEntries(region), ...foodEntries(region)];

/**
 * Where the book and the research don't match. `npm run book` stops if there's anything. The app's own tests leave it out,
 * so the app can move on without the book.
 */
export function problemsIn(regions: Region[], areas: Pick<Area, 'name' | 'items'>[]): string[] {
  const research = new Map(areas.flatMap(({ name: area, items }) => items.map((item) => [item.name, { ...item, area }] as const)));
  const inBook = new Set<string>();
  const problems: string[] = [];
  for (const region of regions) {
    for (const [kind, entries] of [['todo', todoEntries(region)], ['food', foodEntries(region)]] as const) {
      for (const { place, gluten } of entries) {
        const found = research.get(place);
        if (inBook.has(place)) problems.push(`${place} is in the book twice.`);
        inBook.add(place);
        if (!found) problems.push(`${place} isn't in the research.`);
        else {
          if (found.kind !== kind) problems.push(`${place} is in the wrong section of ${region.title}.`);
          if (!region.areas.some(({ name }) => name === found.area)) problems.push(`${place} is in ${region.title}, but the research has it in ${found.area}.`);
          if (found.kind === 'food' && ['reports', 'menu', 'risk'].includes(glutenDegreeOf(found)) && !gluten) problems.push(`${place} has a gluten badge that the book doesn't explain.`);
        }
      }
    }
  }
  return [...problems, ...[...research.keys()].filter((name) => !inBook.has(name)).map((name) => `${name} isn't in the book.`)];
}
