// Geometry helpers for region marks coloured on a bone surface (scripts/paokao-structures/pelvis-regions.mjs): the holes of a bone seen along a direction (foramina),
// a sphere fitted to a socket (acetabulum), a plane through three points and a frame around an axis. Everything works on the meshes of scripts/lib/paokao-world.mjs.
import {sub, add, mul, unit, len, dot, cross} from './paokao-util.mjs';

export const plane = (a, b, c, inward) => { let n = unit(cross(sub(b, a), sub(c, a))); if (inward && dot(n, inward) < 0) n = mul(n, -1); return {p: a, n, d: q => dot(sub(q, a), n)}; };
/** Two unit vectors spanning the plane normal to `n`, the first as close as possible to `hint`. */
export const frame = (n, hint) => { const e1 = unit(sub(hint, mul(n, dot(hint, n)))); return [e1, cross(n, e1)]; };

/**
 * The bone seen along `dir` on a grid of `res` metres: for every cell the nearest and farthest depth of the surface along `dir` and whether it is covered.
 * Holes are the uncovered cells that the uncovered cells at the border of the grid cannot reach (a foramen seen through), numbered from 1, largest first.
 */
export function projection(meshes, dir, up, res = .0005, pad = .004) {
  const f = unit(dir), r = unit(cross(up, f)), u = cross(f, r), pts = [];
  for (const m of meshes) for (let i = 0; i < m.positions.length; i += 3) pts.push([m.positions[i], m.positions[i + 1], m.positions[i + 2]]);
  const pr = pts.map(p => [dot(p, r), dot(p, u)]);
  const x0 = Math.min(...pr.map(p => p[0])) - pad, y0 = Math.min(...pr.map(p => p[1])) - pad, x1 = Math.max(...pr.map(p => p[0])) + pad, y1 = Math.max(...pr.map(p => p[1])) + pad;
  const W = Math.ceil((x1 - x0) / res), H = Math.ceil((y1 - y0) / res), near = new Float32Array(W * H).fill(Infinity), far = new Float32Array(W * H).fill(-Infinity);
  const cellOf = p => [(dot(p, r) - x0) / res, (dot(p, u) - y0) / res];
  for (const m of meshes) {
    const P = m.positions, I = m.indices, V = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
    for (let t = 0; t < I.length; t += 3) {
      const A = V(I[t]), B = V(I[t + 1]), C = V(I[t + 2]), a = cellOf(A), b = cellOf(B), c = cellOf(C), za = -dot(A, f), zb = -dot(B, f), zc = -dot(C, f);
      const d = (b[0] - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (b[1] - a[1]); if (Math.abs(d) < 1e-12) continue;
      for (let y = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))); y <= Math.min(H - 1, Math.ceil(Math.max(a[1], b[1], c[1]))); y++)
        for (let x = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))); x <= Math.min(W - 1, Math.ceil(Math.max(a[0], b[0], c[0]))); x++) {
          const px = x + .5, py = y + .5, w1 = ((px - a[0]) * (c[1] - a[1]) - (c[0] - a[0]) * (py - a[1])) / d, w2 = ((b[0] - a[0]) * (py - a[1]) - (px - a[0]) * (b[1] - a[1])) / d, w0 = 1 - w1 - w2;
          if (w0 < -1e-6 || w1 < -1e-6 || w2 < -1e-6) continue;
          const z = w0 * za + w1 * zb + w2 * zc, k = y * W + x; if (z < near[k]) near[k] = z; if (z > far[k]) far[k] = z;
        }
    }
  }
  // holes: flood the empty cells from the border; what is left empty is enclosed
  const lab = new Int32Array(W * H), stack = [];
  for (let k = 0; k < W * H; k++) if (near[k] === Infinity) lab[k] = -1;
  const flood = (k0, v) => { stack.push(k0); lab[k0] = v; let n = 0; while (stack.length) { const k = stack.pop(); n++; const x = k % W, y = (k - x) / W; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const q = Y * W + X; if (lab[q] === -1) { lab[q] = v; stack.push(q); } } } return n; };
  for (let x = 0; x < W; x++) for (const y of [0, H - 1]) if (lab[y * W + x] === -1) flood(y * W + x, -2);
  for (let y = 0; y < H; y++) for (const x of [0, W - 1]) if (lab[y * W + x] === -1) flood(y * W + x, -2);
  const holes = [];
  for (let k = 0; k < W * H; k++) if (lab[k] === -1) { const id = holes.length + 1; const n = flood(k, id); holes.push({id, cells: n}); }
  for (const h of holes) { let sx = 0, sy = 0; for (let k = 0; k < W * H; k++) if (lab[k] === h.id) { sx += k % W; sy += Math.floor(k / W); } h.cx = sx / h.cells; h.cy = sy / h.cells; h.area = h.cells * res * res; }
  holes.sort((a, b) => b.cells - a.cells);
  /** Distance (m, in the projection) from a point to the cells of hole `h` (Infinity beyond `cap`). */
  const holeDistance = (h, p, cap = .01) => {
    const [cx, cy] = cellOf(p), R = Math.ceil(cap / res); let best = Infinity;
    for (let y = Math.max(0, Math.floor(cy) - R); y <= Math.min(H - 1, Math.floor(cy) + R); y++) for (let x = Math.max(0, Math.floor(cx) - R); x <= Math.min(W - 1, Math.floor(cx) + R); x++)
      if (lab[y * W + x] === h.id) best = Math.min(best, Math.hypot(x + .5 - cx, y + .5 - cy) * res);
    return best;
  };
  /** The 3D point on the line of sight through the centre of hole `h` at depth `depth` (along -dir). */
  const holeCenter = (h, depth) => add(add(mul(r, x0 + h.cx * res), mul(u, y0 + h.cy * res)), mul(f, -depth));
  const toCell = p => cellOf(p), depthAt = (x, y) => { const k = Math.round(y) * W + Math.round(x); return [near[k], far[k]]; };
  return {holes, holeDistance, holeCenter, toCell, depthAt, f, r, u, W, H, res, lab};
}

