// Branching centreline (skeleton graph) of a vessel mesh, for the blood-flow animation.
// scripts/lib/leg-centreline.mjs follows one trunk between two tips; that is not enough here: a vessel mesh branches, a short wide trunk (hepatic portal vein) has bumps that look
// like tips, and some meshes are cut into pieces that touch (posterior division of the left renal artery). This one cuts the surface into rings of equal distance along the surface
// from one end: every connected ring gives one centre point, and neighbouring rings are joined. A ring that splits in two is a fork, so branches and loops come out by themselves.
// Pieces are joined only where they touch (BRIDGE); a wider gap stays a gap and is reported, never bridged. Units: metres.
const key3 = (x, y, z, q) => `${Math.round(x / q)},${Math.round(y / q)},${Math.round(z / q)}`;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

export const BIN = .002, BRIDGE = .0008;

/** Points in a hash grid of `cell` metres; near(p) yields the indices of the points in the 27 cells around p. */
export function pointGrid(points, cell) {
  const map = new Map(), k = p => p.map(v => Math.floor(v / cell));
  points.forEach((p, i) => { const s = k(p).join(','); (map.get(s) ?? map.set(s, []).get(s)).push(i); });
  return {near: p => { const [a, b, c] = k(p), out = []; for (let x = a - 1; x <= a + 1; x++) for (let y = b - 1; y <= b + 1; y++) for (let z = c - 1; z <= c + 1; z++) { const l = map.get(`${x},${y},${z}`); if (l) out.push(...l); } return out; }};
}

/** Welds equal vertices and splits long edges, so that every edge is shorter than `max` (a ring then never skips a triangle). */
export function fineMesh({positions, indices}, max) {
  const pts = [], ids = new Map(), of = new Int32Array(positions.length / 3);
  for (let i = 0; i < of.length; i++) { const p = [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]], k = key3(...p, 2e-5); let v = ids.get(k); if (v === undefined) { v = pts.length; ids.set(k, v); pts.push(p); } of[i] = v; }
  let tris = []; for (let i = 0; i < indices.length; i += 3) { const t = [of[indices[i]], of[indices[i + 1]], of[indices[i + 2]]]; if (t[0] !== t[1] && t[1] !== t[2] && t[0] !== t[2]) tris.push(t); }
  for (let round = 0; round < 12; round++) {
    const mid = new Map(), split = (a, b) => { if (dist(pts[a], pts[b]) <= max) return -1; const k = a < b ? a * 1e7 + b : b * 1e7 + a; let m = mid.get(k); if (m === undefined) { m = pts.length; pts.push([0, 1, 2].map(i => (pts[a][i] + pts[b][i]) / 2)); mid.set(k, m); } return m; };
    const next = []; let any = false;
    for (const [a, b, c] of tris) {
      const ab = split(a, b), bc = split(b, c), ca = split(c, a), n = (ab >= 0) + (bc >= 0) + (ca >= 0);
      if (!n) { next.push([a, b, c]); continue; } any = true;
      if (n === 3) next.push([a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]);
      else if (n === 1) { if (ab >= 0) next.push([a, ab, c], [ab, b, c]); else if (bc >= 0) next.push([a, b, bc], [a, bc, c]); else next.push([a, b, ca], [ca, b, c]); }
      else if (ab < 0) next.push([c, ca, bc], [ca, a, b], [ca, b, bc]); else if (bc < 0) next.push([a, ab, ca], [ab, b, c], [ab, c, ca]); else next.push([b, bc, ab], [bc, c, a], [bc, a, ab]);
    }
    tris = next; if (!any) break;
  }
  return {pts, tris};
}

export class Heap {
  constructor() { this.a = []; }
  get size() { return this.a.length; }
  push(d, v) { const a = this.a; a.push([d, v]); let i = a.length - 1; while (i) { const p = (i - 1) >> 1; if (a[p][0] <= a[i][0]) break; [a[p], a[i]] = [a[i], a[p]]; i = p; } }
  pop() { const a = this.a, top = a[0], last = a.pop(); if (a.length) { a[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < a.length && a[l][0] < a[m][0]) m = l; if (r < a.length && a[r][0] < a[m][0]) m = r; if (m === i) break; [a[m], a[i]] = [a[i], a[m]]; i = m; } } return top; }
}
/** Shortest distances over an adjacency list [[to, length], …] from several sources [[node, start], …]. */
export function shortest(adj, sources) {
  const d = new Float64Array(adj.length).fill(Infinity), prev = new Int32Array(adj.length).fill(-1), h = new Heap();
  for (const [s, at = 0] of sources) if (at < d[s]) { d[s] = at; h.push(at, s); }
  while (h.size) { const [x, v] = h.pop(); if (x > d[v]) continue; for (const [u, w] of adj[v]) if (x + w < d[u]) { d[u] = x + w; prev[u] = v; h.push(x + w, u); } }
  return {d, prev};
}

