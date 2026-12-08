// Splits an atlas nerve mesh whose named branches are drawn as one piece (the facial nerve of the Z-Anatomy export carries its temporal, zygomatic, buccal,
// marginal mandibular and cervical branches in the same mesh as the trunk) into the trunk and one mesh per branch, so each branch can be picked, searched and
// asked in the Quiz (使用者 2026-11-29: 切開原網格分支). The shape does not change: every triangle goes to exactly one piece.
//
// How: geodesic distance over the mesh edges from the root end; the ends of the branches are the vertices farthest along within 4 mm; each end is classified by
// where it lies (rules per nerve, below); every vertex takes the class shared by all ends whose path back to the root passes through it, or stays with the trunk
// when ends of different classes share it. Triangles follow their vertices (majority).

/** The meshes split off at build time: not nodes of nervous.glb (scripts/test-body-nerves.mjs counts glb nodes). */
export const SPLIT_BRANCHES = ['Temporal branch of facial nerve', 'Zygomatic branch of facial nerve', 'Buccal branch of facial nerve', 'Marginal mandibular branch of facial nerve', 'Cervical branch of facial nerve'];

/** per mesh name: the root end and the rules that name each branch end (p = end position, s = +1 left / -1 right on x) */
export const SPLITS = {
  'Facial nerve (VII)': {
    root: p => -p[2],   // the intracranial end (internal acoustic meatus) is the most posterior point
    // ctx: mandY = lower border of the mandible near the angle, orbitY = centre of the eyeball, mouthY = lowest point of the maxilla (the upper teeth)
    classify: (p, ctx) => {
      const {mandY, orbitY, mouthY} = ctx;
      if (p[2] < .03 && p[1] > mandY + .03) return null;                     // posterior twigs at ear level (posterior auricular, digastric): stay with the trunk
      if (p[1] < mandY + .006 && p[2] < .035) return 'Cervical branch of facial nerve';   // behind the angle, down into the neck
      if (p[1] > orbitY + .02) return 'Temporal branch of facial nerve';      // up over the zygomatic arch to the temple
      if (p[1] > orbitY - .01) return 'Zygomatic branch of facial nerve';     // forwards to the lateral angle of the orbit
      if (p[1] > mouthY - .012) return 'Buccal branch of facial nerve';       // across the cheek to the upper lip and the nose
      return 'Marginal mandibular branch of facial nerve';                     // along the lower border of the mandible to the lower lip and chin
    },
  },
};

import fs from 'node:fs';
const root = new URL('../../', import.meta.url);

/** The landmarks the rules use, measured on the atlas bones (public/models/atlas.json and its packages): the lower border of the mandible near each angle, the
 * lowest point of each maxilla, the centre of the eyeball (eye detail atlas). */
let ctxCache = null;
export function splitContext() {
  if (ctxCache) return ctxCache;
  const atlas = JSON.parse(fs.readFileSync(new URL('public/models/atlas.json', root))), chunks = new Map();
  const chunk = i => { if (!chunks.has(i)) chunks.set(i, fs.readFileSync(new URL('public' + atlas.chunks[i].url, root))); return chunks.get(i); };
  const pts = name => { const p = atlas.parts.find(x => x.name === name); if (!p) throw new Error('nerve-split: no ' + name); const b = chunk(p.chunk), f = new Float32Array(b.buffer.slice(b.byteOffset + p.positions, b.byteOffset + p.positions + p.vertexCount * 12)), o = []; for (let i = 0; i < f.length; i += 3) o.push([f[i], f[i + 1], f[i + 2]]); return o; };
  const mand = pts('Mandible'), eye = JSON.parse(fs.readFileSync(new URL('public/models/eye/eye-atlas.json', root))).globe.center;
  const side = s => ({mandY: Math.min(...mand.filter(p => p[0] * s > .03).map(p => p[1])), orbitY: eye[1], mouthY: Math.min(...pts(s > 0 ? 'Left maxilla' : 'Right maxilla').map(p => p[1])) - .004});
  return ctxCache = {l: side(1), r: side(-1)};
}

