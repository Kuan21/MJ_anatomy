// Junction bridges (腹部斷口): the vessels the blood-flow table (scripts/blood-flow/data/abdomen.json) lists as open, and the loose pieces of one vessel, get a round connector tube from their own open end
// to the wall of the vessel they join, so the two meshes meet (within the 1 mm the vessel checks use) and the flow of the animation runs through. Nothing in the source meshes is moved.
//   pair  {down, up}      the downstream vessel's open end nearest to `up` is joined to the wall of `up`
//   self  {self}          every loose cluster of the vessel `self` (pieces that touch neither its own main cluster nor a neighbour named in `near`) is joined to the nearest wall of the others / of `near`
// Each bridge is a Hermite curve from the end ring (leaving along the vessel's own axis) to a point just inside the target wall, tubed with the end radius (tapering a little), 12 sides. Pure geometry: the caller
// (scripts/prepare-vessel-ends.mjs) adds the pieces to the vessel-ends stream as `<id>-END`, which belong to the downstream vessel. Lives in scripts/vessel-tubes/ (not scripts/lib/: the paokao step cache hashes all of scripts/lib/).
import {tubeTips} from '../audit-vessel-ends.mjs';
import {weldSurface, endFrame, bridgePath, sub, add, len, unit, dot} from '../lib/vessel-frames.mjs';
import {tube} from '../lib/nerve-schematics.mjs';
import {closestOnTri} from '../lib/heart-geom.mjs';

export const TOUCH = .001, SIDES = 12;

/** Triangle soup of the target meshes with a coarse cell grid, for nearest-point queries. */
export class Soup {
  constructor(meshes, cell = .004) {
    this.cell = cell; this.tris = []; this.cells = new Map(); this.owner = [];
    for (const m of meshes) for (let i = 0; i < m.idx.length; i += 3) {
      const t = [0, 1, 2].map(k => [m.pos[m.idx[i + k] * 3], m.pos[m.idx[i + k] * 3 + 1], m.pos[m.idx[i + k] * 3 + 2]]), n = this.tris.length; this.tris.push(t); this.owner.push(m.id);
      const lo = [0, 1, 2].map(a => Math.floor(Math.min(t[0][a], t[1][a], t[2][a]) / cell)), hi = [0, 1, 2].map(a => Math.floor(Math.max(t[0][a], t[1][a], t[2][a]) / cell));
      for (let x = lo[0]; x <= hi[0]; x++) for (let y = lo[1]; y <= hi[1]; y++) for (let z = lo[2]; z <= hi[2]; z++) { const k = x + ',' + y + ',' + z; (this.cells.get(k) ?? this.cells.set(k, []).get(k)).push(n); }
    }
  }
  /** nearest point on the soup within `max` (metres), or null */
  nearest(p, max = .06) {
    let best = null; const c = this.cell, r = Math.ceil(max / c), cx = Math.floor(p[0] / c), cy = Math.floor(p[1] / c), cz = Math.floor(p[2] / c), seen = new Set();
    for (let ring = 0; ring <= r; ring++) {
      if (best && best.d < (ring - 1) * c) break;
      for (let x = cx - ring; x <= cx + ring; x++) for (let y = cy - ring; y <= cy + ring; y++) for (let z = cz - ring; z <= cz + ring; z++) {
        if (Math.max(Math.abs(x - cx), Math.abs(y - cy), Math.abs(z - cz)) !== ring) continue;
        for (const n of this.cells.get(x + ',' + y + ',' + z) ?? []) { if (seen.has(n)) continue; seen.add(n); const [a, b, d] = this.tris[n], q = closestOnTri(p, a, b, d), dd = len(sub(p, q)); if (dd <= max && (!best || dd < best.d)) best = {d: dd, q, tri: n, owner: this.owner[n]}; }
      }
    }
    return best;
  }
}
/** Consecutive control points that coincide (the Hermite curve starts and ends on its end points, so a bridge with no lead-in or lead-out repeats them) would give the tube a zero-length step: dropped. */
const dedupe = P => P.filter((q, i) => i === 0 || len(sub(q, P[i - 1])) > 1e-5);
const normalOf = t => { const u = sub(t[1], t[0]), v = sub(t[2], t[0]), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return unit(n); };

