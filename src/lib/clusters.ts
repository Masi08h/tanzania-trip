import type { Position } from '../data/types';

/** Groups things that would overlap on screen. `spots` are in pixels, and anything within `reach` of a group's first member joins it. */
export function groupNearby<T extends { x: number; y: number }>(spots: T[], reach: number): T[][] {
  const groups: T[][] = [];
  for (const spot of spots) {
    const near = groups.find(([first]) => Math.hypot(first.x - spot.x, first.y - spot.y) < reach);
    if (near) near.push(spot);
    else groups.push([spot]);
  }
  return groups;
}

/** Whether going closer would pull a group apart. It won't if most of it is on the very same spot, as when we only know the town. */
export function comesApart(spots: Position[]): boolean {
  const shared = new Map<string, number>();
  for (const at of spots) shared.set(at.join(), (shared.get(at.join()) ?? 0) + 1);
  return Math.max(...shared.values()) * 2 <= spots.length;
}