const key = (a, b) => a < b ? a * 4294967296 + b : b * 4294967296 + a;

/** Geodesic (edge-length Dijkstra) distance from vertex `src` over the mesh. */
function geodesic(positions, indices, src) {
  const n = positions.length / 3, adj = Array.from({length: n}, () => []);
  const L = (a, b) => Math.hypot(positions[a * 3] - positions[b * 3], positions[a * 3 + 1] - positions[b * 3 + 1], positions[a * 3 + 2] - positions[b * 3 + 2]);
  const seen = new Set();
  for (let t = 0; t < indices.length; t += 3) for (const [a, b] of [[indices[t], indices[t + 1]], [indices[t + 1], indices[t + 2]], [indices[t + 2], indices[t]]]) { const k = key(a, b); if (seen.has(k)) continue; seen.add(k); const l = L(a, b); adj[a].push([b, l]); adj[b].push([a, l]); }
  // the export draws a nerve as several tube pieces that only touch where they meet: vertices of different pieces within 1.5 mm are joined too
  const par = Int32Array.from({length: n}, (_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let t = 0; t < indices.length; t += 3) { par[f(indices[t])] = f(indices[t + 1]); par[f(indices[t + 1])] = f(indices[t + 2]); }
  const R = .0015, cell = new Map(), ck = (x, y, z) => `${Math.floor(x / R)},${Math.floor(y / R)},${Math.floor(z / R)}`;
  for (let i = 0; i < n; i++) { const k = ck(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]); (cell.get(k) ?? cell.set(k, []).get(k)).push(i); }
  for (let i = 0; i < n; i++) {
    const x = Math.floor(positions[i * 3] / R), y = Math.floor(positions[i * 3 + 1] / R), z = Math.floor(positions[i * 3 + 2] / R);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const j of cell.get(`${x + a},${y + b},${z + c}`) ?? []) {
      if (j <= i || f(i) === f(j)) continue; const l = L(i, j); if (l < R) { adj[i].push([j, l]); adj[j].push([i, l]); }
    }
  }
  const d = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1); d[src] = 0;
  // binary heap
  const h = [[0, src]], push = x => { h.push(x); let i = h.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (h[p][0] <= h[i][0]) break; [h[p], h[i]] = [h[i], h[p]]; i = p; } };
  const pop = () => { const top = h[0], last = h.pop(); if (h.length) { h[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < h.length && h[l][0] < h[m][0]) m = l; if (r < h.length && h[r][0] < h[m][0]) m = r; if (m === i) break; [h[m], h[i]] = [h[i], h[m]]; i = m; } } return top; };
  while (h.length) { const [dv, v] = pop(); if (dv > d[v]) continue; for (const [u, l] of adj[v]) if (dv + l < d[u]) { d[u] = dv + l; prev[u] = v; push([d[u], u]); } }
  return {d, prev, adj};
}