/** Is the point inside one of the closed meshes of the soup? Parity test per mesh (a ray along a fixed odd direction crosses the faces of a mesh an odd number of times from inside); the meshes of two vessels that overlap are tested one by one. */
function insideSoup(soup, p) {
  const d = unit([.8231, .3217, .4673]), hits = new Map();
  for (let n = 0; n < soup.tris.length; n++) {
    const t = soup.tris[n], e1 = sub(t[1], t[0]), e2 = sub(t[2], t[0]), h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], a = dot(e1, h);
    if (Math.abs(a) < 1e-14) continue;
    const f = 1 / a, sv = sub(p, t[0]), u = f * dot(sv, h); if (u < 0 || u > 1) continue;
    const q = [sv[1] * e1[2] - sv[2] * e1[1], sv[2] * e1[0] - sv[0] * e1[2], sv[0] * e1[1] - sv[1] * e1[0]], v = f * dot(d, q); if (v < 0 || u + v > 1) continue;
    if (f * dot(e2, q) > 1e-9) hits.set(soup.owner[n], (hits.get(soup.owner[n]) ?? 0) + 1);
  }
  for (const c of hits.values()) if (c % 2 === 1) return true;
  return false;
}
/** Radius (m) of the vessel wall around a point: the vertices within 6 mm (12, then 20 mm for a coarse mesh) give a principal axis, and the radius is the RMS distance of their vertices from it; null when too few. For walls that do not close, where the inside test fails. */
function localRadius(soup, q) {
  let pts = []; for (const reach of [.006, .012, .02]) { pts = []; for (const t of soup.tris) for (const v of t) if (len(sub(v, q)) < reach) pts.push(v); if (pts.length >= 24) break; }
  if (pts.length < 12) return null;
  const c = pts.reduce((a, v) => add(a, v, 1 / pts.length), [0, 0, 0]), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const v of pts) { const d = sub(v, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j] / pts.length; }
  let axis = unit([1, .37, .21]); for (let k = 0; k < 24; k++) axis = unit([0, 1, 2].map(i => cov[i][0] * axis[0] + cov[i][1] * axis[1] + cov[i][2] * axis[2]));
  let r2 = 0; for (const v of pts) { const d = sub(v, c), along = dot(d, axis); r2 += (dot(d, d) - along * along) / pts.length; }
  return Math.sqrt(r2);
}
/** The far end of a bridge must lie wholly inside the vessel it joins, or its end cap shows as a bump on the wall: the deepest entry (down to 0.5 mm) and the widest end radius (down to 0.3 of the start) whose end ring and centre are all inside. */
function buryEnd(soup, q, inward, radius, depth0) {
  const side = Math.abs(inward[0]) < .8 ? [1, 0, 0] : [0, 1, 0], a = unit([inward[1] * side[2] - inward[2] * side[1], inward[2] * side[0] - inward[0] * side[2], inward[0] * side[1] - inward[1] * side[0]]), b = [inward[1] * a[2] - inward[2] * a[1], inward[2] * a[0] - inward[0] * a[2], inward[0] * a[1] - inward[1] * a[0]];
  for (let depth = depth0; depth >= .0005; depth -= .00025) for (const scale of [.86, .7, .55, .42, .3]) {
    const c = add(q, inward, depth), r = radius * scale; let ok = insideSoup(soup, c);
    for (let k = 0; ok && k < 8; k++) { const th = k * Math.PI / 4, pt = [0, 1, 2].map(i => c[i] + (a[i] * Math.cos(th) + b[i] * Math.sin(th)) * r); ok = insideSoup(soup, pt); }
    if (ok) return {depth, scale};
  }
  return null;
}

/** The open ends of one mesh: [{center, dir (out of the tube), radius}] from the skeleton tips; ends that are not tube ends (frame unclear) are left out. */
export function openEnds(mesh) {
  const g = {pos: mesh.pos, idx: mesh.idx}, t = tubeTips(g), W = weldSurface(mesh.pos, mesh.idx), out = [];
  for (let k = 0; k < t.tips.length; k++) { const f = endFrame(W, t.pts[t.tips[k]]); if (f) out.push({...f, tip: t.pts[t.tips[k]], mesh: mesh.id}); }
  return out;
}

