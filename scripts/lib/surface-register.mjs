// Registers a reference organ onto an atlas organ: a principal-axis start, an affine fit by iterated closest points on the atlas surface, then a smooth thin-plate warp
// (kernel r, plus an affine part) through 300 landmark pairs, so the reference surface lies on the atlas surface while everything inside it moves along smoothly.
// Plain functions on {positions: Float32Array, indices: Uint32Array}; lengths in metres.
const len3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crossP = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const vert = (P, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];

/** Centre, standard deviations and axes (largest first) of a point cloud. */
export function principal(P) {
  const n = P.length / 3, c = [0, 0, 0]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n;
  const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < P.length; i += 3) for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) M[r][q] += (P[i + r] - c[r]) * (P[i + q] - c[q]) / n;
  const V = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  for (let it = 0; it < 80; it++) {
    let p = 0, q = 1, mx = 0; for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) if (Math.abs(M[i][j]) > mx) { mx = Math.abs(M[i][j]); p = i; q = j; }
    if (mx < 1e-16) break; const th = .5 * Math.atan2(2 * M[p][q], M[q][q] - M[p][p]), cs = Math.cos(th), sn = Math.sin(th);
    for (let k = 0; k < 3; k++) { const a = M[k][p], b = M[k][q]; M[k][p] = cs * a - sn * b; M[k][q] = sn * a + cs * b; }
    for (let k = 0; k < 3; k++) { const a = M[p][k], b = M[q][k]; M[p][k] = cs * a - sn * b; M[q][k] = sn * a + cs * b; }
    for (let k = 0; k < 3; k++) { const a = V[k][p], b = V[k][q]; V[k][p] = cs * a - sn * b; V[k][q] = sn * a + cs * b; }
  }
  const ev = [M[0][0], M[1][1], M[2][2]], ord = [0, 1, 2].sort((x, y) => ev[y] - ev[x]);
  return {c, sd: ord.map(i => Math.sqrt(ev[i])), axes: ord.map(i => [V[0][i], V[1][i], V[2][i]])};
}

/** Closest point of triangle (a, b, c) to p. */
function closestOnTriangle(p, a, b, c) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const d1 = dot(ab, ap), d2 = dot(ac, ap); if (d1 <= 0 && d2 <= 0) return a;
  const bp = [p[0] - b[0], p[1] - b[1], p[2] - b[2]], d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return b;
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) { const v = d1 / (d1 - d3); return [a[0] + ab[0] * v, a[1] + ab[1] * v, a[2] + ab[2] * v]; }
  const cp = [p[0] - c[0], p[1] - c[1], p[2] - c[2]], d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return c;
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) { const w = d2 / (d2 - d6); return [a[0] + ac[0] * w, a[1] + ac[1] * w, a[2] + ac[2] * w]; }
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { const w = (d4 - d3) / ((d4 - d3) + (d5 - d6)); return [b[0] + (c[0] - b[0]) * w, b[1] + (c[1] - b[1]) * w, b[2] + (c[2] - b[2]) * w]; }
  const den = 1 / (va + vb + vc), v = vb * den, w = vc * den; return [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w];
}

/** Closest point on a mesh surface (brute force over the triangles). */
export function closestOnMesh(mesh, p) {
  let best = null, bd = Infinity; const {positions: P, indices: I} = mesh;
  for (let t = 0; t < I.length; t += 3) { const q = closestOnTriangle(p, vert(P, I[t]), vert(P, I[t + 1]), vert(P, I[t + 2])), d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2; if (d < bd) { bd = d; best = q; } }
  return {point: best, dist: Math.sqrt(bd)};
}

/** Mean distance from sample points of `from` to the surface `to` (metres). */
export function surfaceDistance(fromPositions, to, step = 1) {
  let s = 0, n = 0, mx = 0; for (let i = 0; i < fromPositions.length / 3; i += step) { const d = closestOnMesh(to, vert(fromPositions, i)).dist; s += d; n++; if (d > mx) mx = d; } return {mean: s / n, max: mx};
}

