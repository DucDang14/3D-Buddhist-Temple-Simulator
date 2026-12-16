export type Place = 'incense' | 'bow' | 'listen' | 'bell' | 'sit' | null;
const locations: { id: Exclude<Place, null>; x: number; z: number; range: number }[] = [
  { id: 'incense', x: 0, z: -3.5, range: 1.65 }, { id: 'bow', x: 0, z: -1.8, range: .95 },
  { id: 'listen', x: 3, z: -4, range: 1.5 }, { id: 'bell', x: -3, z: -4, range: 1.6 }, { id: 'sit', x: 2.45, z: 2, range: 1.05 },
];
export function nearestPlace(x: number, z: number): Place {
  let selected: Place = null, best = Infinity;
  for (const p of locations) { const d = Math.hypot(x - p.x, z - p.z); if (d < p.range && d < best) { selected = p.id; best = d; } }
  return selected;
}
// Axis-separated collision allows sliding along furniture.
export function canOccupy(x: number, z: number) {
  if (Math.abs(x) > 3.85 || z < -4.65 || z > 6.25) return false;
  return ![[0, -3.5, .83, .58], [-3, -4, 1.12, .55], [3, -4, .68, .68]].some(([cx, cz, hx, hz]) => Math.abs(x - cx) < hx && Math.abs(z - cz) < hz);
}