/** Connected shells of a mesh (welded vertices), as separate {pos, idx} meshes. */
export function shells(mesh) {
  const key = new Map(), remap = new Uint32Array(mesh.pos.length / 3);
  for (let i = 0; i < remap.length; i++) { const k = `${Math.round(mesh.pos[i * 3] * 1e5)},${Math.round(mesh.pos[i * 3 + 1] * 1e5)},${Math.round(mesh.pos[i * 3 + 2] * 1e5)}`; let v = key.get(k); if (v === undefined) { v = key.size; key.set(k, v); } remap[i] = v; }
  const parent = Array.from({length: key.size}, (_, i) => i), find = x => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
  for (let i = 0; i < mesh.idx.length; i += 3) { const a = find(remap[mesh.idx[i]]), b = find(remap[mesh.idx[i + 1]]), c = find(remap[mesh.idx[i + 2]]); parent[b] = a; parent[c] = a; }
  const groups = new Map();
  for (let i = 0; i < mesh.idx.length; i += 3) { const r = find(remap[mesh.idx[i]]); (groups.get(r) ?? groups.set(r, []).get(r)).push(i); }
  return [...groups.values()].map((tris, n) => { const map = new Map(), pos = [], idx = []; for (const i of tris) for (let k = 0; k < 3; k++) { const v = mesh.idx[i + k]; if (!map.has(v)) { map.set(v, pos.length / 3); pos.push(mesh.pos[v * 3], mesh.pos[v * 3 + 1], mesh.pos[v * 3 + 2]); } idx.push(map.get(v)); } return {id: mesh.id, shell: n, pos: Float32Array.from(pos), idx: Uint32Array.from(idx)}; });
}

/** Smallest distance from the vertices of `a` to the soup (metres). */
const minDist = (a, soup, max = .05) => { let m = Infinity; for (let i = 0; i < a.pos.length; i += 3) { const h = soup.nearest([a.pos[i], a.pos[i + 1], a.pos[i + 2]], max); if (h && h.d < m) m = h.d; } return m; };

/**
 * The bridge from `down` (meshes) to the wall in `soup`. Two kinds of start are tried and the cheaper one is taken:
 *   end   an open end of the vessel (tube tips); a bridge that must turn back on itself costs more (the end faces away from the wall)
 *   side  the vessel's wall point nearest to the wall: the bridge starts on the vessel's own axis there and leaves it sideways, like the root of a small branch
 * Returns {center, dir, radius, to, hit, kind, align, gapMm, path, mesh} or null. `hint` {at: [x,y,z] mm}: prefer the start nearest to that place.
 */
