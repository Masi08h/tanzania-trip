/**
 * Turns the research into what the app uses: src/data/suggestions.json, and the photos in public/places.
 * Run `npm run places` whenever the research changes, and never edit what it makes.
 * It reads the `research` folder, or another one if you name it: npm run places -- ../notes/research
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, parse, resolve } from 'node:path';
import type { PlacePhoto, Suggestions } from '../src/data/suggestions.ts';
import { fromResearch, problemsIn, type ResearchPlace, type Section } from './fromResearch.ts';

const app = resolve(import.meta.dirname, '..');
const research = resolve(process.argv[2] ?? join(app, 'research'));
const result = join(app, 'src/data/suggestions.json');
const photos = join(app, 'public/places');
const read = <T>(file: string) => JSON.parse(readFileSync(file, 'utf8')) as T;

const files = readdirSync(join(research, 'data')).filter((file) => file.endsWith('.json') && file !== 'team.json').sort();
const sections = files.map((file) => read<Section>(join(research, 'data', file)));

const problems = problemsIn(sections);
if (problems.length) {
  console.error(['Nothing was changed. Put these right in the research first:', ...problems].join('\n- '));
  process.exit(1);
}

mkdirSync(photos, { recursive: true });
const unphotographed: string[] = [];

/** Copies a place's photo into the app. Part of its name comes from the picture itself, so no phone keeps showing an old one after it changes. */
function photoOf({ name, photo }: ResearchPlace): PlacePhoto | undefined {
  const from = photo && join(research, 'photos', photo.file);
  if (!from || !existsSync(from)) return void unphotographed.push(name);
  const { name: title, ext } = parse(photo.file);
  const file = `${title}-${createHash('sha256').update(readFileSync(from)).digest('hex').slice(0, 8)}${ext}`;
  copyFileSync(from, join(photos, file));
  const { shows, credit, isPlace } = photo;
  return { file, shows, credit, isPlace };
}

const before = existsSync(result) ? read<Suggestions>(result) : { areas: [], retired: [] };
const places = fromResearch(sections, before, photoOf);
writeFileSync(result, `${JSON.stringify({ readme: 'Made by `npm run places` from the research. Change it there, not here.', ...places }, null, 1)}\n`);

const all = [...places.areas.flatMap(({ items }) => items), ...places.retired];
const used = new Set(all.map(({ photo }) => photo?.file));
for (const file of readdirSync(photos)) if (!used.has(file)) rmSync(join(photos, file));

const list = (names: string[]) => names.slice(0, 12).join(', ') + (names.length > 12 ? ` and ${names.length - 12} more` : '');
console.log(`${all.length - places.retired.length} places, with ${used.size - Number(used.has(undefined))} photos between them.`);
if (unphotographed.length) console.log(`No photo yet: ${list(unphotographed)}.`);
if (places.retired.length) console.log(`No longer in the research, but kept for anyone who saved them: ${list(places.retired.map(({ name }) => name))}.\nIf one only got a new name, add the old one to its "formerly" in the research.`);