/** Solves A x = b (n x n, Gaussian elimination with partial pivoting); b has m columns. */
function solve(A, B) {
  const n = A.length, m = B[0].length, M = A.map((r, i) => [...r, ...B[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let k = c; k < n + m; k++) M[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k < n + m; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(r => r.slice(n));
}

/**
 * Warp of the reference organ `ref` (its outer surface) onto the atlas organ `atlas`. Returns {apply(positions) -> new Float32Array, report}. `start` = {sign: [s0, s1]} picks the
 * principal-axis start (the sign of the first two axes); by default all four are tried and the best chamfer distance wins.
 */
export function registerSurface(ref, atlas, {landmarks = 300, smooth = 1e-9, passes = 12, anchors = []} = {}) {
  const sa = principal(atlas.positions), sr = principal(ref.positions), sc = sa.sd.map((v, i) => v / sr.sd[i]);
  const frame = (s) => { const e = [sr.axes[0].map(v => v * s[0]), sr.axes[1].map(v => v * s[1])]; e.push(crossP(e[0], e[1])); const f = [sa.axes[0], sa.axes[1], crossP(sa.axes[0], sa.axes[1])]; return {e, f}; };
  const start = s => { const {e, f} = frame(s); return p => { const d = [p[0] - sr.c[0], p[1] - sr.c[1], p[2] - sr.c[2]], co = e.map(ax => dot(ax, d)), o = [sa.c[0], sa.c[1], sa.c[2]]; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) o[k] += co[i] * sc[i] * f[i][k]; return o; }; };
  const sample = []; const nv = ref.positions.length / 3, stride = Math.max(1, Math.floor(nv / 500)); for (let i = 0; i < nv; i += stride) sample.push(vert(ref.positions, i));
  const atlasV = []; for (let i = 0; i < atlas.positions.length / 3; i++) atlasV.push(vert(atlas.positions, i));
  const chamfer = f => { let a = 0, b = 0; for (const p of sample) a += closestOnMesh(atlas, f(p)).dist; const mapped = sample.map(f); for (const q of atlasV) { let m = Infinity; for (const p of mapped) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < m) m = d; } b += m; } return (a / sample.length + b / atlasV.length) / 2; };
  // anchors: [{ref: point of the reference, to: point of the atlas}] settle which of the four starts is the right one for a nearly symmetric organ (the cost adds the mean anchor distance)
  let best = null; for (const s of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const f = start(s), c = chamfer(f) + (anchors.length ? anchors.reduce((t, a) => t + len3(f(a.ref), a.to), 0) / anchors.length : 0); if (!best || c < best.c) best = {s, c, f}; }
  // affine refinement: iterated closest points (affine least squares from the sample to its closest atlas points)
  let f = best.f, A = null;
  for (let it = 0; it < passes; it++) {
    const src = sample.map(p => f(p)), dst = src.map(p => closestOnMesh(atlas, p).point), n = src.length;
    const X = src.map(p => [p[0], p[1], p[2], 1]), XtX = Array.from({length: 4}, () => new Array(4).fill(0)), XtY = Array.from({length: 4}, () => new Array(3).fill(0));
    for (let i = 0; i < n; i++) for (let r = 0; r < 4; r++) { for (let c = 0; c < 4; c++) XtX[r][c] += X[i][r] * X[i][c]; for (let c = 0; c < 3; c++) XtY[r][c] += X[i][r] * dst[i][c]; }
    for (let r = 0; r < 4; r++) XtX[r][r] += 1e-12;
    const W = solve(XtX, XtY), prev = f; f = p => { const q = prev(p); return [0, 1, 2].map(k => q[0] * W[0][k] + q[1] * W[1][k] + q[2] * W[2][k] + W[3][k]); };
  }
  const afterAffine = chamfer(f);
  // thin-plate warp through landmark pairs: reference surface point (after the affine) -> closest atlas surface point
  const lm = [], step = Math.max(1, Math.floor(nv / landmarks)); for (let i = 0; i < nv; i += step) lm.push(f(vert(ref.positions, i)));
  const target = lm.map(p => closestOnMesh(atlas, p).point), n = lm.length, size = n + 4, K = Array.from({length: size}, () => new Array(size).fill(0)), B = Array.from({length: size}, () => [0, 0, 0]);
  for (let i = 0; i < n; i++) { for (let j = 0; j < n; j++) K[i][j] = Math.hypot(lm[i][0] - lm[j][0], lm[i][1] - lm[j][1], lm[i][2] - lm[j][2]); K[i][i] += smooth; K[i][n] = 1; K[i][n + 1] = lm[i][0]; K[i][n + 2] = lm[i][1]; K[i][n + 3] = lm[i][2]; K[n][i] = 1; K[n + 1][i] = lm[i][0]; K[n + 2][i] = lm[i][1]; K[n + 3][i] = lm[i][2]; B[i] = target[i].map((v, k) => v - lm[i][k]); }
  const Wt = solve(K, B);
  const warp = p => { let o = [Wt[n][0] + Wt[n + 1][0] * p[0] + Wt[n + 2][0] * p[1] + Wt[n + 3][0] * p[2], Wt[n][1] + Wt[n + 1][1] * p[0] + Wt[n + 2][1] * p[1] + Wt[n + 3][1] * p[2], Wt[n][2] + Wt[n + 1][2] * p[0] + Wt[n + 2][2] * p[1] + Wt[n + 3][2] * p[2]];
    for (let i = 0; i < n; i++) { const r = Math.hypot(p[0] - lm[i][0], p[1] - lm[i][1], p[2] - lm[i][2]); o[0] += Wt[i][0] * r; o[1] += Wt[i][1] * r; o[2] += Wt[i][2] * r; } return [p[0] + o[0], p[1] + o[1], p[2] + o[2]]; };
  const total = p => warp(f(p));
  const apply = positions => { const out = new Float32Array(positions.length); for (let i = 0; i < positions.length; i += 3) { const q = total([positions[i], positions[i + 1], positions[i + 2]]); out[i] = q[0]; out[i + 1] = q[1]; out[i + 2] = q[2]; } return out; };
  const warped = new Float32Array(sample.length * 3); sample.forEach((p, i) => { const q = total(p); warped.set(q, i * 3); });
  const fit = surfaceDistance(warped, atlas), after = {mean: fit.mean, max: fit.max};
  return {apply, report: {startSign: best.s, startChamferMm: +(best.c * 1000).toFixed(2), affineChamferMm: +(afterAffine * 1000).toFixed(2), warpMeanMm: +(after.mean * 1000).toFixed(2), warpMaxMm: +(after.max * 1000).toFixed(2), landmarks: n}};
}