export function bridgeFrom(down, soup, {hint, back, through, side = true, depthAt, obstacleDepth, skip} = {}) {
  const cands = [];
  for (const m of down) {
    const ends = openEnds(m);
    for (const e of ends) {
      const h = soup.nearest(e.center, .08); if (!h) continue;
      const align = dot(e.dir, unit(sub(h.q, e.center)));
      cands.push({kind: 'end', center: e.center, dir: e.dir, radius: e.radius, mesh: m.id, tip: e.tip, hit: h, align, cost: h.d * (1 + Math.max(0, .7 - align) * 1.5)});
    }
    if (side) {
      let bd = Infinity, bi = -1, bh = null;
      for (let i = 0; i < m.pos.length; i += 3) { const h = soup.nearest([m.pos[i], m.pos[i + 1], m.pos[i + 2]], .08); if (h && h.d < bd) { bd = h.d; bi = i; bh = h; } }
      // a side start is only taken near the vessel's own open end (a branch leaves its trunk at its root, not from the middle of its course)
      if (bh && (!ends.length || ends.some(e => len(sub(e.center, [m.pos[bi], m.pos[bi + 1], m.pos[bi + 2]])) < Math.max(.008, e.radius * 5)))) {
        const W = weldSurface(m.pos, m.idx), f = endFrame(W, [m.pos[bi], m.pos[bi + 1], m.pos[bi + 2]]);
        if (f) {
          // the start of a side bridge lies on the vessel's own axis at that place: the middle between the wall point and the vertex of the opposite wall (within 2.6 radii), not the centroid of the 5 mm around it (which leaves the lumen of a thin or bent vessel and shows the start cap)
          const pD = [m.pos[bi], m.pos[bi + 1], m.pos[bi + 2]]; let far = null, fd = 0;
          for (let i = 0; i < m.pos.length; i += 3) { const d = Math.hypot(m.pos[i] - pD[0], m.pos[i + 1] - pD[1], m.pos[i + 2] - pD[2]); if (d > fd && d < 2.6 * f.radius) { fd = d; far = [m.pos[i], m.pos[i + 1], m.pos[i + 2]]; } }
          const c = far ? [0, 1, 2].map(a => (pD[a] + far[a]) / 2) : f.centroid, local = far ? fd / 2 : f.radius, dir = unit(sub(bh.q, c));
          cands.push({kind: 'side', center: c, dir, radius: Math.min(f.radius, local) * .85, mesh: m.id, tip: [m.pos[bi], m.pos[bi + 1], m.pos[bi + 2]], hit: bh, align: 1, cost: (bh.d + 0.0015) * 1.15});
        }
      }
    }
  }
  if (hint) for (const c of cands) c.cost += len(sub(c.center, hint.map(v => v / 1000))) * 4;
  cands.sort((a, b) => a.cost - b.cost);
  const best = cands[0]; if (!best) return null;
  const {center, dir, radius, hit} = best, n = normalOf(soup.tris[hit.tri]);
  // join just inside the wall: from the side the bridge comes from (the normal that faces the start), by about half the radius
  const sideSign = dot(n, sub(center, hit.q)) >= 0 ? 1 : -1, inward = n.map(v => -v * sideSign), buried = through === undefined ? buryEnd(soup, hit.q, inward, radius, Math.min(.0025 + radius * .8, .004)) : null, rU = buried ? null : localRadius(soup, hit.q), depth = through ?? buried?.depth ?? (rU ? Math.max(.0006, Math.min(Math.min(.0015 + radius * .8, .004), .8 * rU)) : Math.min(.0015 + radius * .8, .004, .0012 + radius * .3)), endScale = through === undefined ? (buried?.scale ?? (rU ? Math.max(.3, Math.min(.86, .45 * rU / radius)) : .35)) : .86, to = add(hit.q, inward, depth);
  const backBy = back ?? (best.kind === 'side' ? 0 : Math.max(.003, radius * .8));
  // tangents that point away from the chord (the end faces away from the wall, or the wall normal points back) would make the curve loop: they are blended toward the chord
  const chord0 = unit(sub(to, center)), blend = v => dot(v, chord0) > .3 ? v : unit(v.map((x, i) => x * .3 + chord0[i] * .7)), arrive = blend(unit(inward)), dir0 = blend(dir);
  let path = bridgePath(center, dir0, to, arrive, {n: 9, back: backBy, over: 0});
  // a bridge that runs through a bone goes round it: the middle of the path is moved (forward, back, sideways, up, down; as little as possible) until the whole tube is clear
  if (depthAt || obstacleDepth) {
    // bone and big vessels apart: a path that only crosses big vessels (they overlap in the source meshes) may only bend a little, and never loop; one that runs through bone may go round it
    const worst = (P, bone, obs) => { let w = Infinity; const free = Math.min(.004, len(sub(to, center)) / 4); for (const q of P) { if (len(sub(q, center)) < free || len(sub(q, to)) < free) continue; if (bone && depthAt) w = Math.min(w, depthAt(q) - radius); if (obs && obstacleDepth) w = Math.min(w, obstacleDepth(q, skip) + .0004); } return w; };
    const lengthOf = P => P.slice(1).reduce((a, q, k) => a + len(sub(q, P[k])), 0), chordLen = len(sub(to, center));
    const boneBad = worst(path, true, false) < .0004, anyBad = worst(path, true, true) < .0004;
    if (anyBad) {
      const mid = [0, 1, 2].map(a => (center[a] + to[a]) / 2); let found = null;
      const axes = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0]], maxOff = boneBad ? .04 : .006, maxLen = boneBad ? 2.2 : 1.25;
      for (let off = .002; off <= maxOff && !found; off += .002) for (const ax of axes) {
        const via = add(mid, ax, off), c1 = unit(sub(via, center)), c2 = unit(sub(to, via)), tang = unit(c1.map((v, i) => v + c2[i]));
        const cand = [...bridgePath(center, dir0, via, tang, {n: 13, back: backBy, over: 0}).slice(0, -1), ...bridgePath(via, tang, to, arrive, {n: 13, back: 0, over: 0}).slice(1)];
        if (lengthOf(cand) > maxLen * chordLen + .003) continue;
        const w = worst(cand, true, boneBad || true); if (w >= .0004 && (!found || off < found.off)) found = {off, cand};
      }
      if (found) path = found.cand;
    }
  }
  path = dedupe(path);
  // the start cap must not show either: the widest start (down to 0.4 of the radius) whose ring and centre lie inside the vessel the bridge leaves
  let startScale = .9;
  { const dsoup = new Soup(down), c0 = path[0], t0 = unit(sub(path[1], path[0])), sd = Math.abs(t0[0]) < .8 ? [1, 0, 0] : [0, 1, 0], a0 = unit([t0[1] * sd[2] - t0[2] * sd[1], t0[2] * sd[0] - t0[0] * sd[2], t0[0] * sd[1] - t0[1] * sd[0]]), b0 = [t0[1] * a0[2] - t0[2] * a0[1], t0[2] * a0[0] - t0[0] * a0[2], t0[0] * a0[1] - t0[1] * a0[0]];
    startScale = .4;
    for (const sc of [.9, .75, .6, .5]) { let ok = insideSoup(dsoup, c0); for (let k = 0; ok && k < 8; k++) { const th = k * Math.PI / 4, pt = [0, 1, 2].map(i => c0[i] + (a0[i] * Math.cos(th) + b0[i] * Math.sin(th)) * radius * sc); ok = insideSoup(dsoup, pt); } if (ok) { startScale = sc; break; } } }
  return {kind: best.kind, startScale, depth, rU, buried: !!buried, center, dir, radius, endScale, to, hit, align: best.align, gapMm: +(len(sub(hit.q, center)) * 1e3).toFixed(1), path, mesh: best.mesh, tip: best.tip};
}

