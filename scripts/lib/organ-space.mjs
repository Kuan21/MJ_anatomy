import {weld, graphOf} from './organ-mesh.mjs';
// A "space" body for the organ detail packages (the lesser sac, the retroperitoneal space, the peritoneal cavity, the hepatorenal recess): a closed, rounded solid made from a height
// field. The caller gives, for each cell of a regular grid in the (x, y) plane, the z of the front surface and of the back surface of the space (or nothing where there is no space);
// the grid is smoothed, the outline is rounded (the thickness falls to a thin edge over `round` metres, so the body is a soft pillow that hugs the structures that bound it, not a block),
// and the top, the bottom and the rim are written as one watertight mesh.
//   spaceBody({x0, y0, h, nx, ny, front: Float32Array(nx*ny), back: Float32Array(nx*ny)}, {round, passes})  -> {positions, indices}
// A cell has no space where front or back is NaN, or where the front is not at least `minThick` in front of the back.
export function spaceBody(f, {round = .008, passes = 2, minThick = .0015, edge = .0006, maskPasses = 2} = {}) {
  const {x0, y0, h, nx, ny} = f, N = nx * ny, id = (i, j) => j * nx + i;
  let front = Float32Array.from(f.front), back = Float32Array.from(f.back);
  const ok0 = new Uint8Array(N);
  for (let c = 0; c < N; c++) ok0[c] = Number.isFinite(front[c]) && Number.isFinite(back[c]) && front[c] - back[c] >= minThick ? 1 : 0;
  // smooth the mask (majority of the 3 x 3 neighbourhood), twice: removes spikes and pinholes of the outline
  let ok = ok0;
  for (let p = 0; p < maskPasses; p++) { const nx2 = new Uint8Array(N); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { let s = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const a = i + di, b = j + dj; if (a >= 0 && b >= 0 && a < nx && b < ny) s += ok[id(a, b)]; } nx2[id(i, j)] = s >= 5 ? 1 : 0; } ok = nx2; }
  // fill front/back of cells that became inside from the nearest inside neighbours
  for (let pass = 0; pass < 6; pass++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const c = id(i, j); if (!ok[c] || (Number.isFinite(front[c]) && Number.isFinite(back[c]) && front[c] - back[c] >= minThick)) continue;
    let sf = 0, sb = 0, n = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && b >= 0 && a < nx && b < ny) { const d = id(a, b); if (ok[d] && Number.isFinite(front[d]) && Number.isFinite(back[d]) && front[d] - back[d] >= minThick) { sf += front[d]; sb += back[d]; n++; } }
    if (n) { front[c] = sf / n; back[c] = sb / n; }
  }
  for (let c = 0; c < N; c++) if (ok[c] && !(Number.isFinite(front[c]) && Number.isFinite(back[c]))) ok[c] = 0;
  // smooth the two surfaces over the inside cells
  for (let p = 0; p < passes; p++) for (const arr of [front, back]) { const nxt = Float32Array.from(arr);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = id(i, j); if (!ok[c]) continue; let s = arr[c] * 2, w = 2; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && b >= 0 && a < nx && b < ny && ok[id(a, b)]) { s += arr[id(a, b)]; w++; } nxt[c] = s / w; }
    arr.set(nxt); }
  // distance (in cells) from the outline, by a breadth-first sweep from the cells next to the outside
  const dist = new Float32Array(N).fill(1e9), queue = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = id(i, j); if (!ok[c]) continue; let edgeCell = false; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a < 0 || b < 0 || a >= nx || b >= ny || !ok[id(a, b)]) edgeCell = true; if (edgeCell) { dist[c] = 0; queue.push(c); } }
  for (let q = 0; q < queue.length; q++) { const c = queue[q], i = c % nx, j = (c - i) / nx; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) if (a >= 0 && b >= 0 && a < nx && b < ny) { const d = id(a, b); if (ok[d] && dist[d] > dist[c] + 1) { dist[d] = dist[c] + 1; queue.push(d); } } }
  const top = new Float32Array(N), bot = new Float32Array(N);
  for (let c = 0; c < N; c++) { if (!ok[c]) continue; const mid = (front[c] + back[c]) / 2, half = (front[c] - back[c]) / 2, w = Math.min(1, (dist[c] * h + h / 2) / round), s = Math.sqrt(Math.max(0, 1 - (1 - w) ** 2));
    const t = Math.max(edge, half * s); top[c] = mid + t; bot[c] = mid - t; }
  // surface: one vertex per inside cell centre on top and on bottom; quads between four inside cells; the rim joins the top and the bottom along the outline
  const vt = new Int32Array(N).fill(-1), vb = new Int32Array(N).fill(-1), pos = [], idx = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = id(i, j); if (!ok[c]) continue; const x = x0 + i * h, y = y0 + j * h; vt[c] = pos.length / 3; pos.push(x, y, top[c]); vb[c] = pos.length / 3; pos.push(x, y, bot[c]); }
  const quad = (a, b, c, d, flip) => flip ? idx.push(a, c, b, b, c, d) : idx.push(a, b, c, b, d, c);
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i + 1 < nx; i++) {
    const c00 = id(i, j), c10 = id(i + 1, j), c01 = id(i, j + 1), c11 = id(i + 1, j + 1);
    if (ok[c00] && ok[c10] && ok[c01] && ok[c11]) { quad(vt[c00], vt[c10], vt[c01], vt[c11], false); quad(vb[c00], vb[c10], vb[c01], vb[c11], true); }
  }
  // rim: for every edge between two inside cells that borders an outside quad (the quad whose four cells are not all inside), join top and bottom
  const inQuad = (i, j) => i >= 0 && j >= 0 && i + 1 < nx && j + 1 < ny && ok[id(i, j)] && ok[id(i + 1, j)] && ok[id(i, j + 1)] && ok[id(i + 1, j + 1)];
  // horizontal edges (cell (i, j) to (i + 1, j)): the quads above (j) and below (j - 1)
  for (let j = 0; j < ny; j++) for (let i = 0; i + 1 < nx; i++) { const a = id(i, j), b = id(i + 1, j); if (!ok[a] || !ok[b]) continue; const up = inQuad(i, j), dn = inQuad(i, j - 1); if (up === dn) continue;
    if (up) quad(vt[a], vt[b], vb[a], vb[b], true); else quad(vt[a], vt[b], vb[a], vb[b], false); }
  for (let j = 0; j + 1 < ny; j++) for (let i = 0; i < nx; i++) { const a = id(i, j), b = id(i, j + 1); if (!ok[a] || !ok[b]) continue; const rt = inQuad(i, j), lf = inQuad(i - 1, j); if (rt === lf) continue;
    if (rt) quad(vt[a], vt[b], vb[a], vb[b], false); else quad(vt[a], vt[b], vb[a], vb[b], true); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** A regular grid over the box [x0, x0 + nx h] × [y0, y0 + ny h] filled from point sets: the largest z of the points in each cell (`max`) or the smallest (`min`); empty cells are NaN. */
export function zGrid(spec, points, mode = 'max') {
  const {x0, y0, h, nx, ny} = spec, g = new Float32Array(nx * ny).fill(NaN);
  for (const p of points) { const i = Math.round((p[0] - x0) / h), j = Math.round((p[1] - y0) / h); if (i < 0 || j < 0 || i >= nx || j >= ny) continue; const c = j * nx + i; if (Number.isNaN(g[c]) || (mode === 'max' ? p[2] > g[c] : p[2] < g[c])) g[c] = p[2]; }
  return g;
}

/** Fill empty (NaN) cells of a z grid from their filled neighbours, `passes` times (each pass reaches one cell further): bridges the gaps between organs and closes pinholes. */
export function fillGrid(spec, g, passes = 4) {
  const {nx, ny} = spec; let cur = Float32Array.from(g);
  for (let p = 0; p < passes; p++) { const nxt = Float32Array.from(cur);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i; if (!Number.isNaN(cur[c])) continue; let s = 0, n = 0;
      for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1], [i - 1, j - 1], [i + 1, j - 1], [i - 1, j + 1], [i + 1, j + 1]]) if (a >= 0 && b >= 0 && a < nx && b < ny && !Number.isNaN(cur[b * nx + a])) { s += cur[b * nx + a]; n++; }
      if (n) nxt[c] = s / n; }
    cur = nxt; }
  return cur;
}

