import outline from '../../src/data/outlineMap.json';
import { suggestions } from '../../src/data/suggestions';
import towns from '../../src/data/towns.json';
import type { Position } from '../../src/data/types';
import { frameAround, outlinesIn, placeLabels, pointAt, type Frame } from '../lib/map';
import type { Region } from '../types';

const LINE = 14;
/** About how wide a letter is in the maps' labels. */
const LETTER = 5.9;
/** Past this, a label breaks into two lines. */
const LONG = 18;
/** How many of the towns around a region to show, largest first. */
const TOWNS = 5;
/** Never closer than this many degrees, because the outlines are rough. */
const CLOSEST = 1.3;

const middle = (numbers: number[]) => [...numbers].sort((a, b) => a - b)[Math.floor(numbers.length / 2)];
const middleOf = (spots: Position[]): Position => [middle(spots.map(([lat]) => lat)), middle(spots.map(([, lng]) => lng))];
/** Where our places in an area are. */
const spotsIn = (area: string) => suggestions.find(({ name }) => name === area)!.items.map(({ at }) => at);

/** Splits a long name near its middle. */
function linesOf(name: string) {
  if (name.length <= LONG) return [name];
  const spaces = [...name.matchAll(/ /g)].map(({ index }) => index);
  const at = spaces.sort((a, b) => Math.abs(a - name.length / 2) - Math.abs(b - name.length / 2))[0];
  return [name.slice(0, at), name.slice(at + 1)];
}

function labelFor(name: string, at: Position, frame: Frame) {
  const lines = linesOf(name);
  return { name, lines, ...pointAt(frame, at), width: Math.max(...lines.map(({ length }) => length)) * LETTER, height: lines.length * LINE };
}

const Outlines = ({ frame }: { frame: Frame }) => outlinesIn(frame, outline.features as never).map(({ kind, path }, index) => <path key={index} className={`outline ${kind}`} d={path} />);

/** A region's areas on a plain map, with the larger towns around them. */
export function RegionMap({ region, width, height }: { region: Region; width: number; height: number }) {
  const areas = region.areas.map(({ name }) => ({ name, spots: spotsIn(name) }));
  const frame = frameAround(areas.flatMap(({ spots }) => spots), width, height, CLOSEST);
  const isArea = (town: string) => areas.some(({ name }) => name.includes(town));
  const labels = placeLabels([
    ...areas.map(({ name, spots }) => ({ ...labelFor(name, middleOf(spots), frame), isArea: true })),
    ...towns.filter(({ name }) => !isArea(name)).sort((a, b) => a.rank - b.rank)
      .map(({ name, at }) => ({ ...labelFor(name, at as Position, frame), isArea: false }))
      .filter(({ x, y }) => x > 0 && x < width && y > 0 && y < height).slice(0, TOWNS),
  ], frame);
  const missing = areas.find(({ name }) => !labels.some((label) => label.isArea && label.name === name));
  if (missing) throw new Error(`There's no room for ${missing.name} on the map of ${region.title}`);
  return (
    <svg className="map" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Map of ${region.title}`}>
      <Outlines frame={frame} />
      {labels.map(({ name, lines, x, y, left, top, width: across, height: high, isArea: isOurs }) => (
        <g key={name} className={isOurs ? 'area' : 'town'}>
          <line x1={x} y1={y} x2={Math.min(Math.max(x, left), left + across)} y2={Math.min(Math.max(y, top), top + high)} />
          <circle cx={x} cy={y} r={isOurs ? 5 : 2.5} />
          {lines.map((line, index) => <text key={line} x={left} y={top + index * LINE + 11}>{line}</text>)}
        </g>
      ))}
    </svg>
  );
}

const COUNTRY: Position[] = [[-11.7, 29.4], [-1, 40.4]];
const MARKER = 10;

/** Every region's number on a map of the country. Numbers that would cover each other move apart, with a line back to where they belong. */
export function CountryMap({ regions, width, height }: { regions: Region[]; width: number; height: number }) {
  const frame = frameAround(COUNTRY, width, height, 1, 0.02);
  const placed: { x: number; y: number }[] = [];
  const markers = regions.map((region) => {
    const from = pointAt(frame, middleOf(region.areas.flatMap(({ name }) => spotsIn(name))));
    const isFree = ({ x, y }: { x: number; y: number }) => placed.every((other) => Math.hypot(other.x - x, other.y - y) > 2 * MARKER + 2);
    // Looks in wider and wider circles, starting to the right, where the sea is.
    const spots = [from, ...Array.from({ length: 96 }, (_, index) => {
      const [far, turn] = [(Math.floor(index / 12) + 1) * MARKER, ((index % 12) * Math.PI) / 6];
      return { x: from.x + far * Math.cos(turn), y: from.y + far * Math.sin(turn) };
    })];
    const at = spots.find(isFree) ?? from;
    placed.push(at);
    return { region, from, at };
  });
  return (
    <svg className="map" width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Map of Tanzania with the regions numbered">
      <Outlines frame={frame} />
      {markers.map(({ region, from, at }, index) => (
        <a key={region.id} href={`#${region.id}`}>
          <g className="area">
            <line x1={from.x} y1={from.y} x2={at.x} y2={at.y} />
            <circle cx={at.x} cy={at.y} r={MARKER} />
            <text className="number" x={at.x} y={at.y + 4}>{index + 1}</text>
          </g>
        </a>
      ))}
    </svg>
  );
}
