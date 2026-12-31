import { expect, test } from 'vitest';
import { frameAround, outlinesIn, placeLabels, pointAt } from './map';

test('a frame fits all its spots, with north at the top', () => {
  const frame = frameAround([[-3, 36], [-4, 38]], 200, 100, 0.5);
  const [north, south] = [pointAt(frame, [-3, 36]), pointAt(frame, [-4, 38])];
  expect(north.y).toBeLessThan(south.y);
  for (const { x, y } of [north, south]) {
    expect(x).toBeGreaterThan(0);
    expect(x).toBeLessThan(200);
    expect(y).toBeGreaterThan(0);
    expect(y).toBeLessThan(100);
  }
});

test('one spot still shows what\'s around it', () => {
  expect(frameAround([[-6, 39]], 100, 100, 2).scale).toBe(50);
});

test('only outlines in the frame are drawn', () => {
  const square = (lng: number, lat: number) => [[[lng, lat], [lng + 1, lat], [lng + 1, lat + 1], [lng, lat]]] as [number, number][][];
  const shape = (at: [number, number][][]) => ({ properties: { kind: 'land' }, geometry: { type: 'MultiPolygon', coordinates: [at] } });
  const frame = frameAround([[-6, 39]], 100, 100, 2);
  expect(outlinesIn(frame, [shape(square(39, -6)), shape(square(10, 10))])).toHaveLength(1);
});

test('labels keep clear of each other and of the edges', () => {
  const label = (x: number, y: number) => ({ x, y, width: 40, height: 10 });
  const [alone, crowded, nearEdge] = placeLabels([label(60, 100), label(64, 108), label(195, 20)], { width: 200, height: 200 });
  const apart = alone.left + 40 <= crowded.left || crowded.left + 40 <= alone.left || alone.top + 10 <= crowded.top || crowded.top + 10 <= alone.top;
  expect(apart).toBe(true);
  expect(nearEdge.left + 40).toBeLessThan(195);
  expect(placeLabels([{ x: 5, y: 5, width: 300, height: 10 }], { width: 100, height: 100 })).toEqual([]);
});
