// Geometry helpers for the structures built in scripts/paokao-structures/*.mjs: landmarks measured on the atlas meshes, tubes, ribbons, surface patches.
import {tube} from './nerve-schematics.mjs';
import {tubeTips} from './tube-tips.mjs';
import {weldByPosition} from './stream-writer.mjs';
import {sub, add, mul, unit, len, lerp, dot, cross, closest, closestOnTri, patch, merge, meshOf, ray, weldMesh, vertexNormalsOf} from './heart-geom.mjs';
export {sub, add, mul, unit, len, lerp, dot, cross, merge};

/** Split the triangles of `mesh` that touch `region` into four until no edge is longer than maxEdge (midpoint subdivision, so the surface is unchanged). */
function refine(mesh, region, maxEdge) {
  let tris = mesh.tris.map(t => [t.a, t.b, t.c]);
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2], edge = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  for (let pass = 0; pass < 6; pass++) {
    const next = []; let split = 0;
    for (const [a, b, c] of tris) {
      const longest = Math.max(edge(a, b), edge(b, c), edge(c, a));
      if (longest > maxEdge && (region(a) || region(b) || region(c) || region(mid(a, mid(b, c))))) {
        const ab = mid(a, b), bc = mid(b, c), ca = mid(c, a); split++;
        next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      } else next.push([a, b, c]);
    }
    tris = next; if (!split) break;
  }
  const positions = new Float32Array(tris.length * 9), indices = new Uint32Array(tris.length * 3);
  tris.forEach((t, i) => { t.forEach((v, k) => positions.set(v, i * 9 + k * 3)); indices.set([i * 3, i * 3 + 1, i * 3 + 2], i * 3); });
  return meshOf(positions, indices);
}


/**
 * Exact distance from a point to the surface of `mesh` (closest point on the nearest triangle, grid lookup), capped at `cap`.
 * The older nearDist only knows the distance to the vertices and triangle centres of the other mesh, which is off by up to half an edge (several mm on the pericardium);
 * a border drawn from it follows the sampling of that mesh, not the contact.
 */
function distanceTo(mesh, cap = .02) {
  const C = .008, cell = v => Math.floor(v / C), key = (x, y, z) => ((x + 512) * 1024 + (y + 512)) * 1024 + (z + 512), grid = new Map();
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  mesh.tris.forEach((t, i) => {
    const l = [0, 1, 2].map(k => Math.min(t.a[k], t.b[k], t.c[k])), h = [0, 1, 2].map(k => Math.max(t.a[k], t.b[k], t.c[k]));
    for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], l[k]); hi[k] = Math.max(hi[k], h[k]); }
    for (let x = cell(l[0]); x <= cell(h[0]); x++) for (let y = cell(l[1]); y <= cell(h[1]); y++) for (let z = cell(l[2]); z <= cell(h[2]); z++) { const k = key(x, y, z); let a = grid.get(k); if (!a) grid.set(k, a = []); a.push(i); }
  });
  const rings = Math.ceil(cap / C);
  return p => {
    if (p[0] < lo[0] - cap || p[0] > hi[0] + cap || p[1] < lo[1] - cap || p[1] > hi[1] + cap || p[2] < lo[2] - cap || p[2] > hi[2] + cap) return cap;
    const cx = cell(p[0]), cy = cell(p[1]), cz = cell(p[2]); let best = cap;
    for (let r = 0; r <= rings; r++) {
      if (best <= (r - 1) * C) break;
      for (let x = cx - r; x <= cx + r; x++) for (let y = cy - r; y <= cy + r; y++) for (let z = cz - r; z <= cz + r; z++) {
        if (r && Math.abs(x - cx) < r && Math.abs(y - cy) < r && Math.abs(z - cz) < r) continue;
        const list = grid.get(key(x, y, z)); if (!list) continue;
        for (const i of list) { const t = mesh.tris[i], d = len(sub(closestOnTri(p, t.a, t.b, t.c), p)); if (d < best) best = d; }
      }
    }
    return best;
  };
}