/**
 * Skeleton of a vessel mesh: {nodes: [{p, r}], adj: [[ [to, length], … ], …], pieces, loose, cover, pts, tris}.
 * pieces: mesh pieces after joining those that touch; loose: about how far (wall to wall, mm) each further piece is from the earlier ones; cover: share of the surface that lies close to the centreline.
 */
export function skeletonOf(mesh, {bin = BIN, bridge = BRIDGE, minPiece = .004} = {}) {
  const {pts, tris} = fineMesh(mesh, bin * .8), n = pts.length, adj = Array.from({length: n}, () => []), seen = new Set();
  const link = (a, b) => { const k = a < b ? a * 1e7 + b : b * 1e7 + a; if (seen.has(k)) return; seen.add(k); const w = dist(pts[a], pts[b]); adj[a].push([b, w]); adj[b].push([a, w]); };
  for (const [a, b, c] of tris) { link(a, b); link(b, c); link(c, a); }
  const label = () => { const l = new Int32Array(n).fill(-1); let k = 0; for (let i = 0; i < n; i++) if (l[i] < 0) { const st = [i]; l[i] = k; while (st.length) for (const [u] of adj[st.pop()]) if (l[u] < 0) { l[u] = k; st.push(u); } k++; } return {l, k}; };
  let {l: piece, k: count} = label(); const cut = count;
  if (count > 1) { const g = pointGrid(pts, bridge); for (let i = 0; i < n; i++) for (const j of g.near(pts[i])) if (j > i && piece[i] !== piece[j] && dist(pts[i], pts[j]) <= bridge) link(i, j); ({l: piece, k: count} = label()); }
  const members = Array.from({length: count}, () => []); for (let i = 0; i < n; i++) members[piece[i]].push(i);
  const nodes = [], out = [], loose = [], shells = [];
  const area = new Float64Array(n); for (const [a, b, c] of tris) { const u = [0, 1, 2].map(i => pts[b][i] - pts[a][i]), v = [0, 1, 2].map(i => pts[c][i] - pts[a][i]), s = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) / 6; area[a] += s; area[b] += s; area[c] += s; }
  const size = m => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (const v of m) for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], pts[v][a]); hi[a] = Math.max(hi[a], pts[v][a]); } return dist(lo, hi); };
  members.sort((a, b) => size(b) - size(a));
  members.forEach((m, rank) => {
    if (rank && size(m) < minPiece) return;   // crumbs of a few triangles
    const first = nodes.length; pieceSkeleton(m, nodes, out); shells.push({from: first, to: nodes.length, label: piece[m[0]]});
    if (rank) { let best = Infinity; for (let i = first; i < nodes.length; i++) for (let j = 0; j < first; j++) best = Math.min(best, Math.max(0, dist(nodes[i].p, nodes[j].p) - nodes[i].r - nodes[j].r)); loose.push(+(best * 1000).toFixed(1)); }
  });
  function pieceSkeleton(m, nodesOut, adjOut) {
    const far = d => m.reduce((a, v) => Number.isFinite(d[v]) && d[v] > d[a] ? v : a, m[0]);
    const end = far(shortest(adj, [[m[0]]]).d), {d} = shortest(adj, [[end]]);
    // rings: vertices in the same distance bin that hang together
    const node = new Int32Array(n).fill(-1), ring = [], binOf = v => Math.floor(d[v] / bin);
    for (const s of m) if (node[s] < 0) { const k = ring.length, vs = [s], b = binOf(s); node[s] = k; for (let i = 0; i < vs.length; i++) for (const [u] of adj[vs[i]]) if (node[u] < 0 && binOf(u) === b) { node[u] = k; vs.push(u); } ring.push({vs, b}); }
    const nb = ring.map(() => new Set()); for (const v of m) for (const [u] of adj[v]) if (node[u] !== node[v]) nb[node[v]].add(node[u]);
    const N = ring.map(({vs}) => { let w = 0; const c = [0, 0, 0]; for (const v of vs) { const a = area[v] + 1e-12; w += a; for (let i = 0; i < 3; i++) c[i] += pts[v][i] * a; } for (let i = 0; i < 3; i++) c[i] /= w; let r = 0; for (const v of vs) r += dist(pts[v], c) * (area[v] + 1e-12) / w; return {p: c, r}; });
    // tree over the rings (wide rings first), plus the edges that close a real loop (an arcade); a small loop is one ring seen as two halves
    const G = nb.map((s, i) => [...s].map(j => [j, dist(N[i].p, N[j].p) + 1e-6])), root = node[end], {prev, d: gd} = shortest(G, [[root]]);
    const A = N.map(() => new Map()), join = (a, b) => { const w = dist(N[a].p, N[b].p); A[a].set(b, w); A[b].set(a, w); };
    prev.forEach((p, i) => { if (p >= 0) join(p, i); });
    const up = i => { const o = []; for (let v = i; v >= 0; v = prev[v]) o.push(v); return o; };
    nb.forEach((s, i) => { for (const j of s) if (i < j && prev[i] !== j && prev[j] !== i) { const a = up(i), b = new Set(up(j)), meet = a.find(v => b.has(v)); if (gd[i] + gd[j] - 2 * gd[meet] > Math.max(.015, 8 * N[meet].r)) join(i, j); } });
    // short side twigs are bumps on the wall, not vessels
    for (;;) {
      let worst = null;
      for (let i = 0; i < N.length; i++) if (A[i].size === 1) { let prevN = -1, v = i, L = 0; while (A[v].size <= 2) { const nx = [...A[v].keys()].find(u => u !== prevN); if (nx === undefined) { L = Infinity; break; } L += A[v].get(nx); prevN = v; v = nx; } if (L < Math.max(.004, 2 * N[v].r) && (!worst || L < worst.L)) worst = {i, stop: v, L}; }
      if (!worst) break;
      for (let v = worst.i; v !== worst.stop;) { const [nx] = A[v].keys(); A[v].clear(); A[nx].delete(v); v = nx; }
    }
    const live = N.map((_, i) => A[i].size > 0 || N.length === 1);
    for (let pass = 0; pass < 3; pass++) { const q = N.map((x, i) => { if (!live[i] || A[i].size !== 2) return x; const [a, b] = [...A[i].keys()]; return {p: x.p.map((v, k) => v * .5 + (N[a].p[k] + N[b].p[k]) * .25), r: x.r * .5 + (N[a].r + N[b].r) * .25}; }); q.forEach((x, i) => { N[i] = x; }); }
    const base = nodesOut.length, map = new Map(); N.forEach((x, i) => { if (live[i]) { map.set(i, base + map.size); nodesOut.push(x); adjOut.push([]); } });
    N.forEach((_, i) => { if (live[i]) for (const j of A[i].keys()) adjOut[map.get(i)].push([map.get(j), dist(N[i].p, N[j].p)]); });
  }
  // share of the surface within reach of the centreline
  const cell = Math.max(.004, ...nodes.map(x => x.r * 2.2)), g = pointGrid(nodes.map(x => x.p), cell); let on = 0, all = 0;
  for (let i = 0; i < n; i++) { all += area[i]; if (g.near(pts[i]).some(j => dist(nodes[j].p, pts[i]) <= Math.max(.003, nodes[j].r * 2.2))) on += area[i]; }
  return {nodes, adj: out, pieces: count, cut, loose, cover: all ? on / all : 0, pts, tris, shells, piece};
}
/** The separate pieces of a skeletonised mesh, each with its own nodes, edges and surface: one mesh often holds several (the lumbar arteries, the short pieces that close vessel ends). */
export function shellsOf(sk) {
  if (sk.shells.length < 2) return [sk];
  return sk.shells.map(({from, to, label}) => {
    const map = new Map(), pts = [], at = v => { let i = map.get(v); if (i === undefined) { i = pts.length; map.set(v, i); pts.push(sk.pts[v]); } return i; };
    const tris = []; for (const t of sk.tris) if (sk.piece[t[0]] === label) tris.push(t.map(at));
    return {nodes: sk.nodes.slice(from, to), adj: sk.adj.slice(from, to).map(l => l.map(([j, w]) => [j - from, w])), cover: sk.cover, pts, tris};
  });
}
