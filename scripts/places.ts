/**
 * Turns the research into what the app uses: src/data/suggestions.json.
 * Run `npm run places` whenever the research changes, and never edit what it makes.
 * It reads the `research` folder, or another one if you name it: npm run places -- ../notes/research
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Suggestions } from '../src/data/suggestions.ts';
import { fromResearch, problemsIn, type Section } from './fromResearch.ts';

const app = resolve(import.meta.dirname, '..');
const research = resolve(process.argv[2] ?? join(app, 'research'), 'data');
const result = join(app, 'src/data/suggestions.json');
const read = <T>(file: string) => JSON.parse(readFileSync(file, 'utf8')) as T;
const list = (names: string[]) => names.slice(0, 12).join(', ') + (names.length > 12 ? ` and ${names.length - 12} more` : '');

const sections = readdirSync(research).filter((file) => file.endsWith('.json') && file !== 'team.json').sort().map((file) => read<Section>(join(research, file)));
const problems = problemsIn(sections);
if (problems.length) {
  console.error(['Nothing was changed. Put these right in the research first:', ...problems].join('\n- '));
  process.exit(1);
}

const before = existsSync(result) ? read<Suggestions>(result) : { areas: [], retired: [] };
const { areas, retired } = fromResearch(sections, before);
writeFileSync(result, `${JSON.stringify({ readme: 'Made by `npm run places` from the research. Change it there, not here.', areas, retired }, null, 1)}\n`);

const places = areas.flatMap(({ items }) => items);
const unphotographed = places.filter(({ photo }) => !photo).map(({ name }) => name);
console.log(`${places.length} places, ${places.length - unphotographed.length} with a photo.`);
if (unphotographed.length) console.log(`No photo yet: ${list(unphotographed)}.`);
if (retired.length) console.log(`No longer in the research, but kept for anyone who saved them: ${list(retired.map(({ name }) => name))}.\nIf one only got a new name, add the old one to its "formerly" in the research.`);
