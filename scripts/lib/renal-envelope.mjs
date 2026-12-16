// The fat and fascia around a kidney (schematic), built as radial surfaces around the kidney and its suprarenal gland:
//   - directions come from a subdivided icosahedron stretched along the principal axes of the kidney, so the samples spread evenly over the long shape;
//   - along each direction a ray from the centre finds the farthest point of the kidney or the gland (the inner limit) and the first point of a neighbouring organ, muscle or bone beyond it
//     (the outer limit); the radius of the envelope is the kidney plus a target fat thickness, kept between the two limits and smoothed over the sphere;
//   - an open part of a surface is made into a thin closed solid by moving a copy outwards along the rays and joining the two along the open border.
import {sub, add, mul, len, unit, cross} from './organ-supply.mjs';
import {splitByField} from './organ-parts.mjs';
import {compact} from './organ-mesh.mjs';

/** Unit directions of a subdivided icosahedron and its triangles. */
export function icosphere(level = 4) {
  const t = (1 + Math.sqrt(5)) / 2;
  let V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map(unit);
  let F = [[0, 11, 5], [0, 5, 1], [0, 1, 7], [0, 7, 10], [0, 10, 11], [1, 5, 9], [5, 11, 4], [11, 10, 2], [10, 7, 6], [7, 1, 8], [3, 9, 4], [3, 4, 2], [3, 2, 6], [3, 6, 8], [3, 8, 9], [4, 9, 5], [2, 4, 11], [6, 2, 10], [8, 6, 7], [9, 8, 1]];
  for (let l = 0; l < level; l++) {
    const mid = new Map(), m = (a, b) => { const k = a < b ? `${a},${b}` : `${b},${a}`; if (!mid.has(k)) { V.push(unit(mul(add(V[a], V[b]), .5))); mid.set(k, V.length - 1); } return mid.get(k); };
    F = F.flatMap(([a, b, c]) => { const ab = m(a, b), bc = m(b, c), ca = m(c, a); return [[a, ab, ca], [b, bc, ab], [c, ca, bc], [ab, bc, ca]]; });
  }
  const adj = V.map(() => new Set()); for (const [a, b, c] of F) { adj[a].add(b).add(c); adj[b].add(a).add(c); adj[c].add(a).add(b); }
  return {dirs: V, tris: F, adj: adj.map(s => [...s])};
}

/** Triangles of a mesh packed for ray tests, keeping only those within `reach` of `centre`. */
export function packTris(m, centre, reach) {
  const P = m.positions, I = m.indices, out = [];
  for (let t = 0; t < I.length; t += 3) {
    const a = [P[I[t] * 3], P[I[t] * 3 + 1], P[I[t] * 3 + 2]], b = [P[I[t + 1] * 3], P[I[t + 1] * 3 + 1], P[I[t + 1] * 3 + 2]], c = [P[I[t + 2] * 3], P[I[t + 2] * 3 + 1], P[I[t + 2] * 3 + 2]];
    if (Math.min(len(sub(a, centre)), len(sub(b, centre)), len(sub(c, centre))) > reach) continue;
    out.push(a, b, c);
  }
  return out;
}

/** Distances along the ray o + s d (s > 0) at which it meets the packed triangles. */
export function rayHits(tris, o, d) {
  const hits = [];
  for (let i = 0; i < tris.length; i += 3) {
    const a = tris[i], e1 = sub(tris[i + 1], a), e2 = sub(tris[i + 2], a), p = cross(d, e2), det = e1[0] * p[0] + e1[1] * p[1] + e1[2] * p[2];
    if (Math.abs(det) < 1e-14) continue;
    const inv = 1 / det, s = sub(o, a), u = (s[0] * p[0] + s[1] * p[1] + s[2] * p[2]) * inv; if (u < 0 || u > 1) continue;
    const q = cross(s, e1), v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) * inv; if (v < 0 || u + v > 1) continue;
    const tt = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) * inv; if (tt > 0) hits.push(tt);
  }
  return hits;
}

