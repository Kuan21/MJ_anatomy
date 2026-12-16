// Layers of the body wall (fasciae, fat) for the organ detail packages: horizontal slices of the atlas meshes, rays from a vertical axis, and thin closed solids over a grid
// whose borders are cut along smooth level sets (not stepped by whole cells).
import {compact} from './organ-mesh.mjs';
import {add, sub, mul, unit, cross} from './organ-supply.mjs';

/** Horizontal slices of a mesh: seg(y) gives the segments [x1, z1, x2, z2] where the plane at height y cuts the mesh. Triangles are binned by height for speed. */
export class Slicer {
  constructor(m, bin = .004) {
    this.m = m; this.bin = bin; this.bins = new Map();
    const P = m.positions, I = m.indices;
    for (let t = 0; t < I.length; t += 3) {
      const ys = [P[I[t] * 3 + 1], P[I[t + 1] * 3 + 1], P[I[t + 2] * 3 + 1]], lo = Math.floor(Math.min(...ys) / bin), hi = Math.floor(Math.max(...ys) / bin);
      for (let b = lo; b <= hi; b++) { if (!this.bins.has(b)) this.bins.set(b, []); this.bins.get(b).push(t); }
    }
  }
  seg(y) {
    const P = this.m.positions, I = this.m.indices, out = [];
    for (const t of this.bins.get(Math.floor(y / this.bin)) ?? []) {
      const v = [0, 1, 2].map(k => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]]), pts = [];
      for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        const ya = v[a][1] - y, yb = v[b][1] - y;
        if ((ya < 0) === (yb < 0)) continue;
        const s = ya / (ya - yb); pts.push([v[a][0] + (v[b][0] - v[a][0]) * s, v[a][2] + (v[b][2] - v[a][2]) * s]);
      }
      if (pts.length === 2) out.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
    }
    return out;
  }
}

/** Distances (sorted, > 0) at which the ray (ox, oz) + s (dx, dz) in a slice meets its segments. */
export function rayDistances(segs, ox, oz, dx, dz) {
  const out = [];
  for (const [x1, z1, x2, z2] of segs) {
    const ex = x2 - x1, ez = z2 - z1, det = dx * ez - dz * ex;
    if (Math.abs(det) < 1e-14) continue;
    const wx = x1 - ox, wz = z1 - oz, s = (wx * ez - wz * ex) / det, u = (wx * dz - wz * dx) / det;
    if (s > 0 && u >= 0 && u <= 1) out.push(s);
  }
  return out.sort((a, b) => a - b);
}

/** Moving average over the 4 neighbours of a field on an R x C grid (columns wrap round if `wrap`), `passes` times; NaN cells are filled from their neighbours first. */
export function smooth2D(A, R, C, passes, wrap = false) {
  let cur = A.slice();
  const at = (i, j) => { if (i < 0 || i >= R) return NaN; if (j < 0 || j >= C) { if (!wrap) return NaN; j = (j + C) % C; } return cur[i * C + j]; };
  for (let fill = 0; fill < 400 && cur.some(Number.isNaN); fill++) {
    const nx = cur.slice();
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) if (Number.isNaN(cur[i * C + j])) { const n = [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)].filter(v => !Number.isNaN(v)); if (n.length) nx[i * C + j] = n.reduce((s, v) => s + v, 0) / n.length; }
    cur = nx;
  }
  for (let p = 0; p < passes; p++) {
    const nx = cur.slice();
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { const n = [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)].filter(v => !Number.isNaN(v)); nx[i * C + j] = (cur[i * C + j] * 2 + n.reduce((s, v) => s + v, 0)) / (2 + n.length); }
    cur = nx;
  }
  return cur;
}

/**
 * A thin closed solid between two surfaces that share an R x C grid (outer[i][j], inner[i][j] as [x, y, z]); columns wrap round if `wrap` (a sleeve).
 * keep: fields per grid vertex (arrays of R*C values); the solid is kept where every one of them is <= 0, and is cut along each zero level, the same on both surfaces, so the borders are smooth.
 * zones: further fields along whose zero levels the solid is split (both sides kept); zoneOf(values of every keep and zone field at the triangle centre) gives the zone number of each triangle.
 * Returns the mesh with a zone per triangle (outer face, inner face and border walls alike).
 */