/**
 * A space that lies against a surface patch (the back of the stomach, the visceral surface of the liver): the triangles of `mesh` whose three vertices are `keep`, thickened to a closed solid.
 * The top surface is the patch itself, moved `lift` along `dirs`' opposite (so it does not sit inside the wall); the bottom is the patch moved `thick[v]` along `dirs[v]` (a unit vector per vertex,
 * or one vector for all). The thickness falls to a thin edge over `round` metres of surface distance from the outline of the patch, so the solid is a soft pillow, not a slab.
 *   adj = graphOf(mesh.positions, mesh.indices) (welded mesh)
 */
export function patchBody(mesh, adj, keep, thick, dirs, dijkstra, {round = .006, edge = .0005, lift = .0003} = {}) {
  const P = mesh.positions, I = mesh.indices, n = P.length / 3, tris = [];
  for (let t = 0; t < I.length; t += 3) if (keep[I[t]] && keep[I[t + 1]] && keep[I[t + 2]]) tris.push(I[t], I[t + 1], I[t + 2]);
  const count = new Map(), key = (a, b) => a < b ? a * n + b : b * n + a;
  for (let t = 0; t < tris.length; t += 3) for (let k = 0; k < 3; k++) { const a = tris[t + k], b = tris[t + (k + 1) % 3], kk = key(a, b); count.set(kk, (count.get(kk) ?? 0) + 1); }
  const onEdge = new Uint8Array(n), rim = [];
  for (let t = 0; t < tris.length; t += 3) for (let k = 0; k < 3; k++) { const a = tris[t + k], b = tris[t + (k + 1) % 3]; if (count.get(key(a, b)) === 1) { onEdge[a] = onEdge[b] = 1; rim.push([a, b]); } }
  const {dist} = dijkstra(adj, [...Array(n).keys()].filter(v => onEdge[v]));
  const dirOf = v => Array.isArray(dirs[0]) ? dirs[v] : dirs;
  const used = new Map(), pos = [], top = v => { const k = v * 2; if (!used.has(k)) { const d = dirOf(v); used.set(k, pos.length / 3); pos.push(P[v * 3] - d[0] * lift, P[v * 3 + 1] - d[1] * lift, P[v * 3 + 2] - d[2] * lift); } return used.get(k); };
  const bot = v => { const k = v * 2 + 1; if (!used.has(k)) { const d = dirOf(v), w = Math.min(1, (dist[v] + .0005) / round), s = Math.sqrt(Math.max(0, 1 - (1 - w) ** 2)), t = Math.max(edge, thick[v] * s);
    used.set(k, pos.length / 3); pos.push(P[v * 3] + d[0] * t, P[v * 3 + 1] + d[1] * t, P[v * 3 + 2] + d[2] * t); } return used.get(k); };
  const idx = [];
  for (let t = 0; t < tris.length; t += 3) { idx.push(top(tris[t]), top(tris[t + 1]), top(tris[t + 2])); idx.push(bot(tris[t]), bot(tris[t + 2]), bot(tris[t + 1])); }
  for (const [a, b] of rim) { const ta = top(a), tb = top(b), ba = bot(a), bb = bot(b); idx.push(ta, ba, tb, tb, ba, bb); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** Taubin smoothing (lambda, mu) of a mesh: rounds the steps of a grid outline and the ridges of a height field without shrinking the body. */
export function taubin(m, iters = 8, lambda = .5, mu = -.53) {
  const w = weld(m.positions, m.indices, 1e-6), adj = graphOf(w.positions, w.indices), P = Float32Array.from(w.positions), n = P.length / 3;
  const step = k => { const nx = Float32Array.from(P); for (let v = 0; v < n; v++) { const nb = [...adj[v].keys()]; if (!nb.length) continue; let sx = 0, sy = 0, sz = 0; for (const u of nb) { sx += P[u * 3]; sy += P[u * 3 + 1]; sz += P[u * 3 + 2]; }
      nx[v * 3] += k * (sx / nb.length - P[v * 3]); nx[v * 3 + 1] += k * (sy / nb.length - P[v * 3 + 1]); nx[v * 3 + 2] += k * (sz / nb.length - P[v * 3 + 2]); } P.set(nx); };
  for (let i = 0; i < iters; i++) { step(lambda); step(mu); }
  return {positions: P, indices: w.indices};
}