/** Returns null when the mesh is not split, else [{name, positions, indices}] (the trunk keeps the original name). */
export function splitNerve(name, positions, indices, ctx) {
  const base = name.replace(/\.(l|r)(\.\d+)?$/, ''), rule = SPLITS[base];
  if (!rule) return null;
  ctx ??= splitContext()[/\.l(\.\d+)?$/.test(name) ? 'l' : 'r'];
  const n = positions.length / 3, P = i => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  let root = 0; for (let i = 1; i < n; i++) if (rule.root(P(i)) > rule.root(P(root))) root = i;
  const {d, prev, adj} = geodesic(positions, indices, root);
  // branch ends: farthest vertex within 4 mm (local maxima of the distance), at least 15 mm from the root
  const ends = [];
  for (let i = 0; i < n; i++) {
    if (!isFinite(d[i]) || d[i] < .015) continue;
    let max = true; const stack = [i], vis = new Set([i]);
    while (stack.length && max) { const v = stack.pop(); for (const [u] of adj[v]) { if (vis.has(u)) continue; const q = P(u), p = P(i); if (Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) > .004) continue; vis.add(u); if (d[u] > d[i]) { max = false; break; } stack.push(u); } }
    if (max) ends.push(i);
  }
  const cls = new Map();   // vertex → class (null = shared by several)
  const endInfo = [];
  for (const e of ends) {
    const c = rule.classify(P(e), ctx); endInfo.push({end: P(e), cls: c});
    for (let v = e; v !== -1; v = prev[v]) { const had = cls.get(v); if (had === undefined) cls.set(v, c); else if (had !== c) cls.set(v, null); }
  }
  // vertices off every end path (the sides of the tube) take the class of their nearest path vertex by distance along the mesh: flood from path vertices
  const label = new Array(n).fill(undefined); const queue = [];
  for (const [v, c] of cls) { label[v] = c; queue.push(v); }
  for (let q = 0; q < queue.length; q++) { const v = queue[q]; for (const [u] of adj[v]) if (label[u] === undefined) { label[u] = label[v]; queue.push(u); } }
  const side = name.match(/\.(l|r)(\.\d+)?$/)?.[0] ?? '';
  const tri = [];
  for (let t = 0; t < indices.length; t += 3) {
    const ls = [label[indices[t]], label[indices[t + 1]], label[indices[t + 2]]].map(x => x ?? null);
    tri.push(ls[0] === ls[1] || ls[0] === ls[2] ? ls[0] : ls[1] === ls[2] ? ls[1] : null);
  }
  // The export draws some stretches twice (two tube pieces lying on each other where a branch leaves its stem). Split apart, the two copies would be coincident
  // faces of two meshes (z-fighting): a branch face within 1.2 mm of a face of another branch or of the trunk that faces the same way (the two copies are tessellated differently) goes to the trunk, so each stretch belongs to one mesh only.
  {
    const C = .0012, cell = new Map(), key3 = (x, y, z) => `${Math.floor(x / C)},${Math.floor(y / C)},${Math.floor(z / C)}`, mid = t => [0, 1, 2].map(a => (positions[indices[t * 3] * 3 + a] + positions[indices[t * 3 + 1] * 3 + a] + positions[indices[t * 3 + 2] * 3 + a]) / 3);
    const mids = tri.map((_, t) => mid(t));
    const nrm = t => { const p = k => [0, 1, 2].map(a => positions[indices[t * 3 + k] * 3 + a]), a = p(0), b = p(1), c = p(2), u = [0, 1, 2].map(i => b[i] - a[i]), v = [0, 1, 2].map(i => c[i] - a[i]);
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; return n.map(x => x / l); };
    mids.forEach((m, t) => { const k = key3(...m); (cell.get(k) ?? cell.set(k, []).get(k)).push(t); });   // the trunk's faces too
    const shared = new Set();
    mids.forEach((m, t) => { if (tri[t] === null) return; const [x, y, z] = m.map(v => Math.floor(v / C));
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const u of cell.get(`${x + a},${y + b},${z + c}`) ?? []) {
        if (tri[u] !== tri[t] && Math.hypot(mids[u][0] - m[0], mids[u][1] - m[1], mids[u][2] - m[2]) < C && nrm(u).reduce((a, v, i) => a + v * nrm(t)[i], 0) > .8) { shared.add(t); shared.add(u); }
      } });
    for (const t of shared) tri[t] = null;
  }
  const groups = new Map();
  tri.forEach((c, t) => { const g = groups.get(c) ?? []; g.push(indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2]); groups.set(c, g); });
  const out = [];
  for (const [c, idx] of groups) {
    const map = new Map(), pos = []; const ind = new Uint32Array(idx.length);
    idx.forEach((v, k) => { if (!map.has(v)) { map.set(v, map.size); pos.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]); } ind[k] = map.get(v); });
    out.push({name: c === null ? name : c + side, positions: new Float32Array(pos), indices: ind, trunk: c === null});
  }
  out.sort((a, b) => (b.trunk ? 1 : 0) - (a.trunk ? 1 : 0));
  return {pieces: out, ends: endInfo};
}
