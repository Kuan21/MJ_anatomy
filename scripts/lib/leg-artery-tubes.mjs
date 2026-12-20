// Continuous round tubes for the lower-limb arteries the atlas draws as cut-up or crumpled meshes (rebuild of the vessels, one tube per vessel, id and name unchanged).
// The courses come from the vessel tree (app/data/vessel-tree/*.json) built by scripts/lib/leg-vessel-build.mjs: every child starts on its parent's centreline, the centreline stays out of the bones,
// the radius follows the tree's calibre. This file turns each course into the mesh the stream step delivers in place of the source mesh:
//   - one ring per path point (rest pose), rings turned by parallel transport so the tube never twists;
//   - the radius changes smoothly along the whole vessel (no step, no flat cut): a vessel that ends in the tissue ends in a rounded tip;
//   - the start of a branch lies inside its parent (the parent's wall hides it), the lower end of a trunk is carried on by the next vessel.
// Reads only the atlas and the nerve stream, so it can run in the stream step before the other streams exist.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {meshOf} from './heart-geom.mjs';
import {loadTree, buildTree, SIDES} from './leg-vessel-build.mjs';

const root = new URL('../../', import.meta.url), models = new URL('public/models/', root);
const read = f => fs.readFileSync(new URL(f, models));
const f32 = (b, o, n) => new Float32Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * 4)), u32 = (b, o, n) => new Uint32Array(b.buffer.slice(b.byteOffset + o, b.byteOffset + o + n * 4));

/** The vessels of the first pass: the arteries of the leg that exist in the atlas as source meshes (tree id -> what the atlas calls it is found by the tree's `guide` name). */
export const PILOT = [
  'external-iliac-artery', 'femoral-artery', 'descending-genicular-artery',
  'popliteal-artery', 'medial-superior-genicular-artery', 'lateral-superior-genicular-artery', 'medial-inferior-genicular-artery', 'lateral-inferior-genicular-artery', 'middle-genicular-artery',
  'anterior-tibial-artery', 'anterior-tibial-recurrent-artery', 'dorsalis-pedis-artery', 'lateral-tarsal-artery', 'posterior-tibial-artery', 'fibular-artery',
  'medial-plantar-artery', 'lateral-plantar-artery', 'deep-plantar-artery', 'plantar-arch', 'arcuate-artery',
];