/**
 * A surface patch with a smooth border: the part of mesh `name` where `field(point, normal)` is positive (normal null = only the reach is asked: a loose version for choosing
 * where to refine). The triangles near the border are split to `maxEdge`, the field is taken at every vertex, lightly smoothed over the neighbouring vertices, and the triangles are
 * cut along its zero level, so the border is a smooth curve lying on the surface, not a run of whole triangles. The patch is lifted `off` along the vertex normals.
 */
export function fieldPatch(mesh0, field, {off = .0005, margin = .006, maxEdge = .0014, smooth = 2} = {}) {
  const welded0 = weldMesh({positions: mesh0.positions, indices: mesh0.indices}), base = meshOf(welded0.positions, welded0.indices);
  const memo = new Map(), reach = p => { const k = `${Math.round(p[0] * 1e6)},${Math.round(p[1] * 1e6)},${Math.round(p[2] * 1e6)}`; let v = memo.get(k); if (v === undefined) memo.set(k, v = field(p, null) > -margin); return v; };
  const refined = refine(base, reach, maxEdge), mesh = weldMesh({positions: refined.positions, indices: refined.indices});
  const P = mesh.positions, I = mesh.indices, nv = P.length / 3, vn = vertexNormalsOf(mesh);
  let f = new Float64Array(nv).fill(-1);
  const nbs = Array.from({length: nv}, () => []);
  const near = new Uint8Array(nv);
  for (let i = 0; i < nv; i++) if (reach([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]])) { near[i] = 1; f[i] = field([P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], [vn[i * 3], vn[i * 3 + 1], vn[i * 3 + 2]]); }
  for (let t = 0; t < I.length; t += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) { nbs[I[t + a]].push(I[t + b]); nbs[I[t + b]].push(I[t + a]); }
  for (let it = 0; it < smooth; it++) {
    const g = Float64Array.from(f);
    for (let v = 0; v < nv; v++) if (near[v] && nbs[v].length) { let s = 0; for (const u of nbs[v]) s += f[u]; g[v] = f[v] * .5 + .5 * s / nbs[v].length; }
    f = g;
  }
  const pos = [], idx = [], vert = i => ({p: [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n: [vn[i * 3], vn[i * 3 + 1], vn[i * 3 + 2]], f: f[i]});
  for (let t = 0; t < I.length; t += 3) {
    const poly = [vert(I[t]), vert(I[t + 1]), vert(I[t + 2])];
    if (poly.every(v => v.f <= 0)) continue;
    const res = [];
    for (let i = 0; i < 3; i++) {
      const a = poly[i], b = poly[(i + 1) % 3], ina = a.f > 0, inb = b.f > 0;
      if (ina) res.push(a);
      if (ina !== inb) { const s = a.f / (a.f - b.f); res.push({p: lerp(a.p, b.p, s), n: unit(lerp(a.n, b.n, s))}); }
    }
    if (res.length < 3) continue;
    const b0 = pos.length / 3; for (const v of res) pos.push(v.p[0] + v.n[0] * off, v.p[1] + v.n[1] * off, v.p[2] + v.n[2] * off);
    for (let k = 1; k < res.length - 1; k++) idx.push(b0, b0 + k, b0 + k + 1);
  }
  if (!idx.length) return {positions: new Float32Array(0), indices: new Uint32Array(0)};
  return weldMesh({positions: Float32Array.from(pos), indices: Uint32Array.from(idx)});
}

