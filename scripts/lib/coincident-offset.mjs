// Two source meshes that draw the same surface (a duplicate copy, or two names for one stretch of vessel) flicker where they overlap (stability check: coincident faces).
// The vertices of the first mesh that carry such faces are moved two tenths of a millimetre inward along their own normals, so the other mesh is the one that shows there.
// Nothing is removed and the shape changes by less than the width of a pixel at any zoom the site allows.
import {THRESHOLDS} from './stability-static.mjs';

export const OFFSET_M = .0002;   // a third more than zfightGap (0.15 mm)

/** [id moved inward, id it was coincident with]: the pairs the stability check listed (docs/stability-baseline.md, coincident faces, abdomen vessels). */
export const COINCIDENT_PAIRS = [
  ['FJ1853', 'FJ3082'], ['FJ1858', 'FJ2823'], ['FJ1883', 'FJ3094'], ['FJ1916', 'FJ2386'], ['FJ1924', 'FJ2394'], ['FJ3116', 'FJ2394'], ['FJ3116', 'FJ1924'],
  ['FJ1928', 'FJ2011'], ['FJ2025', 'FJ3534'], ['FJ2409', 'FJ2822'], ['FJ3073', 'FJ3122'],
];   // in this order: a mesh is moved against the current (already moved) state of the other, so three copies of one surface end up apart from each other

const tri = (P, I, t) => { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = Math.hypot(x, y, z); return {c: [(P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3], n: l < 1e-12 ? null : [x / l, y / l, z / l], area: l / 2}; };

/**
 * Positions of mesh A with the vertices of every triangle that coincides with a triangle of mesh B (same test as the stability check) moved inward by OFFSET_M (0.2 mm),
 * again up to three times for the triangles that still coincide (a curved surface moves less than the offset across the surface). Vertices that lie on the same place
 * (the seams of the source mesh) move together, so no seam opens. `moved` is the number of vertices moved; the input arrays are not changed.
 */
export function offsetCoincident(PA, IA, PB, IB) {
  const {zfightGap: gap, zfightRadius: radius} = THRESHOLDS, cell = radius, grid = new Map(), nb = IB.length / 3, B = [];
  for (let t = 0; t < nb; t++) { const q = tri(PB, IB, t); B.push(q); if (!q.n) continue; const k = q.c.map(v => Math.floor(v / cell)).join(','); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(t); }
  const nv = PA.length / 3, weld = new Int32Array(nv), key = new Map();
  for (let v = 0; v < nv; v++) { const k = `${Math.round(PA[v * 3] * 1e6)},${Math.round(PA[v * 3 + 1] * 1e6)},${Math.round(PA[v * 3 + 2] * 1e6)}`; let w = key.get(k); if (w === undefined) key.set(k, w = key.size); weld[v] = w; }
  const out = Float32Array.from(PA), na = IA.length / 3, moved = new Set();
  for (let pass = 0; pass < 3; pass++) {
    const normal = new Float64Array(key.size * 3), hit = new Uint8Array(key.size); let any = false;
    for (let t = 0; t < na; t++) {
      const q = tri(out, IA, t); if (!q.n) continue;
      for (let k = 0; k < 3; k++) { const w = weld[IA[t * 3 + k]]; for (let a = 0; a < 3; a++) normal[w * 3 + a] += q.n[a] * q.area; }
      const [gx, gy, gz] = q.c.map(v => Math.floor(v / cell)); let found = false;
      for (let u = -1; u <= 1 && !found; u++) for (let v = -1; v <= 1 && !found; v++) for (let w = -1; w <= 1 && !found; w++) for (const j of grid.get(`${gx + u},${gy + v},${gz + w}`) ?? []) {
        const o = B[j], d = [0, 1, 2].map(a => o.c[a] - q.c[a]);
        if (d[0] * d[0] + d[1] * d[1] + d[2] * d[2] > radius * radius) continue;
        if (q.n[0] * o.n[0] + q.n[1] * o.n[1] + q.n[2] * o.n[2] < .995) continue;
        if (Math.abs(d[0] * q.n[0] + d[1] * q.n[1] + d[2] * q.n[2]) > gap) continue;
        found = true; break;
      }
      if (found) { any = true; for (let k = 0; k < 3; k++) hit[weld[IA[t * 3 + k]]] = 1; }
    }
    if (!any) break;
    for (let v = 0; v < nv; v++) { const w = weld[v]; if (!hit[w]) continue; const l = Math.hypot(normal[w * 3], normal[w * 3 + 1], normal[w * 3 + 2]); if (l < 1e-18) continue; for (let a = 0; a < 3; a++) out[v * 3 + a] -= normal[w * 3 + a] / l * OFFSET_M; moved.add(v); }
  }
  return {positions: out, moved: moved.size};
}
