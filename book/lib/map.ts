import type { Position } from '../../src/data/types';

/** A piece of the map, drawn this many pixels wide and high. */
export interface Frame {
  west: number;
  north: number;
  /** Pixels per degree. */
  scale: number;
  width: number;
  height: number;
}

/** Close to the equator, a degree is about as wide as it's high. */
export const pointAt = ({ west, north, scale }: Frame, [lat, lng]: Position) => ({ x: (lng - west) * scale, y: (north - lat) * scale });

/** The closest view that fits all these spots, with some room around them, but never closer than `minSpan` degrees. */
export function frameAround(spots: Position[], width: number, height: number, minSpan: number, room = 0.2): Frame {
  const middleAndSpan = (values: number[]) => [(Math.min(...values) + Math.max(...values)) / 2, Math.max(...values) - Math.min(...values)];
  const [lat, latSpan] = middleAndSpan(spots.map(([value]) => value));
  const [lng, lngSpan] = middleAndSpan(spots.map(([, value]) => value));
  const roomy = (span: number) => Math.max(span * (1 + 2 * room), minSpan);
  const scale = Math.min(width / roomy(lngSpan), height / roomy(latSpan));
  return { west: lng - width / scale / 2, north: lat + height / scale / 2, scale, width, height };
}

type Line = [lng: number, lat: number][];
interface Shape {
  properties: { kind: string };
  geometry: { type: string; coordinates: Line[] | Line[][] };
}

/** The outlines that show in a frame, as SVG paths. */
export function outlinesIn(frame: Frame, shapes: Shape[]) {
  const isInside = (line: Line) => {
    const points = line.map(([lng, lat]) => pointAt(frame, [lat, lng]));
    const [xs, ys] = [points.map(({ x }) => x), points.map(({ y }) => y)];
    return Math.max(...xs) > 0 && Math.min(...xs) < frame.width && Math.max(...ys) > 0 && Math.min(...ys) < frame.height;
  };
  const draw = (line: Line) => line.map(([lng, lat], index) => {
    const { x, y } = pointAt(frame, [lat, lng]);
    return `${index ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }).join('');
  return shapes.flatMap(({ properties: { kind }, geometry: { type, coordinates } }) => {
    const lines = (type === 'MultiPolygon' ? (coordinates as Line[][]).flat() : (coordinates as Line[])).filter(isInside);
    return lines.length > 0 ? [{ kind, path: lines.map(draw).join('') }] : [];
  });
}

interface Label {
  x: number;
  y: number;
  /** How much room its words take. */
  width: number;
  height: number;
}
interface Box { left: number; top: number; right: number; bottom: number }

const overlaps = (a: Box, b: Box) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/** How far a label may be from its dot. The closest that works comes first. */
const GAPS = [9, 22, 36];

/** Where to write each label: near its dot, on the first side where it covers nothing else. One that fits nowhere is left out. */
export function placeLabels<T extends Label>(labels: T[], { width, height }: Pick<Frame, 'width' | 'height'>): (T & { left: number; top: number })[] {
  const taken: Box[] = labels.map(({ x, y }) => ({ left: x - 5, top: y - 5, right: x + 5, bottom: y + 5 }));
  return labels.flatMap((label) => {
    const { x, y } = label;
    const [w, h] = [label.width, label.height];
    const sides = GAPS.flatMap((gap) => [
      [x + gap, y - h / 2], [x - gap - w, y - h / 2], [x - w / 2, y + gap], [x - w / 2, y - gap - h],
      [x + gap / 2, y + gap / 2], [x + gap / 2, y - gap / 2 - h], [x - gap / 2 - w, y + gap / 2], [x - gap / 2 - w, y - gap / 2 - h],
    ]);
    const spot = sides.find(([left, top]) => {
      const box = { left, top, right: left + w, bottom: top + h };
      return left >= 2 && top >= 2 && box.right <= width - 2 && box.bottom <= height - 2 && !taken.some((other) => overlaps(box, other));
    });
    if (!spot) return [];
    const [left, top] = spot;
    taken.push({ left, top, right: left + w, bottom: top + h });
    return [{ ...label, left, top }];
  });
}