export function cutSlab({R, C, wrap = false}, outer, inner, keep, zones = [], zoneOf = () => 0) {
  const fields = [...keep, ...zones], NF = fields.length, A = [], B = [], F = [];
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) { A.push(outer[i][j]); B.push(inner[i][j]); F.push(fields.map(f => f[i * C + j])); }
  let tris = [];
  const v = (i, j) => i * C + (wrap ? j % C : j), CJ = wrap ? C : C - 1;
  for (let i = 0; i + 1 < R; i++) for (let j = 0; j < CJ; j++) {
    const a = v(i, j), b = v(i, j + 1), c = v(i + 1, j), d = v(i + 1, j + 1);
    if ((i + j) % 2) tris.push([a, c, b], [b, c, d]); else tris.push([a, c, d], [a, d, b]);
  }
  // the outer face must face away from the inner one: flip the winding if the first triangle points inwards
  { const [a, b, c] = tris[Math.floor(tris.length / 2)], n = cross(sub(A[b], A[a]), sub(A[c], A[a])), o = sub(A[a], B[a]); if (n[0] * o[0] + n[1] * o[1] + n[2] * o[2] < 0) tris = tris.map(([a, b, c]) => [a, c, b]); }
  for (let k = 0; k < NF; k++) {
    const edge = new Map(), next = [];
    const cut = (p, q) => { const key = p < q ? `${p}_${q}` : `${q}_${p}`; if (edge.has(key)) return edge.get(key); const s = F[p][k] / (F[p][k] - F[q][k]);
      A.push(add(A[p], mul(sub(A[q], A[p]), s))); B.push(add(B[p], mul(sub(B[q], B[p]), s))); F.push(F[p].map((x, n) => n === k ? 0 : x + (F[q][n] - x) * s)); edge.set(key, A.length - 1); return A.length - 1; };
    for (const t of tris) {
      const s = t.map(x => F[x][k] >= 0);
      if (s[0] === s[1] && s[1] === s[2]) { next.push(t); continue; }
      const m = s[0] !== s[1] && s[0] !== s[2] ? 0 : s[1] !== s[0] && s[1] !== s[2] ? 1 : 2, L = t[m], M = t[(m + 1) % 3], N = t[(m + 2) % 3], pM = cut(L, M), pN = cut(L, N);
      next.push([L, pM, pN], [pM, M, N], [pM, N, pN]);
    }
    tris = next;
  }
  const kept = [], zone = [];
  for (const t of tris) { const f = fields.map((_, n) => (F[t[0]][n] + F[t[1]][n] + F[t[2]][n]) / 3); if (keep.every((_, n) => f[n] <= 0)) { kept.push(t); zone.push(zoneOf(f)); } }
  const nv = A.length, pos = new Float32Array(nv * 6), idx = [], tz = [], edges = new Map();
  A.forEach((p, n) => pos.set(p, n * 3)); B.forEach((p, n) => pos.set(p, (nv + n) * 3));
  kept.forEach(([a, b, c], n) => {
    idx.push(a, b, c, b + nv, a + nv, c + nv); tz.push(zone[n], zone[n]);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) { const key = p < q ? `${p},${q}` : `${q},${p}`; edges.set(key, edges.has(key) ? null : [p, q, zone[n]]); }
  });
  for (const e of edges.values()) if (e) { const [p, q, z] = e; idx.push(q, p, p + nv, q, p + nv, q + nv); tz.push(z, z); }
  const m = compact(pos, Uint32Array.from(idx));
  return {positions: m.positions, indices: m.indices, zone: Uint8Array.from(tz)};
}

/** A sweep with an elliptical section of width w[i] and thickness t[i] along pts[i], the broad side facing face[i]; ends capped. */
export function sweepFlat(pts, w, t, face, sides = 16) {
  const pos = [], idx = [], n = pts.length;
  for (let i = 0; i < n; i++) {
    const tg = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)])), wide = unit(cross(tg, face[i])), thick = unit(cross(wide, tg));
    for (let s = 0; s < sides; s++) { const a = 2 * Math.PI * s / sides; pos.push(...add(pts[i], add(mul(wide, Math.cos(a) * w[i] / 2), mul(thick, Math.sin(a) * t[i] / 2)))); }
  }
  for (let i = 0; i + 1 < n; i++) for (let s = 0; s < sides; s++) { const a = i * sides + s, b = i * sides + (s + 1) % sides, c = a + sides, d = b + sides; idx.push(a, c, b, b, c, d); }
  for (const [ring, flip] of [[0, true], [n - 1, false]]) { const c = pos.length / 3; pos.push(...pts[ring]); for (let s = 0; s < sides; s++) { const a = ring * sides + s, b = ring * sides + (s + 1) % sides; idx.push(...(flip ? [c, a, b] : [c, b, a])); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}