/** Principal axes (unit vectors, largest first) and spreads of a point set. */
export function principal(V) {
  const c = [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of V) { const q = sub(p, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) C[i][j] += q[i] * q[j] / V.length; }
  const axes = [], spread = [];
  let M = C.map(r => [...r]);
  for (let k = 0; k < 3; k++) {
    let v = unit([1, .7 - k * .4, .3 + k * .2]);
    for (let it = 0; it < 200; it++) { let w = M.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]); for (const a of axes) { const d = w[0] * a[0] + w[1] * a[1] + w[2] * a[2]; w = sub(w, mul(a, d)); } v = unit(w); }
    const lam = [0, 1, 2].reduce((s, i) => s + v[i] * (C[i][0] * v[0] + C[i][1] * v[1] + C[i][2] * v[2]), 0);
    axes.push(v); spread.push(Math.sqrt(Math.max(lam, 1e-12)));
  }
  return {centre: c, axes, spread};
}

/** Smooths a value per sphere vertex (neighbour average), keeping it between lo and hi after each pass. */
export function smoothOnSphere(adj, r, lo, hi, passes) {
  let cur = r.slice();
  for (let k = 0; k < passes; k++) cur = cur.map((x, i) => { const m = (x + adj[i].reduce((s, j) => s + cur[j], 0) / adj[i].length) / 2; return Math.min(hi[i], Math.max(lo[i], m)); });
  return cur;
}

/** A closed thin solid from part of a radial surface: `keep` triangles of the sphere, inner radius `r0` and outer radius `r1` per vertex, rays from `c` along `dir`. */
export function shell(c, dir, tris, keep, r0, r1) {
  const used = new Map(), pos = [], idx = [];
  const vid = (i, outer) => { const k = i * 2 + (outer ? 1 : 0); if (!used.has(k)) { used.set(k, pos.length / 3); pos.push(...add(c, mul(dir[i], outer ? r1[i] : r0[i]))); } return used.get(k); };
  const kept = tris.filter((t, n) => keep[n]), edges = new Map();
  for (const [a, b, cc] of kept) {
    idx.push(vid(a, true), vid(b, true), vid(cc, true));     // outer face (outward winding as the sphere)
    idx.push(vid(a, false), vid(cc, false), vid(b, false));  // inner face (reversed)
    for (const [p, q] of [[a, b], [b, cc], [cc, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; edges.set(k, edges.has(k) ? null : [p, q]); }
  }
  for (const e of edges.values()) { if (!e) continue; const [p, q] = e; idx.push(vid(p, true), vid(p, false), vid(q, false), vid(p, true), vid(q, false), vid(q, true)); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** The closed radial surface (all triangles) at radius r per vertex. */
export function radialSurface(c, dir, tris, r) {
  const pos = []; dir.forEach((d, i) => pos.push(...add(c, mul(d, r[i]))));
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(tris.flat())};
}

/**
 * A thin closed solid between two radial surfaces (inner radius r0, outer radius r1 per sphere vertex), keeping only the directions where field(direction) < 0. Both surfaces are cut along the same
 * level set of the field (so the open border is smooth, not stepped by whole triangles), and the two cut surfaces are joined along that border.
 */
export function cutShell(c, dir, tris, r0, r1, field) {
  const fOf = p => field(unit(sub(p, c)));
  const cut = r => { const m = radialSurface(c, dir, tris, r), n = m.indices.length / 3; return splitByField({...m, zone: new Uint8Array(n), line: new Uint8Array(n)}, fOf); };
  const A = cut(r0), B = cut(r1), keep = [];
  for (let t = 0; t < A.indices.length / 3; t++) { const q = [0, 1, 2].map(k => (A.positions[A.indices[t * 3] * 3 + k] + A.positions[A.indices[t * 3 + 1] * 3 + k] + A.positions[A.indices[t * 3 + 2] * 3 + k]) / 3); if (fOf(q) < 0) keep.push(t); }
  const nv = A.positions.length / 3, pos = new Float32Array(nv * 6), idx = [];
  pos.set(A.positions, 0); pos.set(B.positions, nv * 3);
  const edges = new Map();
  for (const t of keep) {
    const [a, b, d] = [A.indices[t * 3], A.indices[t * 3 + 1], A.indices[t * 3 + 2]];
    idx.push(a + nv, b + nv, d + nv, a, d, b);
    for (const [p, q] of [[a, b], [b, d], [d, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; edges.set(k, edges.has(k) ? null : [p, q]); }
  }
  for (const e of edges.values()) if (e) { const [p, q] = e; idx.push(p + nv, p, q, p + nv, q, q + nv); }
  const m = compact(pos, Uint32Array.from(idx));
  return {positions: m.positions, indices: m.indices};
}