/** Least-squares sphere through points: {c, r}. */
export function fitSphere(pts) {
  // linear fit of x²+y²+z² = 2a·x + 2b·y + 2c·z + d, normal equations solved by Gaussian elimination
  const A = Array.from({length: 4}, () => new Float64Array(4)), B = new Float64Array(4);
  for (const p of pts) { const row = [2 * p[0], 2 * p[1], 2 * p[2], 1], rhs = p[0] * p[0] + p[1] * p[1] + p[2] * p[2]; for (let i = 0; i < 4; i++) { B[i] += row[i] * rhs; for (let j = 0; j < 4; j++) A[i][j] += row[i] * row[j]; } }
  for (let i = 0; i < 4; i++) { let m = i; for (let k = i + 1; k < 4; k++) if (Math.abs(A[k][i]) > Math.abs(A[m][i])) m = k; [A[i], A[m]] = [A[m], A[i]]; [B[i], B[m]] = [B[m], B[i]];
    for (let k = i + 1; k < 4; k++) { const q = A[k][i] / A[i][i]; for (let j = i; j < 4; j++) A[k][j] -= q * A[i][j]; B[k] -= q * B[i]; } }
  const x = new Float64Array(4); for (let i = 3; i >= 0; i--) { let s = B[i]; for (let j = i + 1; j < 4; j++) s -= A[i][j] * x[j]; x[i] = s / A[i][i]; }
  const c = [x[0], x[1], x[2]]; return {c, r: Math.sqrt(x[3] + dot(c, c))};
}

