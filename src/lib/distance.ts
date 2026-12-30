type Point = { lat?: number; lng?: number };

/** Straight-line distance in km, or undefined if either place isn't on the map. */
export function kmBetween(a: Point, b: Point) {
  if (a.lat === undefined || a.lng === undefined || b.lat === undefined || b.lng === undefined) return undefined;
  const rad = Math.PI / 180;
  const across = (b.lng - a.lng) * rad * Math.cos(((a.lat + b.lat) / 2) * rad);
  return 6371 * Math.hypot((b.lat - a.lat) * rad, across);
}