const distCache = new Map();
/** The triangles of `mesh` chosen by `keep`, welded into one surface and lifted `off` along smoothed vertex normals (so the patch stays one piece and can be simplified). */
function smoothPatch(mesh, keep, off) {
  const pos = [], idx = [];
  for (const tr of mesh.tris) if (keep(tr)) { const b = pos.length / 3; pos.push(...tr.a, ...tr.b, ...tr.c); idx.push(b, b + 1, b + 2); }
  if (!idx.length) return {positions: new Float32Array(0), indices: new Uint32Array(0)};
  const {positions, indices} = weldByPosition(Float32Array.from(pos), Uint32Array.from(idx)), n = new Float32Array(positions.length);
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i], indices[i + 1], indices[i + 2]];
    const ux = positions[b * 3] - positions[a * 3], uy = positions[b * 3 + 1] - positions[a * 3 + 1], uz = positions[b * 3 + 2] - positions[a * 3 + 2], vx = positions[c * 3] - positions[a * 3], vy = positions[c * 3 + 1] - positions[a * 3 + 1], vz = positions[c * 3 + 2] - positions[a * 3 + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k * 3] += nx; n[k * 3 + 1] += ny; n[k * 3 + 2] += nz; }
  }
  for (let i = 0; i < positions.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; for (let k = 0; k < 3; k++) positions[i + k] += n[i + k] / l * off; }
  return {positions, indices};
}
// Centripetal Catmull-Rom through the key points, resampled to n control points at equal arc length (round bends, no overshoot or kinks between close points).
export function smoothPts(K, n) {
  const d = (a, b) => Math.sqrt(len(sub(a, b))), ext = [add(K[0], sub(K[0], K[1])), ...K, add(K[K.length - 1], sub(K[K.length - 1], K[K.length - 2]))], dense = [];
  for (let s = 1; s < ext.length - 2; s++) {
    const [p0, p1, p2, p3] = [ext[s - 1], ext[s], ext[s + 1], ext[s + 2]], t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < 24; k++) {
      const t = t1 + (t2 - t1) * k / 24, L = (a, b, ta, tb) => a.map((x, i) => (tb - t) / (tb - ta) * x + (t - ta) / (tb - ta) * b[i]);
      const A1 = L(p0, p1, 0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      dense.push(L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2));
    }
  }
  dense.push(K[K.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + len(sub(dense[i], dense[i - 1])));
  return Array.from({length: n}, (_, j) => {
    const target = cum[cum.length - 1] * j / (n - 1); let i = 1; while (i < cum.length - 1 && cum[i] < target) i++;
    return lerp(dense[i - 1], dense[i], (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
  });
}

export function makeUtil(w) {
  const verts = name => { const m = w.mesh(name), out = []; for (let i = 0; i < m.positions.length; i += 3) out.push([m.positions[i], m.positions[i + 1], m.positions[i + 2]]); return out; };
  const vcache = new Map(), V = name => (vcache.has(name) ? vcache.get(name) : (vcache.set(name, verts(name)), vcache.get(name)));
  const centroid = list => list.reduce((s, v) => add(s, mul(v, 1 / list.length)), [0, 0, 0]);
  const U = {
    mesh: n => w.mesh(n), has: n => w.has(n), find: n => w.find(n), V,
    /** The first of several candidate names that exists in the atlas. */
    pick: (...names) => { const n = names.find(x => w.has(x)); if (!n) throw new Error(`none of ${names.join(' | ')} exists`); return n; },
    /** Centre of a tube-like mesh near `p`: mean of the vertices within r of the vertex nearest to p. */
    cen(name, p, r = .004) {
      const list = V(name); let best = list[0], bd = Infinity; for (const v of list) { const d = len(sub(v, p)); if (d < bd) { bd = d; best = v; } }
      return centroid(list.filter(v => len(sub(v, best)) < r));
    },
    /** Centre of a tube-like mesh in the horizontal slab at height y (several branches: the one nearest to x,z). */
    axisAt(name, y, near, half = .0015) {
      let slab = [], h = half; for (; h < .02 && !slab.length; h *= 1.6) slab = V(name).filter(v => Math.abs(v[1] - y) < h);
      if (!slab.length) throw new Error(`axisAt: ${name} has nothing near y=${y}`);
      const seed = near ? slab.reduce((a, v) => len(sub(v, near)) < len(sub(a, near)) ? v : a, slab[0]) : slab[0];
      return centroid(slab.filter(v => Math.hypot(v[0] - seed[0], v[2] - seed[2]) < .006));
    },
    /** Extreme vertex of a mesh in a direction, optionally inside a box {x:[lo,hi], y:[…], z:[…]}. */
    extreme(name, dir, box) {
      let best = null, bs = -Infinity;
      for (const v of V(name)) {
        if (box && ((box.x && (v[0] < box.x[0] || v[0] > box.x[1])) || (box.y && (v[1] < box.y[0] || v[1] > box.y[1])) || (box.z && (v[2] < box.z[0] || v[2] > box.z[1])))) continue;
        const s = dot(v, dir); if (s > bs) { bs = s; best = v; }
      }
      if (!best) throw new Error(`extreme: nothing in box for ${name}`); return best;
    },
    /** Branch ends of a tube-like mesh (nerves, vessels): the tips of its skeleton, longer than minBranch. */
    tips(name, minBranch = .01) { const m = w.mesh(name), {pts, tips} = tubeTips({pos: m.positions, idx: m.indices}, minBranch); return tips.map(i => pts[i]); },
    /** The tip of a tube-like mesh nearest to p (where a branch leaves or joins). */
    tipNear(name, p, minBranch = .008) { const t = U.tips(name, minBranch); return t.reduce((a, v) => len(sub(v, p)) < len(sub(a, p)) ? v : a, t[0]); },
    /** Principal axis of a mesh (power iteration on the vertex covariance): {c, axis, lo, hi} with lo/hi the extent of the vertices along the axis. */
    pca(name) {
      const list = V(name), c = centroid(list), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (const v of list) { const d = sub(v, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j] / list.length; }
      let a = unit([1, .3, .2]); for (let k = 0; k < 30; k++) a = unit([0, 1, 2].map(i => cov[i][0] * a[0] + cov[i][1] * a[1] + cov[i][2] * a[2]));
      let lo = Infinity, hi = -Infinity; for (const v of list) { const t = dot(sub(v, c), a); lo = Math.min(lo, t); hi = Math.max(hi, t); }
      return {c, axis: a, lo, hi};
    },
    /** A point of a long mesh at fraction t of its length from the end `from` ('+y' = the end with the larger y, otherwise the other), and its extreme vertex in dir within that slice. */
    alongMesh(name, t, dir, from = 'x-min') {
      const q = U.pca(name), toward = from === 'x-min' ? (q.axis[0] >= 0 ? 1 : -1) : -(q.axis[0] >= 0 ? 1 : -1), sA = toward > 0 ? q.lo : q.hi, sB = toward > 0 ? q.hi : q.lo;
      const target = sA + (sB - sA) * t, slice = V(name).filter(v => Math.abs(dot(sub(v, q.c), q.axis) - target) < .004 * 1.2);
      const centre = centroid(slice);
      if (!dir) return centre;
      return slice.reduce((a, v) => dot(v, dir) > dot(a, dir) ? v : a, slice[0]);
    },
    /** First hit of a ray on a mesh (e.g. the skin of the back from a point inside the body): {point, normal} or null. */
    rayHit(name, o, d) { const h = ray(w.mesh(name), o, unit(d)); return h ? {point: h.point, normal: h.normal} : null; },
    /** Direction (pointing out of the tube) and radius of a tube end: vertices within 5 mm of the tip give a principal axis and the RMS distance from it. */
    tipFrame(name, tip) {
      const near = V(name).filter(v => len(sub(v, tip)) < .005); if (near.length < 8) return {dir: [0, -1, 0], radius: .001};
      const c = centroid(near), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (const v of near) { const d = sub(v, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j] / near.length; }
      let a = unit(sub(tip, c)); for (let k = 0; k < 24; k++) a = unit([0, 1, 2].map(i => cov[i][0] * a[0] + cov[i][1] * a[1] + cov[i][2] * a[2]));
      const dir = dot(a, sub(tip, c)) < 0 ? mul(a, -1) : a; let r2 = 0; for (const v of near) { const d = sub(v, c), al = dot(d, dir); r2 += (dot(d, d) - al * al) / near.length; }
      return {dir, radius: Math.max(.0004, Math.min(Math.sqrt(r2) * 1.2, .008))};
    },
    surf(name, p) { const c = closest(w.mesh(name), p); return c.point; },
    /** Point on the surface of `name` nearest p, moved `off` along the outward normal. */
    onSurface(name, p, off = 0) { const c = closest(w.mesh(name), p); return add(c.point, mul(c.normal, off)); },
    dist(name, p) { return closest(w.mesh(name), p).d; },
    tube: (pts, r0, r1 = r0, samples = 24, sides = 12) => tube(pts, r0, r1, samples, sides),
    /** Flat band (ligament, retinaculum) along a path: width across `side`, thickness along the other axis. */
    ribbon(pts, width, thick, hint = [0, 0, 1], samples = 20) {
      const P = []; const n = pts.length;
      const at = i => pts[Math.max(0, Math.min(n - 1, i))];
      for (let s = 0; s < n - 1; s++) for (let k = 0; k < samples / (n - 1); k++) {
        const t = k / (samples / (n - 1)), p0 = at(s - 1), p1 = at(s), p2 = at(s + 1), p3 = at(s + 2);
        P.push([0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t ** 3)));
      }
      P.push(pts[n - 1]);
      const positions = [], indices = [];
      P.forEach((p, i) => {
        const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tan = unit(sub(b, a));
        let side = hint === 'vertical' ? sub([0, 1, 0], mul(tan, tan[1])) : cross(tan, hint); if (len(side) < 1e-6) side = cross(tan, [0, 1, 0]); side = unit(side);
        const up = unit(cross(side, tan));
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) positions.push(...add(add(p, mul(side, sx * width / 2)), mul(up, sy * thick / 2)));
      });
      for (let i = 0; i < P.length - 1; i++) for (let j = 0; j < 4; j++) { const a = i * 4 + j, b = i * 4 + (j + 1) % 4, c = (i + 1) * 4 + j, d = (i + 1) * 4 + (j + 1) % 4; indices.push(a, c, b, b, c, d); }
      for (const [r, flip] of [[0, true], [P.length - 1, false]]) indices.push(...(flip ? [r * 4, r * 4 + 2, r * 4 + 1, r * 4, r * 4 + 3, r * 4 + 2] : [r * 4, r * 4 + 1, r * 4 + 2, r * 4, r * 4 + 2, r * 4 + 3]));
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    },
    /** The midpoint of the closest approach of two meshes (where two neighbouring muscles meet). */
    meetPoint(a, b) {
      const A = V(a), B = V(b); let best = Infinity, pa = null, pb = null;
      for (const p of A) for (const q of B) { const d = (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2; if (d < best) { best = d; pa = p; pb = q; } }
      return lerp(pa, pb, .5);
    },
    /** The point near `seed` that lies outside every mesh of `names` (and `avoid`) and is closest to all of `names` at once (smallest largest distance): the middle of the gap they surround. */
    locate(names, seed, {r = .010, step = .002, avoid = []} = {}) {
      const M = names.map(n => w.mesh(n)), A = avoid.map(n => w.mesh(n)), signed = (m, p) => { const c = closest(m, p), d = len(sub(p, c.point)); return dot(sub(p, c.point), c.normal) < 0 ? -d : d; };
      let best = null;
      for (let x = -r; x <= r + 1e-9; x += step) for (let y = -r; y <= r + 1e-9; y += step) for (let z = -r; z <= r + 1e-9; z += step) {
        const p = add(seed, [x, y, z]), d = M.map(m => signed(m, p)); if (d.some(v => v < 0) || A.some(m => signed(m, p) < 0)) continue;
        const sc = Math.max(...d); if (!best || sc < best.sc) best = {sc, p};
      }
      if (!best) throw new Error(`locate: no free point near the seed for ${names.join(', ')}`); return best.p;
    },
    /** Closed elliptical prism along a path: radii (rh across the path in the horizontal plane, rv the other way), flat ends. */
    ellipticPrism(path, rh, rv, sides = 20) {
      const positions = [], indices = [], n = path.length, up = [0, 1, 0];
      path.forEach((p, i) => {
        const tan = unit(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)]));
        let side = cross(tan, up); if (len(side) < 1e-6) side = cross(tan, [0, 0, 1]); side = unit(side); const vert = unit(cross(side, tan));
        for (let j = 0; j < sides; j++) { const a = j / sides * Math.PI * 2; positions.push(...add(p, add(mul(side, Math.cos(a) * rh), mul(vert, Math.sin(a) * rv)))); }
      });
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides, c = (i + 1) * sides + j, d = (i + 1) * sides + (j + 1) % sides; indices.push(a, c, b, b, c, d); }
      for (const [r, flip] of [[0, true], [n - 1, false]]) { const c0 = positions.length / 3; positions.push(...path[r]); for (let j = 0; j < sides; j++) { const a = r * sides + j, b = r * sides + (j + 1) % sides; indices.push(...(flip ? [c0, b, a] : [c0, a, b])); } }
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    },
    /** A thin closed sheet that lies on bones and muscles: the triangle or quad `poly` (a quad may be bowed out by `bulge` along its first edge, so a band that wraps round a limb starts outside it) is subdivided to `step`, every point is moved onto the nearest of `surfaces` and lifted `off` along its normal,
     *  and the result is given `thick` of thickness (half either side). Used for regions between structures (snuffbox, cubital fossa …) that should hug their floor, not float above it. */
    conformingSheet(poly, surfaces, off = .0012, thick = .0016, step = .003, bulge = null) {
      const meshes = surfaces.map(n => w.mesh(n)), grid = [], tri = poly.length === 3;
      const edge = (a, b) => len(sub(a, b)), n = Math.max(2, Math.ceil(Math.max(...poly.map((p, i) => edge(p, poly[(i + 1) % poly.length]))) / step));
      const place = p => { let best = null; for (const m of meshes) { const c = closest(m, p); if (!best || c.d < best.d) best = c; } return {c: add(best.point, mul(best.normal, off)), n: best.normal}; };
      const idx = new Map(), pos = [], top = [], bot = [];
      const at = (i, j) => { const k = i * (n + 1) + j; if (idx.has(k)) return idx.get(k);
        let p; if (tri) { const u = i / n, v = j / n; p = add(add(mul(poly[0], 1 - u - v), mul(poly[1], u)), mul(poly[2], v)); } else { const u = i / n, v = j / n; p = add(add(mul(poly[0], (1 - u) * (1 - v)), mul(poly[1], u * (1 - v))), add(mul(poly[2], u * v), mul(poly[3], (1 - u) * v))); if (bulge) p = add(p, mul(bulge, Math.sin(Math.PI * u))); }
        const q = place(p); const id = top.length; top.push(q.c); bot.push(q.n); idx.set(k, id); return id; };
      const faces = [];
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        if (tri) { if (i + j < n) faces.push([at(i, j), at(i + 1, j), at(i, j + 1)]); if (i + j < n - 1) faces.push([at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]); }
        else faces.push([at(i, j), at(i + 1, j), at(i + 1, j + 1)], [at(i, j), at(i + 1, j + 1), at(i, j + 1)]);
      }
      // smooth the centre surface (three passes over the grid neighbours) so the sheet does not step from bone to bone, then give it its thickness along the original normals
      const nb = top.map(() => new Set()); for (const [a, b, c] of faces) { nb[a].add(b); nb[a].add(c); nb[b].add(a); nb[b].add(c); nb[c].add(a); nb[c].add(b); }
      let cen = top.map(p => p.slice()); for (let pass = 0; pass < 3; pass++) cen = cen.map((p, i) => { const q = [...nb[i]].map(j => cen[j]); if (!q.length) return p; const m = mul(q.reduce((t, v) => add(t, v), [0, 0, 0]), 1 / q.length); return lerp(p, m, .6); });
      const norm = bot.map(v => v), tops = cen.map((p, i) => add(p, mul(norm[i], thick / 2))), bots = cen.map((p, i) => add(p, mul(norm[i], -thick / 2)));
      const count = top.length, positions = [...tops, ...bots].flat(), indices = [];
      for (const [a, b, c] of faces) indices.push(a, b, c, count + a, count + c, count + b);
      const seen = new Map(); for (const [a, b, c] of faces) for (const [x, y] of [[a, b], [b, c], [c, a]]) { const k = x < y ? `${x},${y}` : `${y},${x}`; seen.set(k, (seen.get(k) ?? []).concat([[x, y]])); }
      for (const list of seen.values()) if (list.length === 1) { const [x, y] = list[0]; indices.push(x, count + x, y, y, count + x, count + y); }
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    },
    /** Exact distance function to the surface of a mesh (see distanceTo). */
    distTo(name) { const k = 'exact:' + name; if (!distCache.has(k)) distCache.set(k, distanceTo(w.mesh(name))); return distCache.get(k); },
    /** Patch of mesh `name` where field(point, normal) > 0, border cut along the zero level (see fieldPatch). */
    fieldPatch(name, field, opts) { return fieldPatch(w.mesh(name), field, opts); },
    /** Triangles of a mesh whose centre is within `radius` of `c` (or satisfies keep), as a patch lifted `off` off the surface. */
    surfacePatch(name, c, radius, off = .0003, keep) { return U.patchWhere(name, tr => len(sub(tr.mid, c)) <= radius && (!keep || keep(tr)), off, p => len(sub(p, c)) < radius + .006, Math.max(.0007, radius / 5)); },
    /** Triangles of mesh `name` within `d` of another mesh (an impression or groove left by a neighbouring structure). */
    contactPatch(name, other, d, off = .0003, keep) { const dist = U.nearDist(name, other), m = w.mesh(name); const idx = new Map(m.tris.map((t, i) => [t, i])); return smoothPatch(m, tr => dist[idx.get(tr)] <= d && (!keep || keep(tr)), off); },
    /** Distance from each triangle centre of `name` to the nearest vertex or triangle centre of `other` (grid lookup, accurate to about half an edge). */
    nearDist(name, other) {
      const key = name + '>' + other; if (distCache.has(key)) return distCache.get(key);
      const o = w.mesh(other), pts = []; for (const t of o.tris) pts.push(t.a, t.b, t.c, t.mid);
      const C = .008, cell = v => [Math.floor(v[0] / C), Math.floor(v[1] / C), Math.floor(v[2] / C)], grid = new Map();
      for (const p of pts) { const k = cell(p).join(','); (grid.get(k) ?? grid.set(k, []).get(k)).push(p); }
      const m = w.mesh(name), out = new Float32Array(m.tris.length).fill(1);
      m.tris.forEach((t, i) => { const [cx, cy, cz] = cell(t.mid); let best = 1; for (let x = cx - 2; x <= cx + 2; x++) for (let y = cy - 2; y <= cy + 2; y++) for (let z = cz - 2; z <= cz + 2; z++) for (const p of grid.get(`${x},${y},${z}`) ?? []) { const d = len(sub(p, t.mid)); if (d < best) best = d; } out[i] = best; });
      distCache.set(key, out); return out;
    },
    /** A thin sheet through a grid of points (rows × cols), thickness t. Double sided. */
    sheet(grid, t = .0006) {
      const rows = grid.length, cols = grid[0].length, positions = [], indices = [];
      const nrm = (i, j) => { const a = grid[Math.min(rows - 1, i + 1)][j], b = grid[Math.max(0, i - 1)][j], c = grid[i][Math.min(cols - 1, j + 1)], d = grid[i][Math.max(0, j - 1)]; return unit(cross(sub(a, b), sub(c, d))); };
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const n = nrm(i, j); positions.push(...add(grid[i][j], mul(n, t / 2)), ...sub(grid[i][j], mul(n, t / 2))); }
      const id = (i, j, s) => (i * cols + j) * 2 + s;
      for (let i = 0; i < rows - 1; i++) for (let j = 0; j < cols - 1; j++) {
        indices.push(id(i, j, 0), id(i + 1, j, 0), id(i, j + 1, 0), id(i, j + 1, 0), id(i + 1, j, 0), id(i + 1, j + 1, 0));
        indices.push(id(i, j, 1), id(i, j + 1, 1), id(i + 1, j, 1), id(i, j + 1, 1), id(i + 1, j + 1, 1), id(i + 1, j, 1));
      }
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    },
    /** Hollow translucent box through 8 corners (a space: bottom 4 then top 4), as its 12 triangles. */
    prism(c) {
      const f = [[0, 1, 2, 3], [4, 7, 6, 5], [0, 4, 5, 1], [1, 5, 6, 2], [2, 6, 7, 3], [3, 7, 4, 0]], indices = [];
      for (const q of f) indices.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      return {positions: Float32Array.from(c.flat()), indices: Uint32Array.from(indices)};
    },
    /** A small ellipsoid (a ganglion), semi-axes in metres along the three directions. */
    ellipsoid(c, ax, ay = ax, az = ax, rot) {
      const positions = [], indices = [], N = 10, M = 8;
      for (let i = 0; i <= M; i++) { const th = Math.PI * i / M; for (let j = 0; j < N; j++) { const ph = 2 * Math.PI * j / N; let v = [ax * Math.sin(th) * Math.cos(ph), ay * Math.cos(th), az * Math.sin(th) * Math.sin(ph)]; if (rot) v = rot(v); positions.push(c[0] + v[0], c[1] + v[1], c[2] + v[2]); } }
      for (let i = 0; i < M; i++) for (let j = 0; j < N; j++) { const a = i * N + j, b = i * N + (j + 1) % N, cc = (i + 1) * N + j, d = (i + 1) * N + (j + 1) % N; indices.push(a, cc, b, b, cc, d); }
      return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
    },
    /** Triangles of a mesh selected by a predicate on {mid, n, a, b, c}, lifted `off` off the surface. With `region` (a predicate on a point) the triangles
     *  there are first split down to `maxEdge` so the patch follows its outline instead of whole bone triangles. */
    patchWhere(name, keep, off = .0003, region, maxEdge = .0015) {
      let m = w.mesh(name);
      if (region) m = refine(m, region, maxEdge);
      return smoothPatch(m, keep, off);
    },
    /** Predicate: the triangle centre lies within r of a polyline. */
    nearPolyline(pts, r) {
      const segDist = (p, a, b) => { const ab = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1))); return len(sub(p, add(a, mul(ab, t)))); };
      return x => { const q = Array.isArray(x) ? x : x.mid; for (let i = 0; i < pts.length - 1; i++) if (segDist(q, pts[i], pts[i + 1]) <= r) return true; return pts.length === 1 && len(sub(q, pts[0])) <= r; };
    },
    /** A closed ribbon ring (a hiatus, a band round a limb): points on an ellipse in the plane spanned by u and v around centre c. */
    ring(c, u, v, ru, rv, width, thick, n = 18) {
      const pts = []; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; pts.push(add(c, add(mul(u, Math.cos(a) * ru), mul(v, Math.sin(a) * rv)))); }
      return U.ribbon(pts, width, thick, cross(unit(u), unit(v)), n * 2);
    },
    merge,
  };
  return U;
}
