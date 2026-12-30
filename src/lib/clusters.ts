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
