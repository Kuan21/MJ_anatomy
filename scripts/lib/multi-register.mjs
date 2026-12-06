// Registers one reference assembly onto several atlas organs at once. Each group is a set of outer-surface points of the reference (for example the prostate, or the seminal vesicles) and
// the atlas mesh it has to lie on. For every group: a box fit (scale and shift per axis: the reference and the atlas share their axes), a few iterated closest-point passes of the same fit, then
// all groups give landmark pairs for one smooth thin-plate warp (kernel r plus an affine part), so ducts and tubes that join the groups move along smoothly and stay joined.
// Plain functions; lengths in metres. Returns {apply(positions) -> new Float32Array, report}.
import {closestOnMesh} from './surface-register.mjs';

const solve = (A, B) => {
  const n = A.length, m = B[0].length, M = A.map((r, i) => [...r, ...B[i]]);
  for (let c = 0; c < n; c++) {
    let p = c; for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; [M[c], M[p]] = [M[p], M[c]];
    const d = M[c][c]; for (let k = c; k < n + m; k++) M[c][k] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f) for (let k = c; k < n + m; k++) M[r][k] -= f * M[c][k]; }
  }
  return M.map(r => r.slice(n));
};
const vert = (P, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
const box = P => { const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], P[i + k]); mx[k] = Math.max(mx[k], P[i + k]); } return {mn, mx}; };

export function registerGroups(groups, {perGroup = 160, smooth = 1e-9, passes = 10} = {}) {
  const lm = [], target = [], report = [];
  for (const g of groups) {
    const nv = g.points.length / 3, stride = Math.max(1, Math.floor(nv / 400)), sample = []; for (let i = 0; i < nv; i += stride) sample.push(vert(g.points, i));
    const br = box(g.points), ba = box(g.atlas.positions);
    // box start: per-axis scale and shift (the axes of the reference and the atlas agree)
    let S = [0, 1, 2].map(k => (ba.mx[k] - ba.mn[k]) / (br.mx[k] - br.mn[k])), T = [0, 1, 2].map(k => ba.mn[k] - S[k] * br.mn[k]);
    if (g.uniform) { const s = Math.cbrt(S[0] * S[1] * S[2]); S = [s, s, s]; T = [0, 1, 2].map(k => (ba.mn[k] + ba.mx[k]) / 2 - s * (br.mn[k] + br.mx[k]) / 2); }
    const f = p => [p[0] * S[0] + T[0], p[1] * S[1] + T[1], p[2] * S[2] + T[2]];
    for (let it = 0; it < (g.box ? 0 : passes); it++) {
      const src = sample.map(f), dst = src.map(p => closestOnMesh(g.atlas, p).point);
      for (let k = 0; k < 3; k++) { // per-axis regression of the closest points on the points before the pass
        let sx = 0, sy = 0, sxx = 0, sxy = 0; const n = src.length; src.forEach((p, i) => { sx += p[k]; sy += dst[i][k]; sxx += p[k] * p[k]; sxy += p[k] * dst[i][k]; });
        const den = n * sxx - sx * sx || 1, a = g.uniform ? 1 : (n * sxy - sx * sy) / den, b = (sy - a * sx) / n; S[k] *= a; T[k] = T[k] * a + b;
      }
    }
    const step = Math.max(1, Math.floor(nv / perGroup)); let count = 0;
    for (let i = 0; i < nv; i += step) { const p = vert(g.points, i); lm.push(p); target.push(closestOnMesh(g.atlas, f(p)).point); count++; }
    report.push({name: g.name, scaleMm: S.map(v => +v.toFixed(3)), landmarks: count});
  }
  const n = lm.length, size = n + 4, K = Array.from({length: size}, () => new Array(size).fill(0)), B = Array.from({length: size}, () => [0, 0, 0]);
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) K[i][j] = Math.hypot(lm[i][0] - lm[j][0], lm[i][1] - lm[j][1], lm[i][2] - lm[j][2]);
    K[i][i] += smooth; K[i][n] = 1; K[i][n + 1] = lm[i][0]; K[i][n + 2] = lm[i][1]; K[i][n + 3] = lm[i][2];
    K[n][i] = 1; K[n + 1][i] = lm[i][0]; K[n + 2][i] = lm[i][1]; K[n + 3][i] = lm[i][2];
    for (let k = 0; k < 3; k++) B[i][k] = target[i][k] - lm[i][k];
  }
  const W = solve(K, B);
  const apply = positions => {
    const out = new Float32Array(positions.length);
    for (let v = 0; v < positions.length; v += 3) {
      const p = [positions[v], positions[v + 1], positions[v + 2]], o = [0, 1, 2].map(k => W[n][k] + W[n + 1][k] * p[0] + W[n + 2][k] * p[1] + W[n + 3][k] * p[2]);
      for (let i = 0; i < n; i++) { const r = Math.hypot(p[0] - lm[i][0], p[1] - lm[i][1], p[2] - lm[i][2]); o[0] += W[i][0] * r; o[1] += W[i][1] * r; o[2] += W[i][2] * r; }
      out[v] = p[0] + o[0]; out[v + 1] = p[1] + o[1]; out[v + 2] = p[2] + o[2];
    }
    return out;
  };
  // how well each group lies on its atlas organ after the warp
  for (const g of groups) { const nv = g.points.length / 3, stride = Math.max(1, Math.floor(nv / 200)); const sp = []; for (let i = 0; i < nv; i += stride) sp.push(...vert(g.points, i)); const w = apply(new Float32Array(sp)); let s = 0, m = 0, c = 0; for (let i = 0; i < w.length; i += 3) { const d = closestOnMesh(g.atlas, [w[i], w[i + 1], w[i + 2]]).dist; s += d; m = Math.max(m, d); c++; } const r = report.find(x => x.name === g.name); r.meanMm = +(s / c * 1000).toFixed(2); r.maxMm = +(m * 1000).toFixed(2); }
  return {apply, report};
}