/** Vertices of a mesh as points. */
export const pointsOf = m => { const out = []; for (let i = 0; i < m.positions.length; i += 3) out.push([m.positions[i], m.positions[i + 1], m.positions[i + 2]]); return out; };
/** The point of `pts` farthest along `dir` (optionally only those `keep` accepts). */
export const extremeOf = (pts, dir, keep = () => true) => { let best = null, bv = -Infinity; for (const p of pts) if (keep(p)) { const v = dot(p, dir); if (v > bv) { bv = v; best = p; } } return best; };
export {sub, add, mul, unit, len, dot, cross};

const DIRS = (() => { const out = []; for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) for (const z of [-1, 0, 1]) if (x || y || z) out.push(unit([x, y, z])); return out; })();
const visCache = new Map();
/**
 * Whether a point of a bone surface can be seen from outside (from any of 26 directions). Some bone meshes (the female hip bones of the Human Reference Atlas) carry an inner
 * shell inside the bone; a mark coloured on it would never show, so the marks keep to the visible surface.
 */
export function visibility(name, mesh, tol = .001) {
  if (visCache.has(name)) return visCache.get(name);
  const Ps = DIRS.map(d => projection([mesh], d, Math.abs(d[1]) > .9 ? [0, 0, 1] : [0, 1, 0], .0005));
  const f = p => Ps.some(P => { const [x, y] = P.toCell(p); if (x < 0 || y < 0 || x >= P.W || y >= P.H) return true; const [nr] = P.depthAt(Math.min(P.W - 1, x), Math.min(P.H - 1, y)); return -dot(p, P.f) < nr + tol; });
  visCache.set(name, f); return f;
}
/** Distance from a point to a polyline. */
export function polylineDistance(pts, p) {
  let best = Infinity;
  for (let i = 0; i + 1 < pts.length; i++) { const a = pts[i], ab = sub(pts[i + 1], a), l2 = dot(ab, ab) || 1e-12, t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / l2)); best = Math.min(best, len(sub(p, add(a, mul(ab, t))))); }
  if (pts.length === 1) best = len(sub(p, pts[0]));
  return best;
}
/** Moving average of a polyline (ends kept). */
export function smoothLine(pts, k = 2, it = 2) {
  let cur = pts;
  for (let n = 0; n < it; n++) cur = cur.map((p, i) => { if (i === 0 || i === cur.length - 1) return p; let s = [0, 0, 0], c = 0; for (let j = Math.max(0, i - k); j <= Math.min(cur.length - 1, i + k); j++) { s = add(s, cur[j]); c++; } return mul(s, 1 / c); });
  return cur;
}
/** Points spread over the surface of a mesh about `step` apart (coarse meshes have too few vertices to measure a ridge on). */
export function surfaceSamples(mesh, step = .0015) {
  const out = [];
  for (const t of mesh.tris) {
    const n = Math.max(1, Math.ceil(Math.max(len(sub(t.b, t.a)), len(sub(t.c, t.b)), len(sub(t.a, t.c))) / step));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n; out.push(add(add(mul(t.a, 1 - u - v), mul(t.b, u)), mul(t.c, v))); }
  }
  return out;
}

/**
 * The posterior border of a hip bone seen from the side, from the ischial tuberosity up: for each height the most posterior point. Going up from the tuberosity the border
 * passes the lesser sciatic notch (a shallow hollow), the ischial spine (a point sticking backwards), the greater sciatic notch (a deep hollow) and jumps back at the posterior
 * inferior iliac spine. Returns those heights and points.
 */