/** The atlas (source overrides applied) and the nerves, with the same lookups the vessel-tree build uses. */
export function leanWorld() {
  const entries = [], bufs = new Map(), buffer = (url, gz) => { if (!bufs.has(url)) { const b = read(url.replace(/^\/models\//, '')); bufs.set(url, gz ? gunzipSync(b) : b); } return bufs.get(url); };
  const atlas = JSON.parse(read('atlas.json')), over = JSON.parse(fs.readFileSync(new URL('app/anatomy-source-overrides.json', root), 'utf8'));
  atlas.parts = atlas.parts.map(p => ({...p, ...(over.parts[p.id] || {})}));
  for (const p of atlas.parts) entries.push({name: p.name, id: p.id, concept: p.conceptId, system: p.system, kind: p.kind, load: () => { const b = buffer(atlas.chunks[p.chunk].url); return {positions: f32(b, p.positions, p.vertexCount * 3), indices: u32(b, p.indices, p.indexCount)}; }});
  const nerves = JSON.parse(read('nerve-stream.json').toString());
  for (const c of nerves.chunks) for (const m of c.meshes) entries.push({name: m.name.replace(/\.[lr]\.001$/, m.name.endsWith('.l.001') ? '.l' : '.r').replace(/\.001$/, ''), id: m.name, system: 'nervous', raw: m.name, load: () => { const b = buffer(c.url, true); return {positions: f32(b, m.positions, m.vertexCount * 3), indices: u32(b, m.indices, m.indexCount)}; }});
  const cache = new Map();
  const find = name => { const n = name.toLowerCase(); return entries.filter(e => e.name.toLowerCase() === n); };
  const mesh = name => {
    if (cache.has(name)) return cache.get(name);
    const list = find(name); if (!list.length) throw new Error(`no mesh named "${name}"`);
    let pos = [], idx = [];
    for (const e of list) { const g = e.load(), base = pos.length / 3; pos = pos.concat(Array.from(g.positions)); for (const i of g.indices) idx.push(i + base); }
    const m = meshOf(Float32Array.from(pos), Uint32Array.from(idx)); cache.set(name, m); return m;
  };
  return {mesh, has: name => find(name).length > 0, entries, find, addExtra: () => {}};
}

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Catmull-Rom through the points, `per` samples per segment. */
function smoothPath(P, per = 2) {
  const out = [], n = P.length, at = i => P[Math.max(0, Math.min(n - 1, i))];
  for (let s = 0; s < n - 1; s++) for (let k = 0; k < per; k++) {
    const t = k / per, p0 = at(s - 1), p1 = at(s), p2 = at(s + 1), p3 = at(s + 2);
    out.push([0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t ** 3)));
  }
  out.push(P[n - 1]); return out;
}

/** One continuous round tube over `path`, as rings (one per path point, parallel-transport frames) with a rounded tip beyond both ends (a quarter circle in `cap` rings).
 *  `radiusAt(i)` is the radius at path point i. Returns the vertex array and, for each ring, where it starts; `main[i]` is the ring of path point i. */
function ringsOf(P, radiusAt, {sides = 12, cap = 4} = {}) {
  const n = P.length, pos = [], rings = [], main = [], frames = [];
  let up = null;
  for (let i = 0; i < n; i++) {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], tan = unit(sub(b, a));
    if (!up) up = Math.abs(tan[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    const side = unit(cross(tan, up)); up = unit(cross(side, tan)); frames.push({tan, side, up});
  }
  const ring = (p, f, r) => { rings.push(pos.length / 3); for (let j = 0; j < sides; j++) { const ang = j / sides * Math.PI * 2, c = Math.cos(ang) * r, s = Math.sin(ang) * r; pos.push(p[0] + f.side[0] * c + f.up[0] * s, p[1] + f.side[1] * c + f.up[1] * s, p[2] + f.side[2] * c + f.up[2] * s); } };
  const r0 = radiusAt(0), rn = radiusAt(n - 1), f0 = frames[0], fn = frames[n - 1];
  for (let c = cap; c >= 1; c--) { const th = c / cap * Math.PI / 2, d = r0 * Math.sin(th); ring([P[0][0] - f0.tan[0] * d, P[0][1] - f0.tan[1] * d, P[0][2] - f0.tan[2] * d], f0, Math.max(r0 * Math.cos(th), r0 * .02)); }
  for (let i = 0; i < n; i++) { main.push(rings.length); ring(P[i], frames[i], radiusAt(i)); }
  for (let c = 1; c <= cap; c++) { const th = c / cap * Math.PI / 2, d = rn * Math.sin(th); ring([P[n - 1][0] + fn.tan[0] * d, P[n - 1][1] + fn.tan[1] * d, P[n - 1][2] + fn.tan[2] * d], fn, Math.max(rn * Math.cos(th), rn * .02)); }
  const tipA = [P[0][0] - f0.tan[0] * r0, P[0][1] - f0.tan[1] * r0, P[0][2] - f0.tan[2] * r0], tipB = [P[n - 1][0] + fn.tan[0] * rn, P[n - 1][1] + fn.tan[1] * rn, P[n - 1][2] + fn.tan[2] * rn];
  return {pos, rings, main, tipA, tipB, sides};
}
/** The surface of the rings a..b (indices into `rings`) as its own mesh. A closed end is a point (`tip`) or a flat disc at `centre`. */
function meshOfRings(R, a, b, startCentre, endCentre) {
  const {sides} = R, base = R.rings[a], pos = R.pos.slice(base * 3, (R.rings[b] + sides) * 3), idx = [];
  for (let i = a; i < b; i++) for (let j = 0; j < sides; j++) { const p = R.rings[i] - base, q = R.rings[i + 1] - base, v = [p + j, p + (j + 1) % sides, q + j, q + (j + 1) % sides]; idx.push(v[0], v[2], v[1], v[1], v[2], v[3]); }
  const close = (ringAt, centre, flip) => { const c = pos.length / 3; pos.push(...centre); const p = R.rings[ringAt] - base; for (let j = 0; j < sides; j++) { const x = p + j, y = p + (j + 1) % sides; idx.push(...(flip ? [c, x, y] : [c, y, x])); } };
  close(a, startCentre, false); close(b, endCentre, true);
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** A chain of vessels that carry on as one artery (the child starts where the parent ends): one continuous tube over all of them, cut into one mesh per vessel at the joints, so the joint is the same ring in both meshes (no kink, no overlap, no cap).
 *  parts: [{path, r0, r1}] in order. A single vessel is a chain of one. Returns [{positions, indices, path}] in the same order. */
export function sweepChain(parts, {sides = 12, per = 2} = {}) {
  const sm = parts.map(q => smoothPath(q.path, per)), P = [], cut = [0], rad = [];
  sm.forEach((path, k) => { const start = k ? 1 : 0, q = parts[k]; let len = 0; const cum = [0]; for (let i = 1; i < path.length; i++) { len += Math.hypot(...sub(path[i], path[i - 1])); cum.push(len); } for (let i = start; i < path.length; i++) { P.push(path[i]); rad.push(q.r0 + (q.r1 - q.r0) * (cum[i] / (len || 1))); } cut.push(P.length - 1); });
  const R = ringsOf(P, i => rad[i], {sides}), out = [];
  for (let k = 0; k < parts.length; k++) {
    const a = k ? R.main[cut[k]] : 0, b = k < parts.length - 1 ? R.main[cut[k + 1]] : R.rings.length - 1;
    out.push({...meshOfRings(R, a, b, k ? P[cut[k]] : R.tipA, k < parts.length - 1 ? P[cut[k + 1]] : R.tipB), path: P.slice(cut[k], cut[k + 1] + 1)});
  }
  return out;
}

/** The part id the atlas draws a tree vessel with (the guide mesh: the largest mesh of that name, as the tree build picks it). */
function partIdOf(w, v, S) {
  const name = v.guide.replace('{S}', S.w).replace('{s}', S.s), list = w.find(name).filter(e => !/-END$|^PKC-/.test(e.id));
  if (!list.length) return null;
  return list.reduce((a, b) => b.load().positions.length > a.load().positions.length ? b : a).id;
}

/** Vessels that carry on as one artery (the child starts where the parent ends): they are built as one tube and cut at the joints. The centreline is smoothed across each joint, so the artery does not kink where two source meshes overlapped. */
const CHAINS = [['external-iliac-artery', 'femoral-artery', 'popliteal-artery'], ['anterior-tibial-artery', 'dorsalis-pedis-artery']];
function smoothJoint(A, B, window = 9, passes = 14) {
  const C = A.concat(B.slice(1)), j = A.length - 1, lo = Math.max(1, j - window), hi = Math.min(C.length - 2, j + window);
  for (let k = 0; k < passes; k++) { const Q = C.map(p => p.slice()); for (let i = lo; i <= hi; i++) for (let a = 0; a < 3; a++) Q[i][a] = C[i][a] * .5 + (C[i - 1][a] + C[i + 1][a]) * .25; for (let i = lo; i <= hi; i++) C[i] = Q[i]; }
  return [C.slice(0, j + 1), C.slice(j)];
}

/** partId -> {positions, indices, path, name, vesselId, side}. Only vessels in `ids` that the atlas draws as FJ parts. */
export function buildLegArteryTubes({ids = PILOT} = {}) {
  const tree = loadTree(), w = leanWorld(), built = buildTree(tree, {world: w, only: ids, quiet: true}), byId = new Map(tree.vessels.map(v => [v.id, v])), out = new Map();
  const info = new Map(built.vessels.filter(b => ids.includes(b.id)).map(b => [`${b.id}|${b.side}`, {id: b.id, side: b.side, name: b.name, path: b.path, r0: b.r0, r1: b.r1}]));
  const chained = new Set();
  const emit = (list) => {
    const meshes = sweepChain(list);
    list.forEach((q, k) => {
      const v = byId.get(q.id), S = SIDES.find(x => x.w === q.side), pid = partIdOf(w, v, S);
      if (!pid || !/^FJ\d+$/.test(pid)) throw new Error(`${q.id} ${q.side}: no atlas part (${pid})`);
      out.set(pid, {...meshes[k], name: q.name, vesselId: q.id, side: q.side, r0: q.r0, r1: q.r1, terminal: !!v.terminal});
    });
  };
  for (const S of SIDES) for (const chain of CHAINS) {
    const list = chain.map(id => info.get(`${id}|${S.w}`)).filter(Boolean).map(q => ({...q})); if (list.length !== chain.length) continue;
    for (let k = 0; k < list.length - 1; k++) { const [A2, B2] = smoothJoint(list[k].path, list[k + 1].path); list[k].path = A2; list[k + 1].path = B2; const r = (list[k].r1 + list[k + 1].r0) / 2; list[k].r1 = r; list[k + 1].r0 = r; }
    list.forEach(q => chained.add(`${q.id}|${q.side}`)); emit(list);
  }
  for (const [key, q] of info) if (!chained.has(key)) emit([q]);
  return out;
}