/** Round tube along a bridge path: the start radius at the vessel, 0.86 of it at the wall. */
export function bridgeGeometry(b, samples) {
  const length = b.path.slice(1).reduce((a, q, k) => a + len(sub(q, b.path[k])), 0), s = samples ?? Math.max(2 * (b.path.length - 1), Math.ceil(length * 1e3 / (b.spacingMm ?? 1.2) / (b.path.length - 1)) * (b.path.length - 1));
  return tube(b.path, Math.max(.00035, b.radius * (b.startScale ?? .9)), b.radius * (b.endScale ?? .86), s, SIDES);
}

// ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
// The plan for a region: the open joints of its blood-flow table and the loose pieces of its vessels.

export const MAX_SELF_MM = 45;   // a loose piece is joined only when its bridge is shorter than this: beyond it the piece is listed, not joined
const SHELL_MIN_TRIANGLES = 20;   // smaller crumbs are not pieces of a vessel (the blood-flow network drops them too, 5 mm)
const spreads = v => v.kind === 'artery' || !!v.distributes;
/** Which vessel of a joint reaches over to the other: arteries and distributing veins (portal tree) branch downstream; draining veins gather from upstream. */
export const rolesOf = (V, from, to) => spreads(V.get(to)) ? {branch: to, trunk: from} : {branch: from, trunk: to};

const meshUnion = list => { const pos = [], idx = []; for (const m of list) { const base = pos.length / 3; for (const v of m.pos) pos.push(v); for (const i of m.idx) idx.push(i + base); } return {id: list[0]?.id, pos: Float32Array.from(pos), idx: Uint32Array.from(idx)}; };

/**
 * pairs [{from, to}] (blood-flow gaps between two vessels) and selfs [name] (vessels with loose pieces); `meshesOf(name)` gives [{id, pos, idx}] in the space the blood-flow table measures (hilum / vena cava shifts applied);
 * V is the Map name -> vessel of scripts/blood-flow/data/*.json. Returns [{id, name, geometry, tip, kind, gapMm, from, to}] (geometry in measured space; the caller maps it back).
 */