export function posteriorBorder(mesh, tuberosity, step = .0025) {
  const prof = new Map();
  for (const p of surfaceSamples(mesh, .0015)) { const k = Math.round(p[1] / step); const v = prof.get(k); if (!v || p[2] < v[2]) prof.set(k, p); }
  const keys = [...prof.keys()].sort((a, b) => a - b), at = k => prof.get(k), z = k => prof.get(k)?.[2] ?? Infinity;
  const ks = keys.filter(k => k * step > tuberosity[1] + .05 && k * step < tuberosity[1] + .14);
  const deep = ks.reduce((a, k) => z(k) > z(a) ? k : a, ks[0]);                       // deepest point of the greater sciatic notch
  let spine = deep; for (let k = deep - 1; k > tuberosity[1] / step; k--) { if (!prof.has(k)) continue; if (z(k) <= z(spine)) spine = k; else if (z(k) > z(spine) + .0015) break; }
  let lesser = spine; for (let k = spine - 1; k > tuberosity[1] / step; k--) { if (!prof.has(k)) continue; if (z(k) >= z(lesser)) lesser = k; else if (z(k) < z(lesser) - .0015) break; }
  let piis = deep; for (let k = deep + 1; k < deep + .05 / step; k++) { if (!prof.has(k)) continue; piis = k; if (z(k) < z(spine) - .002) break; }
  /** The border itself between two heights, as a smoothed line of its most posterior points. */
  const line = (y0, y1) => smoothLine(keys.filter(k => k * step >= y0 && k * step <= y1).map(at), 1, 2);
  return {line, spine: at(spine), deep: at(deep), lesser: at(lesser), piis: at(piis), zAt: y => { const k = Math.round(y / step); for (let d = 0; d < 4; d++) for (const q of [k + d, k - d]) if (prof.has(q)) return z(q); return 0; }};
}

/**
 * The pieces of a patch: its connected parts, grouped when they lie within `gap` of each other (a line broken by a crease stays one piece), each as its own geometry.
 * Specks (fewer than `minTris` triangles or under `minShare` of the patch) are dropped when anything larger is left.
 */
export function islands(g, gap = .006, minTris = 30, minShare = .03) {
  const P = g.positions, I = g.indices, nv = P.length / 3, parent = Int32Array.from({length: nv}, (_, i) => i);
  const find = i => { while (parent[i] !== i) { parent[i] = parent[parent[i]]; i = parent[i]; } return i; }, join = (a, b) => { a = find(a); b = find(b); if (a !== b) parent[a] = b; };
  for (let t = 0; t < I.length; t += 3) { join(I[t], I[t + 1]); join(I[t + 1], I[t + 2]); }
  // join vertices closer than `gap` (grid of `gap` cells)
  const cell = new Map(), key = (x, y, z) => `${x},${y},${z}`, c = v => Math.floor(v / gap);
  for (let i = 0; i < nv; i++) { const k = key(c(P[i * 3]), c(P[i * 3 + 1]), c(P[i * 3 + 2])); let l = cell.get(k); if (!l) cell.set(k, l = []); l.push(i); }
  const reps = new Map(); for (const [k, l] of cell) reps.set(k, l);
  for (let i = 0; i < nv; i++) {
    const cx = c(P[i * 3]), cy = c(P[i * 3 + 1]), cz = c(P[i * 3 + 2]);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) {
      const l = cell.get(key(cx + dx, cy + dy, cz + dz)); if (!l) continue;
      for (const j of l) { if (find(j) === find(i)) continue; const d = Math.hypot(P[i * 3] - P[j * 3], P[i * 3 + 1] - P[j * 3 + 1], P[i * 3 + 2] - P[j * 3 + 2]); if (d < gap) join(i, j); }
    }
  }
  const groups = new Map();
  for (let t = 0; t < I.length; t += 3) { const r = find(I[t]); let l = groups.get(r); if (!l) groups.set(r, l = []); l.push(t); }
  const total = I.length / 3, list = [...groups.values()].sort((a, b) => b.length - a.length);
  const kept = list.filter((l, i) => i === 0 || (l.length >= minTris && l.length >= minShare * total));
  return kept.map(l => {
    const map = new Map(), pos = [], idx = [];
    for (const t of l) for (let k = 0; k < 3; k++) { const v = I[t + k]; if (!map.has(v)) { map.set(v, pos.length / 3); pos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); } idx.push(map.get(v)); }
    return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
  });
}
