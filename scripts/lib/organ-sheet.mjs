// Sheets with thickness for the organ detail packages (peritoneal folds, omenta, mesenteries): a grid of points G[i][j] becomes a closed slab `t` thick along the grid normals.
import {add, sub, mul, unit, cross} from './organ-supply.mjs';

/** Closed slab from a grid of points (rows i, columns j, every row the same length); thickness t (scalar or (i, j) => t). */
export function slab(G, t) {
  const R = G.length, C = G[0].length, T = typeof t === 'function' ? t : () => t, pos = [], idx = [];
  const at = (i, j) => G[Math.max(0, Math.min(R - 1, i))][Math.max(0, Math.min(C - 1, j))];
  const nrm = (i, j) => unit(cross(sub(at(i + 1, j), at(i - 1, j)), sub(at(i, j + 1), at(i, j - 1))));
  for (const s of [1, -1]) for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) pos.push(...add(G[i][j], mul(nrm(i, j), s * T(i, j) / 2)));
  const top = (i, j) => i * C + j, bot = (i, j) => R * C + i * C + j;
  for (let i = 0; i + 1 < R; i++) for (let j = 0; j + 1 < C; j++) {
    idx.push(top(i, j), top(i + 1, j), top(i, j + 1), top(i, j + 1), top(i + 1, j), top(i + 1, j + 1));
    idx.push(bot(i, j), bot(i, j + 1), bot(i + 1, j), bot(i, j + 1), bot(i + 1, j + 1), bot(i + 1, j));
  }
  // the four borders join the two faces
  const edge = (a, b) => { for (let k = 0; k + 1 < a.length; k++) idx.push(a[k], b[k], a[k + 1], a[k + 1], b[k], b[k + 1]); };
  const rowT = i => Array.from({length: C}, (_, j) => top(i, j)), rowB = i => Array.from({length: C}, (_, j) => bot(i, j));
  const colT = j => Array.from({length: R}, (_, i) => top(i, j)), colB = j => Array.from({length: R}, (_, i) => bot(i, j));
  edge(rowB(0), rowT(0)); edge(rowT(R - 1), rowB(R - 1)); edge(colT(0), colB(0)); edge(colB(C - 1), colT(C - 1));
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** Smooths a grid in place (moving average over the 4 neighbours), keeping the rows and columns listed in `keep`. */
export function smoothGrid(G, passes = 2, keep = () => false) {
  const R = G.length, C = G[0].length;
  for (let p = 0; p < passes; p++) {
    const H = G.map(r => r.map(q => q.slice()));
    for (let i = 1; i + 1 < R; i++) for (let j = 1; j + 1 < C; j++) if (!keep(i, j)) H[i][j] = mul(add(add(G[i - 1][j], G[i + 1][j]), add(G[i][j - 1], G[i][j + 1])), .25);
    for (let i = 0; i < R; i++) for (let j = 0; j < C; j++) G[i][j] = H[i][j];
  }
  return G;
}

/** Closed tube through `pts` with a radius per point (`radii`), `sides` around; ends capped. */
export function tubeVar(pts, radii, sides = 16) {
  const pos = [], idx = [], n = pts.length;
  let ref = [0, 1, 0];
  for (let i = 0; i < n; i++) {
    const tg = unit(sub(pts[Math.min(n - 1, i + 1)], pts[Math.max(0, i - 1)]));
    if (Math.abs(tg[0] * ref[0] + tg[1] * ref[1] + tg[2] * ref[2]) > .9) ref = [1, 0, 0];
    const a = unit(cross(tg, ref)), b = unit(cross(tg, a));
    for (let s = 0; s < sides; s++) { const t = 2 * Math.PI * s / sides; pos.push(...add(pts[i], add(mul(a, Math.cos(t) * radii[i]), mul(b, Math.sin(t) * radii[i])))); }
  }
  for (let i = 0; i + 1 < n; i++) for (let s = 0; s < sides; s++) { const a = i * sides + s, b = i * sides + (s + 1) % sides, c = a + sides, d = b + sides; idx.push(a, c, b, b, c, d); }
  for (const [ring, flip] of [[0, true], [n - 1, false]]) { const c = pos.length / 3; pos.push(...pts[ring]); for (let s = 0; s < sides; s++) { const a = ring * sides + s, b = ring * sides + (s + 1) % sides; if (flip) idx.push(c, b, a); else idx.push(c, a, b); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** A peritoneal fold over a cord: a half shell (from -span to +span radians round `back`, the side away from the wall) of radius r round the path, t thick. */
export function foldOver(path, r, t, back = [0, 0, -1], span = 1.9, cols = 14) {
  const G = [], n = path.length;
  for (let i = 0; i < n; i++) {
    const tg = unit(sub(path[Math.min(n - 1, i + 1)], path[Math.max(0, i - 1)])), b0 = unit(sub(back, mul(tg, back[0] * tg[0] + back[1] * tg[1] + back[2] * tg[2]))), sd = unit(cross(tg, b0)), row = [];
    for (let j = 0; j < cols; j++) { const th = -span + 2 * span * j / (cols - 1), w = Math.max(0, Math.sin(Math.PI * j / (cols - 1))) ** .3; row.push(add(path[i], add(mul(b0, Math.cos(th) * r * w), mul(sd, Math.sin(th) * r)))); }
    G.push(row);
  }
  return slab(G, t);
}