export function planJunctions({pairs, selfs, meshesOf, V, overrides = {}, chains = [], clear = path => path, depthAt, obstacleDepth}) {
  const out = [], notes = [];
  const ivcIds = new Set(meshesOf('Inferior vena cava').map(m => m.id));   // a bridge into the vena cava is sampled every 0.6 mm: its wall-crossing rings stay a small share of the vertices that touch the cava (scripts/test-ivc-shift.mjs lets 5 % of them be left behind when the cava's back wall moves forward)
  const add1 = (name, b, label, owners) => { const path = dedupe(clear(b.path, b.radius)), geometry = bridgeGeometry({...b, path, spacingMm: ivcIds.has(b.hit.owner) ? .6 : 1.2}); out.push({dbg: {depthMm: +(b.depth * 1e3).toFixed(2), endScale: +b.endScale.toFixed(2), rUmm: b.rU ? +(b.rU * 1e3).toFixed(2) : null}, buried: b.buried, id: b.mesh, trunkId: owners?.length ? owners.reduce((best, m) => { let d = Infinity; for (let i = 0; i < m.pos.length; i += 3) d = Math.min(d, Math.hypot(m.pos[i] - b.to[0], m.pos[i + 1] - b.to[1], m.pos[i + 2] - b.to[2])); return !best || d < best.d ? {d, id: m.id} : best; }, null).id : b.hit.owner, name, geometry, path, tip: b.tip, kind: b.kind, gapMm: b.gapMm, label, radiusMm: +(b.radius * 1e3).toFixed(2), to: b.to}); return geometry; };
  for (const {from, to} of pairs) {
    const {branch, trunk} = rolesOf(V, from, to), B = meshesOf(branch), T = meshesOf(trunk), label = `${from} > ${to}`;
    if (!B.length || !T.length) { notes.push(`${label}: no mesh`); continue; }
    const extra = (overrides[label]?.alsoTo ?? []).flatMap(meshesOf), b = bridgeFrom(B, new Soup([...T, ...extra]), {...overrides[label], depthAt, obstacleDepth, skip: new Set([...B, ...T, ...extra].map(m => m.id))});
    if (!b) { notes.push(`${label}: no bridge found`); continue; }
    add1(branch, b, label, T);
  }
  for (const name of selfs) {
    const chain = spreads(V.get(name)) || chains.includes(name), all = meshesOf(name), shs = all.flatMap(shells).filter(s => s.idx.length >= SHELL_MIN_TRIANGLES * 3), v = V.get(name), named = (spreads(v) ? v.upstream : v.downstream).filter(n => n !== name);   // the side the blood-flow table roots a vessel on: a branch on its upstream vessel, a tributary on the vessel it drains into
    const neigh = named.flatMap(meshesOf), nsoup = neigh.length ? new Soup(neigh) : null, label = `${name} (loose pieces)`;
    // clusters: shells that touch
    let clusters = shs.map(s => [s]);
    const touching = (A, Bc) => { const sb = new Soup(Bc); return A.some(a => minDist(a, sb, TOUCH * 1.2) <= TOUCH); };
    for (let merged = true; merged;) { merged = false; outer: for (let i = 0; i < clusters.length; i++) for (let j = i + 1; j < clusters.length; j++) if (touching(clusters[i], clusters[j])) { clusters[i] = clusters[i].concat(clusters[j]); clusters.splice(j, 1); merged = true; break outer; } }
    // rooted: an open end of the cluster sits at the wall of the neighbour (a piece that only lies along the neighbour's wall is not joined to it: the flow of the animation starts at an end)
    const rooted = c => nsoup && c.some(s => openEnds(s).some(e => { const h = nsoup.nearest(e.center, .01); return h && h.d <= TOUCH + e.radius * .5; }));
    const home = clusters.filter(rooted), loose = clusters.filter(c => !rooted(c));
    if (!loose.length) { notes.push(`${label}: every piece touches a neighbour`); continue; }
    if (!home.length && chain) home.push(loose.splice(loose.reduce((k, c, i) => c.reduce((a, s) => a + s.idx.length, 0) > loose[k].reduce((a, s) => a + s.idx.length, 0) ? i : k, 0), 1)[0]);   // none touches a neighbour: the largest is the home
    let attached = home.flat();   // meshes the loose pieces may join: the home clusters, the neighbours named, and every piece already joined
    while (loose.length) {
      let best = null;
      for (let i = 0; i < loose.length; i++) {
        const targets = chain ? [...attached, ...neigh] : neigh, b = bridgeFrom(loose[i], new Soup(targets), {...overrides[label], depthAt, obstacleDepth, skip: new Set([...loose[i], ...targets].map(m => m.id))});
        if (b && b.gapMm <= MAX_SELF_MM && (!best || b.gapMm < best.b.gapMm)) best = {i, b};
      }
      if (!best) { notes.push(`${label}: ${loose.length} piece(s) with no wall in reach`); break; }
      const [c] = loose.splice(best.i, 1); add1(name, best.b, label); attached = attached.concat(c);
    }
  }
  const kept = []; for (const q of out) if (!kept.some(k => k.id === q.id && len(sub(k.to, q.to)) < .001 && len(sub(k.path[0], q.path[0])) < .001)) kept.push(q);   // the same bridge asked for twice (a joint and a loose piece)
  return {pieces: kept, notes};
}
