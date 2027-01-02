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
import {centrelineOf} from './leg-centreline.mjs';
import {deepFemoralPath, deepFemoralPerforators, DEEP_FEMORAL_RADIUS} from './leg-deep-femoral.mjs';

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
/** The surface of the rings a..b (indices into `rings`) as its own mesh. A free end is closed with a point (`tip`); a joint end (centre null) stays open, the neighbour mesh continues from the same ring. */
function meshOfRings(R, a, b, startCentre, endCentre) {
  const {sides} = R, base = R.rings[a], pos = R.pos.slice(base * 3, (R.rings[b] + sides) * 3), idx = [];
  for (let i = a; i < b; i++) for (let j = 0; j < sides; j++) { const p = R.rings[i] - base, q = R.rings[i + 1] - base, v = [p + j, p + (j + 1) % sides, q + j, q + (j + 1) % sides]; idx.push(v[0], v[2], v[1], v[1], v[2], v[3]); }
  const close = (ringAt, centre, flip) => { const c = pos.length / 3; pos.push(...centre); const p = R.rings[ringAt] - base; for (let j = 0; j < sides; j++) { const x = p + j, y = p + (j + 1) % sides; idx.push(...(flip ? [c, x, y] : [c, y, x])); } };
  if (startCentre) close(a, startCentre, false);
  if (endCentre) close(b, endCentre, true);
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** A chain of vessels that carry on as one artery (the child starts where the parent ends): one continuous tube over all of them, cut into one mesh per vessel at the joints, so the joint is the same ring in both meshes (no kink, no overlap, no cap).
 *  parts: [{path, r0, r1}] in order. A single vessel is a chain of one. Returns [{positions, indices, path}] in the same order. */
export function sweepChain(parts, {sides = 12, per = 2} = {}) {
  const sm = parts.map(q => smoothPath(q.path, per)), P = [], cut = [0], rad = [];
  sm.forEach((path, k) => { const start = k ? 1 : 0, q = parts[k]; let len = 0; const cum = [0]; for (let i = 1; i < path.length; i++) { len += Math.hypot(...sub(path[i], path[i - 1])); cum.push(len); } for (let i = start; i < path.length; i++) { P.push(path[i]); rad.push(q.rad ? q.rad[Math.floor(i / per)] + ((q.rad[Math.min(q.rad.length - 1, Math.floor(i / per) + 1)] - q.rad[Math.floor(i / per)]) * ((i % per) / per)) : q.r0 + (q.r1 - q.r0) * (cum[i] / (len || 1))); } cut.push(P.length - 1); });
  const R = ringsOf(P, i => rad[i], {sides}), out = [];
  for (let k = 0; k < parts.length; k++) {
    const a = k ? R.main[cut[k]] : 0, b = k < parts.length - 1 ? R.main[cut[k + 1]] : R.rings.length - 1;
    out.push({...meshOfRings(R, a, b, k ? null : R.tipA, k < parts.length - 1 ? null : R.tipB), path: P.slice(cut[k], cut[k + 1] + 1)});
  }
  return out;
}

/** The part id the atlas draws a tree vessel with (the guide mesh: the largest mesh of that name, as the tree build picks it). */
function partIdOf(w, v, S) {
  const name = v.guide.replace('{S}', S.w).replace('{s}', S.s), list = w.find(name).filter(e => !/-END$|^PKC-/.test(e.id));
  if (!list.length) return null;
  return list.reduce((a, b) => b.load().positions.length > a.load().positions.length ? b : a).id;
}

/** The two vessels of a chain are widened by different factors (WIDTH_GAIN), so their radii step at the joint; the radius is blended to the joint value over this length on each side (smoothstep), so the artery changes calibre gradually and shows no ring there. */
const JOINT_BLEND = .035;
function blendJointRadii(a, b, rj) {
  const towards = (q, fromEnd) => {
    if (!q.rad || q.rad.length !== q.path.length) return;
    const n = q.rad.length, at = i => (fromEnd ? n - 1 - i : i);
    let d = 0;
    for (let k = 1; k < n; k++) {
      const i = at(k), j = at(k - 1);
      d += Math.hypot(q.path[i][0] - q.path[j][0], q.path[i][1] - q.path[j][1], q.path[i][2] - q.path[j][2]);
      if (d >= JOINT_BLEND) break;
      const t = d / JOINT_BLEND, s = t * t * (3 - 2 * t);
      q.rad[i] = rj * (1 - s) + q.rad[i] * s;
    }
  };
  towards(a, true); towards(b, false);
}

/** Vessels that carry on as one artery (the child starts where the parent ends): they are built as one tube and cut at the joints. The centreline is smoothed across each joint, so the artery does not kink where two source meshes overlapped. */
const CHAINS = [['external-iliac-artery', 'femoral-artery', 'popliteal-artery'], ['anterior-tibial-artery', 'dorsalis-pedis-artery']];
function smoothJoint(A, B, window = 9, passes = 14) {
  const C = A.concat(B.slice(1)), j = A.length - 1, lo = Math.max(1, j - window), hi = Math.min(C.length - 2, j + window);
  for (let k = 0; k < passes; k++) { const Q = C.map(p => p.slice()); for (let i = lo; i <= hi; i++) for (let a = 0; a < 3; a++) Q[i][a] = C[i][a] * .5 + (C[i - 1][a] + C[i + 1][a]) * .25; for (let i = lo; i <= hi; i++) C[i] = Q[i]; }
  return [C.slice(0, j + 1), C.slice(j)];
}

/** Atlas meshes that hold a whole set of small arteries (the dorsal digital arteries of the foot, the plantar metatarsal arteries, the proper plantar digital arteries): the part keeps its id and name and is replaced by one tube per tree vessel
 *  of the set, all in one mesh. A vessel goes to the nearest part of its group on its own side (the right foot has two meshes for the proper plantar digital arteries). Tree vessels that no mesh of the site stands for are not built. */
const FRAGMENT_GROUPS = [
  {part: /^Dorsal digital artery of foot$/, vessels: /^(dorsal-metatarsal-artery|dorsal-digital-artery)-/},
  {part: /^Plantar metatarsal artery$/, vessels: /^plantar-metatarsal-artery-/},
  {part: /^Set of plantar digital arteries proper$/, vessels: /^proper-plantar-digital-artery-/},
  {part: /^Distal perforating artery$/, vessels: /^$/},   // joins each dorsal metatarsal artery to its plantar metatarsal artery between the metatarsal heads (the tree has no vessel of its own: built from the two)
  {part: /^Set of common plantar digital arteries$/, vessels: /^$/},   // no vessel of its own: the distal part of each plantar metatarsal artery (the tree runs one tube from the arch to the web space)
  {part: /^(?:Left|Right) ascending and transverse branches of lateral circumflex femoral artery$/, vessels: /^(?:ascending|transverse)-branch-of-lateral-circumflex-femoral-artery$/, thigh: true},
  {part: /^Set of perforating arteries$/, vessels: /^$/, thigh: true, perforating: true},   // two meshes per side; the four perforating arteries are drawn along the courses of the schematic step, each in the mesh nearest to it   // the thigh: one mesh per side holds both branches
];
const FRAGMENT_REACH = .025;   // a tree vessel is built into a set mesh only when the mesh's own vessels run within this distance of it (mean) — a vessel the mesh does not show stays off the site
const SPLIT_AT = .55;   // the plantar metatarsal artery up to here is the metatarsal artery, beyond it the common plantar digital artery
const FRAGMENT_VESSELS = /^(?:(?:dorsal-metatarsal-artery|dorsal-digital-artery|plantar-metatarsal-artery|proper-plantar-digital-artery)-|(?:ascending|transverse)-branch-of-lateral-circumflex-femoral-artery$)/;
/** The vessels that hang on the deep femoral artery (drawn by the schematic step, so it is added to the lean world from its own shared centreline, scripts/lib/leg-deep-femoral.mjs). */
const DEEP_IDS = ['lateral-circumflex-femoral-artery', 'descending-branch-of-lateral-circumflex-femoral-artery'];
function fragmentParts(w) {
  const out = [];
  for (const e of w.entries) {
    if (e.system !== 'arterial' || !/^FJ\d+$/.test(e.id)) continue;
    const g = FRAGMENT_GROUPS.findIndex(x => x.part.test(e.name)); if (g < 0) continue;
    const V = e.load().positions; let cx = 0, hi = -9; for (let i = 0; i < V.length; i += 3) { cx += V[i]; hi = Math.max(hi, V[i + 1]); }
    if (FRAGMENT_GROUPS[g].thigh ? (hi > .95 || hi < .5) : hi > .15) continue;
    out.push({id: e.id, group: g, side: cx > 0 ? 'Left' : 'Right', V});
  }
  return out;
}
const nearestTo = (p, V) => { let m = 9; for (let i = 0; i < V.length; i += 3) { const d = Math.hypot(p[0] - V[i], p[1] - V[i + 1], p[2] - V[i + 2]); if (d < m) m = d; } return m; };
/** The tube of a branch set ends where the atlas's own mesh ends (the tree carries the ascending branch on to the anterior superior iliac spine, the mesh stops 4 cm short of it). */
const clipToMesh = (path, V, reach = .028) => { let n = path.length; while (n > 3 && nearestTo(path[n - 1], V) > reach) n--; return path.slice(0, n); };
const meanNearest = (path, V) => { let s = 0; for (const p of path) { let m = 9; for (let i = 0; i < V.length; i += 3) { const d = Math.hypot(p[0] - V[i], p[1] - V[i + 1], p[2] - V[i + 2]); if (d < m) m = d; } s += m; } return s / path.length; };

/** The radius of the atlas mesh a vessel is guided by, along its path (the tube keeps the width the atlas draws): the mesh's own centreline rings carry a radius each (mean distance of the ring's vertices from its centre); a median and a moving
 *  average take out the bumps and the empty rings, and each path point takes the radius of the nearest ring. Null for a vessel with no guide mesh (its calibre is the tree's). */
/** The trunks that keep the width of the atlas mesh (decision 2026-12-21); the branches keep the tree's calibre. */
const ATLAS_WIDTH = new Set(['external-iliac-artery', 'femoral-artery', 'popliteal-artery', 'anterior-tibial-artery', 'posterior-tibial-artery', 'dorsalis-pedis-artery']);
/** The thigh trunks of the atlas are narrow next to the usual calibre of the living vessels (about 6 to 8 mm across for the femoral artery, 5 to 7 mm for the popliteal artery); they are widened by this factor. */
const WIDTH_GAIN = {'external-iliac-artery': 1.2, 'femoral-artery': 1.3, 'popliteal-artery': 1.15};
function atlasRadii(w, tv, S, path) {
  if (!tv?.guide || !ATLAS_WIDTH.has(tv.id)) return null;
  const name = tv.guide.replace('{S}', S.w).replace('{s}', S.s), list = w.find(name).filter(e => /^FJ\d+$/.test(e.id)); if (!list.length) return null;
  const e = list.reduce((a, b) => b.load().positions.length > a.load().positions.length ? b : a), g = e.load();
  let rings; try { rings = centrelineOf({positions: g.positions, indices: g.indices}); } catch { return null; }
  if (rings.length < 3) return null;
  let r = rings.map(q => q.r); const good = r.map(x => x > .0004);
  r = r.map((x, i) => { if (good[i]) return x; let a = i - 1, b = i + 1; while (a >= 0 && !good[a]) a--; while (b < r.length && !good[b]) b++; return a >= 0 && b < r.length ? (r[a] + r[b]) / 2 : a >= 0 ? r[a] : r[b]; });
  const med = r.map((_, i) => { const w5 = r.slice(Math.max(0, i - 2), i + 3).sort((x, y) => x - y); return w5[Math.floor(w5.length / 2)]; });
  const avg = med.map((_, i) => { const w5 = med.slice(Math.max(0, i - 2), i + 3); return w5.reduce((x, y) => x + y, 0) / w5.length; });
  const cap = [...avg].sort((x, y) => x - y)[Math.floor(avg.length / 2)] * 1.08;   // the rings swell where a branch leaves: the tube keeps the vessel's own width, not the swelling
  return path.map(p => { let bi = 0, bd = Infinity; rings.forEach((q, i) => { const d = Math.hypot(q.c[0] - p[0], q.c[1] - p[1], q.c[2] - p[2]); if (d < bd) { bd = d; bi = i; } }); return Math.max(.0006, Math.min(cap, avg[bi]) * (WIDTH_GAIN[tv.id] ?? 1)); });
}

/** Centreline and radii of a thin, nearly straight mesh (one branch of a vessel): vertices sorted along the long axis, one slab centroid per bin. Returns {path, r: [r0, r1]} from the end nearest `from`. */
function skeletonOf(V, from, bins = 8) {
  const n = V.length / 3, c = [0, 0, 0]; for (let i = 0; i < V.length; i += 3) for (let a = 0; a < 3; a++) c[a] += V[i + a] / n;
  let axis = [0, 0, 1]; for (let it = 0; it < 40; it++) { const nx = [0, 0, 0]; for (let i = 0; i < V.length; i += 3) { const d = [V[i] - c[0], V[i + 1] - c[1], V[i + 2] - c[2]], k = d[0] * axis[0] + d[1] * axis[1] + d[2] * axis[2]; for (let a = 0; a < 3; a++) nx[a] += d[a] * k; } const l = Math.hypot(...nx) || 1; axis = nx.map(x => x / l); }
  const proj = i => (V[i] - c[0]) * axis[0] + (V[i + 1] - c[1]) * axis[1] + (V[i + 2] - c[2]) * axis[2];
  let lo = 9, hi = -9; for (let i = 0; i < V.length; i += 3) { const t = proj(i); lo = Math.min(lo, t); hi = Math.max(hi, t); }
  const sums = Array.from({length: bins}, () => ({n: 0, c: [0, 0, 0], v: []}));
  for (let i = 0; i < V.length; i += 3) { const k = Math.min(bins - 1, Math.floor((proj(i) - lo) / (hi - lo + 1e-9) * bins)); sums[k].n++; for (let a = 0; a < 3; a++) sums[k].c[a] += V[i + a]; sums[k].v.push(i); }
  let path = [], rad = []; for (const b of sums) if (b.n) { const q = b.c.map(x => x / b.n); path.push(q); rad.push(b.v.reduce((s, i) => s + Math.hypot(V[i] - q[0], V[i + 1] - q[1], V[i + 2] - q[2]), 0) / b.n); }
  if (Math.hypot(...[0, 1, 2].map(a => path[0][a] - from[a])) > Math.hypot(...[0, 1, 2].map(a => path[path.length - 1][a] - from[a]))) { path.reverse(); rad.reverse(); }
  // the bin averages stop half a bin short of the mesh ends: each end is carried on to the mesh's own end
  const ext = (a, b) => { const d = [0, 1, 2].map(k => a[k] - b[k]), l = Math.hypot(...d) || 1, half = (hi - lo) / bins / 2; return [0, 1, 2].map(k => a[k] + d[k] / l * half); };
  path = [ext(path[0], path[1]), ...path, ext(path[path.length - 1], path[path.length - 2])]; rad = [rad[0], ...rad, rad[rad.length - 1]];
  const r = rad.reduce((s, x) => s + x, 0) / rad.length;
  return {path, r: [Math.min(.0012, Math.max(.0004, rad[0] * .9)), Math.min(.0009, Math.max(.0003, rad[rad.length - 1] * .8))], mean: r};
}

/** A vessel of a set mesh runs on along the atlas mesh it replaces, to where that mesh ends (the tree stops the dorsal metatarsal arteries at the web spaces, the mesh carries them on to the toes): from the last point, small steps along the
 *  direction of travel, each pulled to the middle of the mesh vertices around it, until the mesh is no longer there. Returns the path and how far it grew. */
function growAlongMesh(path, V, {step = .002, reach = .0055, maxLen = .06} = {}) {
  const out = path.slice(), n = out.length; let tan = unit(sub(out[n - 1], out[Math.max(0, n - 4)])), grown = 0;
  while (grown < maxLen) {
    const last = out[out.length - 1], cand = [0, 1, 2].map(a => last[a] + tan[a] * step), near = [];
    for (let i = 0; i < V.length; i += 3) if (Math.hypot(V[i] - cand[0], V[i + 1] - cand[1], V[i + 2] - cand[2]) < reach) near.push(i);
    if (near.length < 3) break;
    const c = [0, 0, 0]; for (const i of near) for (let a = 0; a < 3; a++) c[a] += V[i + a] / near.length;
    const next = [0, 1, 2].map(a => cand[a] * .5 + c[a] * .5), d = sub(next, last);
    if (dot(d, tan) < step * .3) break;
    out.push(next); grown += Math.hypot(...d); tan = unit([0, 1, 2].map(a => tan[a] * .5 + unit(d)[a] * .5));
  }
  return {path: out, grown};
}

/** An end that stops within 3.2 mm of another artery's wall (a branch tip that meets the vessel it joins, an anastomosis) is carried on into that wall, so the two overlap and no gap is left between them.
 *  Neighbours: the other rebuilt tubes (centreline and radius) and the arterial meshes of the lower limb that are not rebuilt (nearest vertex). Returns what was extended (for the log). */
const REACH = .0032, OVERLAP = .0008;
function extendEnds(infos, w, rebuiltIds, byId) {
  const olds = w.entries.filter(e => e.system === 'arterial' && /^FJ\d+$/.test(e.id) && !rebuiltIds.has(e.id)).map(e => ({name: e.name, V: e.load().positions})).filter(o => { let lo = 9, hi = -9; for (let i = 1; i < o.V.length; i += 3) { lo = Math.min(lo, o.V[i]); hi = Math.max(hi, o.V[i]); } let cx = 0; for (let i = 0; i < o.V.length; i += 3) cx += o.V[i]; return hi < 1.02 && Math.abs(cx / (o.V.length / 3)) < .2; });
  const log = [], isBelow = (id, top) => { for (let par = byId.get(id)?.parent; par; par = byId.get(par)?.parent) if (par === top) return true; return false; };   // a vessel hanging below another, however far down
  for (const q of infos) for (const which of [0, 1]) {
    if (q.noExtend) continue;
    const P = q.path, end = which ? P[P.length - 1] : P[0];
    let best = null;
    for (const o of infos) if (o !== q && !(o.side === q.side && isBelow(o.id, q.id))) for (let i = 0; i < o.path.length; i++) {   // not its own branches (they start on its centreline)
      const d = Math.hypot(end[0] - o.path[i][0], end[1] - o.path[i][1], end[2] - o.path[i][2]), r = o.rad ? o.rad[Math.min(o.rad.length - 1, i)] : o.r0 + (o.r1 - o.r0) * i / (o.path.length - 1), g = d - r;
      if (!best || g < best.g) best = {g, to: o.path[i], r, who: o.name};
    }
    for (const {name, V} of olds) for (let i = 0; i < V.length; i += 3) {
      const d = Math.hypot(end[0] - V[i], end[1] - V[i + 1], end[2] - V[i + 2]);
      if (!best || d < best.g) best = {g: d, to: [V[i], V[i + 1], V[i + 2]], r: 0, who: name};
    }
    if (!best || best.g <= 0 || best.g > REACH) continue;
    const dist = Math.hypot(best.to[0] - end[0], best.to[1] - end[1], best.to[2] - end[2]), u = [0, 1, 2].map(a => (best.to[a] - end[a]) / dist), reach = dist - best.r + OVERLAP;
    const mid = [0, 1, 2].map(a => end[a] + u[a] * reach * .5), tip = [0, 1, 2].map(a => end[a] + u[a] * reach);
    if (which) { P.push(mid, tip); q.rad?.push(q.rad[q.rad.length - 1], q.rad[q.rad.length - 1]); } else { P.unshift(tip, mid); q.rad?.unshift(q.rad[0], q.rad[0]); }
    log.push(`${q.name} ${which ? 'end' : 'start'} -> ${best.who}: gap ${(best.g * 1000).toFixed(2)} mm`);
  }
  return log;
}

/** partId -> {positions, indices, path, name, vesselId, side}. Only vessels in `ids` that the atlas draws as FJ parts. */
export function buildLegArteryTubes({ids = PILOT, fragments = true} = {}) {
  const tree = loadTree(), w = leanWorld(), byId = new Map(tree.vessels.map(v => [v.id, v])), out = new Map();
  const allFrag = fragments ? tree.vessels.filter(v => FRAGMENT_VESSELS.test(v.id)).map(v => v.id) : [], thighIds = allFrag.filter(id => FRAGMENT_GROUPS.some(g => g.thigh && g.vessels.test(id))), fragIds = allFrag.filter(id => !thighIds.includes(id)), built = buildTree(tree, {world: w, only: [...ids, ...fragIds], quiet: true});
  const sideOf = side => SIDES.find(x => x.w === side), radiiOf = (b, extra = {}) => { const rad = atlasRadii(w, byId.get(b.id), sideOf(b.side), b.path); return rad ? {rad, r0: rad[0], r1: rad[rad.length - 1], ...extra} : extra; };
  const info = new Map(built.vessels.filter(b => ids.includes(b.id)).map(b => [`${b.id}|${b.side}`, {id: b.id, side: b.side, name: b.name, path: b.path, r0: b.r0, r1: b.r1, ...radiiOf(b)}]));
  // the vessels of the set meshes: which mesh each belongs to
  const frags = fragments ? fragmentParts(w) : [], fragOf = new Map();
  // a set vessel is built when the mesh's own vessels run near it (the mesh shows it), or when a built vessel of the set starts on it (its parent); the others are not on the site and are not added
  const cands = new Map();
  const addCands = (list, only) => {
  for (const b of list) {
    if (!only.includes(b.id)) continue;
    const g = FRAGMENT_GROUPS.findIndex(x => x.vessels.test(b.id)), cand = frags.filter(f => f.group === g && f.side === b.side); if (!cand.length) continue;
    const best = cand.map(f => ({f, d: meanNearest(b.path, f.V)})).sort((a, c) => a.d - c.d)[0];
    if (process.env.LEG_TUBE_LOG) console.log(`set vessel ${b.side} ${b.id} -> ${best.f.id}: ${(best.d * 1000).toFixed(1)} mm`);
    cands.set(`${b.id}|${b.side}`, {b, best, near: best.d <= FRAGMENT_REACH});
  }
  };
  addCands(built.vessels, fragIds);
  const settle = () => {
  for (const c of [...cands.values()]) if (c.near) for (let par = byId.get(c.b.id)?.parent; par && cands.has(`${par}|${c.b.side}`); par = byId.get(par)?.parent) cands.get(`${par}|${c.b.side}`).near = true;
  for (const {b, best, near} of cands.values()) {
    if (!near || info.has(`${b.id}|${b.side}`)) continue;
    const common = /^plantar-metatarsal-artery-/.test(b.id) ? frags.filter(f => f.group === 4 && f.side === b.side).map(f => ({f, d: meanNearest(b.path.slice(Math.floor(b.path.length * SPLIT_AT)), f.V)})).sort((a, c) => a.d - c.d)[0] : null;
    const thigh = FRAGMENT_GROUPS[best.f.group].thigh;
    const grow = best.f.group === 0 && /^dorsal-metatarsal-artery-/.test(b.id) ? growAlongMesh(b.path, best.f.V) : null;
    if (grow && process.env.LEG_TUBE_LOG) console.log(`${b.side} ${b.id} grown ${(grow.grown * 1e3).toFixed(1)} mm`);
    info.set(`${b.id}|${b.side}`, {id: b.id, side: b.side, name: b.name, path: thigh ? clipToMesh(b.path, best.f.V) : grow ? grow.path : b.path, r0: grow ? Math.max(b.r0, .0008) : b.r0, r1: grow && grow.grown > .003 ? .0004 : b.r1, frag: best.f.id, split: common?.f.id}); fragOf.set(`${b.id}|${b.side}`, best.f.id);
  }
  };
  settle();
  const chained = new Set();
  const emit = (list) => {
    const meshes = sweepChain(list);
    list.forEach((q, k) => {
      const v = byId.get(q.id), S = SIDES.find(x => x.w === q.side), pid = partIdOf(w, v, S);
      if (!pid || !/^FJ\d+$/.test(pid)) throw new Error(`${q.id} ${q.side}: no atlas part (${pid})`);
      if (process.env.LEG_TUBE_RAD && q.rad) console.log('RAD', q.side, q.id, q.rad.map(x => (x * 1e3).toFixed(1)).join(' '));
      out.set(pid, {...meshes[k], name: q.name, vesselId: q.id, side: q.side, r0: q.r0, r1: q.r1, terminal: !!v.terminal});
    });
  };
  // 1. the chains: smooth across each joint (written back, so every later step sees the final paths)
  const chains = [];
  for (const S of SIDES) for (const chain of CHAINS) {
    const list = chain.map(id => info.get(`${id}|${S.w}`)).filter(Boolean); if (list.length !== chain.length) continue;
    for (let k = 0; k < list.length - 1; k++) { const [A2, B2] = smoothJoint(list[k].path, list[k + 1].path); list[k].path = A2; list[k + 1].path = B2; const r = (list[k].r1 + list[k + 1].r0) / 2; list[k].r1 = r; list[k + 1].r0 = r; if (list[k].rad) list[k].rad[list[k].rad.length - 1] = r; if (list[k + 1].rad) list[k + 1].rad[0] = r; blendJointRadii(list[k], list[k + 1], r); }
    list.forEach(q => chained.add(`${q.id}|${q.side}`)); chains.push(list);
  }
  // 1a. the deep femoral artery is drawn by the schematic step (from the same centreline, scripts/lib/leg-deep-femoral.mjs): it joins the lean world as a tube, and what hangs on it (the lateral circumflex artery and its branches) is built on it
  if (fragments) {
    const toVerts = pos => { const o = []; for (let i = 0; i < pos.length; i += 3) o.push([pos[i], pos[i + 1], pos[i + 2]]); return o; };
    for (const S of SIDES) {
      const chain = chains.find(c => c[0].side === S.w && c.some(q => q.id === 'femoral-artery')), vein = `${S.w} deep femoral vein`; if (!chain || !w.has(vein)) continue;
      const fm = sweepChain(chain)[chain.findIndex(q => q.id === 'femoral-artery')];
      const pts = deepFemoralPath({sx: S.sx, femoralVerts: toVerts(fm.positions), femoralPath: fm.path, veinVerts: toVerts(w.mesh(vein).positions)});
      const dm = sweepChain([{path: pts, r0: DEEP_FEMORAL_RADIUS[0], r1: DEEP_FEMORAL_RADIUS[1]}])[0];
      w.entries.push({name: `${S.w} deep femoral artery`, id: `LEAN-DFA-${S.s}`, system: 'arterial', kind: 'artery', load: () => ({positions: dm.positions, indices: dm.indices})});
      // the four perforating arteries: along the same courses the schematic step draws them (a little thinner, so the wall of the drawn artery covers it), into the mesh of the atlas's set nearest to each
      const perf = deepFemoralPerforators({sx: S.sx, dfaPts: pts, veinVerts: toVerts(w.mesh(vein).positions), femur: w.mesh(`${S.w} femur`)}), parts = frags.filter(f => FRAGMENT_GROUPS[f.group].perforating && f.side === S.w);
      // the deep femoral trunk goes into the mesh nearest to it (the atlas's set carries the trunk as well as the perforating branches)
      if (parts.length) { const best = parts.map(f => ({f, d: meanNearest(pts, f.V)})).sort((a, c) => a.d - c.d)[0]; info.set(`deep-femoral-trunk|${S.w}`, {id: 'deep-femoral-artery', side: S.w, name: `${S.w} deep femoral artery`, path: pts, r0: DEEP_FEMORAL_RADIUS[0] * .88, r1: DEEP_FEMORAL_RADIUS[1] * .85, frag: best.f.id, noExtend: true, fixed: true}); }
      perf.forEach((t, k) => {
        if (!parts.length) return;
        const best = parts.map(f => ({f, d: meanNearest(t.pts, f.V)})).sort((a, c) => a.d - c.d)[0]; if (process.env.LEG_TUBE_LOG) console.log(`perforating ${S.w} ${k + 1} -> ${best.f.id}: ${(best.d * 1000).toFixed(1)} mm; dfa ${parts.map(f => f.id + ' ' + (meanNearest(pts, f.V) * 1000).toFixed(1)).join(', ')}`); 
        info.set(`perforating-artery-${k + 1}|${S.w}`, {id: `perforating-artery-${k + 1}`, side: S.w, name: `${S.w} perforating artery ${k + 1}`, path: clipToMesh(t.pts, best.f.V), r0: t.r[0] * .35, r1: t.r[1] * .3, frag: best.f.id, noExtend: true, fixed: true});
      });
    }
    const deep = buildTree(tree, {world: w, only: [...DEEP_IDS, ...thighIds], quiet: true});
    for (const b of deep.vessels) {
      const key = `${b.id}|${b.side}`;
      if (b.id === 'deep-femoral-artery') info.set(key, {id: b.id, side: b.side, name: b.name, path: b.path, r0: b.r0, r1: b.r1, noMesh: true});
      else if (DEEP_IDS.includes(b.id)) info.set(key, {id: b.id, side: b.side, name: b.name, path: b.path, r0: b.r0, r1: b.r1, ...radiiOf(b)});
    }
    addCands(deep.vessels, thighIds); settle();
  }
  // 1b. the distal perforating arteries: from a point on each dorsal metatarsal artery to the point of its plantar metatarsal artery below it (2nd to 4th web spaces)
  for (const f of frags) if (f.group === 3) {
    const sd = f.side === 'Left' ? 'Left' : 'Right', cand = [2, 3, 4].map(n => [info.get(`dorsal-metatarsal-artery-${n}|${sd}`), info.get(`plantar-metatarsal-artery-${n}|${sd}`), n]).filter(([d, p]) => d && p);
    for (const [d, p, n] of cand) {
      const at = (q, t) => q.path[Math.min(q.path.length - 1, Math.floor(q.path.length * t))], a = at(d, .72), b = at(p, .72), mid = [0, 1, 2].map(k => (a[k] + b[k]) / 2);
      if (meanNearest([mid], f.V) > .012) continue;   // belongs to the other part of this side
      info.set(`distal-perforating-artery-${n}|${sd}`, {id: `distal-perforating-artery-${n}`, side: sd, name: `${sd} distal perforating artery`, path: [a, mid, b], r0: .0005, r1: .0005, frag: f.id});
    }
  }
  // 1c. a branch of the foot the vessel tree has no vessel for (superficial medial plantar artery, a short branch of the medial plantar artery): one tube along the course of the atlas mesh it replaces
  for (const e of w.entries) {
    if (e.system !== 'arterial' || !/^FJ\d+$/.test(e.id) || !/superficial medial plantar artery$/.test(e.name)) continue;
    const V = e.load().positions; let cx = 0, hi = -9; for (let i = 0; i < V.length; i += 3) { cx += V[i]; hi = Math.max(hi, V[i + 1]); } if (hi > .15) continue;
    const side = cx > 0 ? 'Left' : 'Right', par = info.get(`medial-plantar-artery|${side}`); if (!par) continue;
    const sk = skeletonOf(V, par.path[par.path.length - 1]);
    info.set(`superficial-medial-plantar-artery|${side}`, {id: 'superficial-medial-plantar-artery', side, name: e.name, path: sk.path, r0: sk.r[0], r1: sk.r[1], frag: e.id, fixed: true});
  }
  // 2. a branch starts on the final centreline of its parent (the smoothing of a chain moves the parent a little): the start is moved onto it, the first 15 mm follow with a cosine fade
  for (const q of info.values()) {
    const par = byId.get(q.id)?.parent, pq = par && info.get(`${par}|${q.side}`); if (q.fixed || !pq || chains.some(c => c.indexOf(q) > 0)) continue;
    const e = q.path[0], near = pq.path.reduce((a, p) => Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < Math.hypot(a[0] - e[0], a[1] - e[1], a[2] - e[2]) ? p : a, pq.path[0]), off = [near[0] - e[0], near[1] - e[1], near[2] - e[2]];
    if (Math.hypot(...off) < 1e-4) continue;
    let run = 0; q.path = q.path.map((p, i) => { if (i) run += Math.hypot(p[0] - q.path[i - 1][0], p[1] - q.path[i - 1][1], p[2] - q.path[i - 1][2]); const wgt = Math.cos(Math.min(1, run / .015) * Math.PI / 2); return [p[0] + off[0] * wgt, p[1] + off[1] * wgt, p[2] + off[2] * wgt]; });
  }
  // 3. ends that stop just short of another artery's wall are carried on into it
  const rebuiltIds = new Set([...info.values()].filter(q => !q.noMesh).map(q => q.frag ?? partIdOf(w, byId.get(q.id), SIDES.find(x => x.w === q.side))).filter(Boolean));
  const extended = extendEnds([...info.values()], w, rebuiltIds, byId); if (process.env.LEG_TUBE_LOG) console.log(extended.join('\n'));
  for (const list of chains) emit(list);
  const groups = new Map(), pieces = new Map();
  for (const [key, q] of info) if (!chained.has(key) && !q.noMesh) { if (q.frag) (groups.get(q.frag) ?? groups.set(q.frag, []).get(q.frag)).push(q); else emit([q]); }
  // a set mesh: one tube per vessel of the set, in one mesh
  for (const [pid, list] of groups) {
    for (const q of list) {
      let ms;
      if (q.split) {   // one tube cut in two: the metatarsal artery (this mesh) and its distal part, the common plantar digital artery (the other mesh); the joint is one shared ring
        const k = Math.max(2, Math.floor(q.path.length * SPLIT_AT)), r = q.r0 + (q.r1 - q.r0) * SPLIT_AT;
        ms = sweepChain([{path: q.path.slice(0, k + 1), r0: q.r0, r1: r}, {path: q.path.slice(k), r0: r, r1: q.r1}]);
        (pieces.get(q.split) ?? pieces.set(q.split, []).get(q.split)).push({m: ms[1], q});
        (pieces.get(pid) ?? pieces.set(pid, []).get(pid)).push({m: ms[0], q});
      } else (pieces.get(pid) ?? pieces.set(pid, []).get(pid)).push({m: sweepChain([q])[0], q});
    }
  }
  for (const [pid, list] of pieces) {
    const pos = [], idx = [], paths = [];
    for (const {m} of list) { const base = pos.length / 3; for (const x of m.positions) pos.push(x); for (const x of m.indices) idx.push(x + base); paths.push(m.path); }
    const q = list[0].q;
    out.set(pid, {positions: Float32Array.from(pos), indices: Uint32Array.from(idx), path: paths[0], paths, name: q.name, vesselId: q.id, side: q.side, r0: q.r0, r1: q.r1, terminal: true, set: true});
  }
  return out;
}
