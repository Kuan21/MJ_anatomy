// Adjacent-segment analysis of arteries and veins. A "segment" is one vessel mesh; each of its ends (tube tips) is looked at together with the nearest segment of the same kind that lies ahead of it:
//   gap        distance from the end-cap centre to that segment's surface (0 when they overlap)
//   tangent    end-to-end continuation: angle between this end's outward direction and the reversed outward direction of the neighbour's own end (0 = straight on).
//              At a side junction (the neighbour is a parent trunk) the angle is the branching angle and is only reported.
//   diameter   end-to-end: ratio of the two diameters; at a junction: branch diameter against trunk diameter
// `mode: 'before'` ignores the connector pieces of public/models/vessel-ends, `'after'` counts them: an end that carries a connector is measured from the connector's far end.
import esbuild from 'esbuild';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {loadFullAtlas} from './full-atlas.mjs';
import {tubeTips} from './tube-tips.mjs';
import {weldSurface, endFrame, sub, add, len, unit, dot} from './vessel-frames.mjs';
import {Grid} from '../audit-vessel-ends.mjs';
import {relationFor, UNKNOWN_MM} from './vessel-relation.mjs';

const root = new URL('../../', import.meta.url), file = f => fileURLToPath(new URL(f, root));
export const REGIONS = {upper: 'upper-limb', lower: 'lower-limb', thorax: 'trunk', head: 'head-neck'};
export const AHEAD_DEG = 70, SEARCH_MM = 40, FADE_RADIUS = .0018;
const isVessel = p => p.system === 'arterial' || p.system === 'venous';

export async function regionTools() {
  fs.mkdirSync(file('.sites-runtime'), {recursive: true});
  const out = file('.sites-runtime/region-entry.mjs');
  await esbuild.build({entryPoints: [file('scripts/lib/region-entry.ts')], bundle: true, format: 'esm', platform: 'node', outfile: out, logLevel: 'error', external: ['three']});
  return import(out + '?t=' + Date.now());
}

/** Everything the checks need: the full atlas, the region of each vessel, a triangle grid per kind. */
export async function loadVessels({mode = 'after', source} = {}) {
  const {anatomicalRegion, anatomicalSubregion, anatomicalSide} = await regionTools();
  const {atlas, geometry} = source ?? loadFullAtlas();
  const parts = atlas.parts.filter(isVessel), byId = new Map(parts.map(p => [p.id, p]));
  const isEnd = p => p.stream === 'vessel-ends';
  const bases = parts.filter(p => !isEnd(p)), ends = new Map(parts.filter(isEnd).map(p => [p.id.replace(/-END$/, ''), p]));
  const grids = {arterial: new Grid(), venous: new Grid()};
  const geo = new Map(), g = p => geo.get(p.id) ?? geo.set(p.id, (() => { const q = geometry(p); return {pos: q.positions, idx: q.indices}; })()).get(p.id);
  for (const p of mode === 'after' ? parts : bases) {
    const q = g(p);
    for (let i = 0; i < q.idx.length; i += 3) { const t = [0, 1, 2].map(k => [q.pos[q.idx[i + k] * 3], q.pos[q.idx[i + k] * 3 + 1], q.pos[q.idx[i + k] * 3 + 2]]); grids[p.system].add(p.id, t[0], t[1], t[2]); }
  }
  const info = new Map();
  /** surface graph + tips (with frames) of a part, cached */
  const infoOf = id => {
    if (info.has(id)) return info.get(id);
    const p = byId.get(id), q = g(p), surf = weldSurface(q.pos, q.idx), tips = [];
    if (!id.endsWith('-END')) { const t = tubeTips({pos: q.pos, idx: q.idx}); for (const i of t.tips) { const fr = endFrame(surf, t.pts[i]); if (fr) tips.push({at: t.pts[i], ...fr}); } }
    const entry = {surf, tips}; info.set(id, entry); return entry;
  };
  const region = p => { const r = anatomicalRegion(p); return {region: r, sub: anatomicalSubregion(p), side: anatomicalSide(p)}; };
  return {atlas, parts, bases, ends, grids, g, infoOf, region, byId};
}

/** The connector tube of `piece` that starts at this tip (its back end lies 1-1.5 mm inside the vessel, behind the end cap): far end centre, direction and radius there.
 *  A piece holds one tube per treated end, so tubes are told apart by their back end rather than by the nearest vertex. */
function connectorEnd(piece, g, tip) {
  const q = g(piece), n = q.pos.length / 3, par = Array.from({length: n}, (_, i) => i), f = x => { while (par[x] !== x) x = par[x] = par[par[x]]; return x; };
  for (let i = 0; i < q.idx.length; i += 3) { par[f(q.idx[i])] = f(q.idx[i + 1]); par[f(q.idx[i + 1])] = f(q.idx[i + 2]); }
  const comps = new Map(); for (let i = 0; i < n; i++) { const r = f(i); (comps.get(r) ?? comps.set(r, []).get(r)).push([q.pos[i * 3], q.pos[i * 3 + 1], q.pos[i * 3 + 2]]); }
  const want = add(tip.center, tip.dir, -.0015), reach = .0006 + 1.3 * tip.radius;
  let pick = null;
  for (const vs of comps.values()) {
    // the two ends of the tube: the vertex farthest from the first vertex, then the vertex farthest from that one
    const far = (from) => vs.reduce((b, v) => len(sub(v, from)) > len(sub(b, from)) ? v : b, vs[0]);
    const a = far(vs[0]), b = far(a), ring = (c) => { const m = vs.filter(v => len(sub(v, c)) < Math.max(.0016, 1.6 * tip.radius)); return m.reduce((s, v) => add(s, v, 1 / m.length), [0, 0, 0]); };
    for (const [start, end] of [[a, b], [b, a]]) {
      const sc = ring(start), d = len(sub(sc, want));
      if (d <= reach && (!pick || d < pick.d)) pick = {d, vs, end, sc};
    }
  }
  if (!pick) return null;
  // far end: vertices within 0.3 mm (along the tube) of the extreme vertex form the last ring
  const near = pick.vs.filter(v => len(sub(v, pick.end)) < .005), c0 = near.reduce((s, v) => add(s, v, 1 / near.length), [0, 0, 0]), axis = unit(sub(pick.end, c0));
  const ringV = pick.vs.filter(v => dot(sub(v, pick.end), axis) > -.0003), center = ringV.reduce((s, v) => add(s, v, 1 / ringV.length), [0, 0, 0]);
  let r = 0; for (const v of ringV) { const d = sub(v, center); r += Math.sqrt(Math.max(0, len(d) ** 2 - dot(d, axis) ** 2)) / ringV.length; }
  const rest = pick.vs.filter(v => { const d = len(sub(v, center)); return d > .0015 && d < .004; }), back = rest.length ? rest.reduce((s, v) => add(s, v, 1 / rest.length), [0, 0, 0]) : pick.sc;
  return {center, dir: unit(sub(center, back)), radius: Math.max(r, .0001), lengthMm: len(sub(center, pick.sc)) * 1000};
}

/** Ray-parity test: is p inside the closed mesh {pos, idx}? */
export function pointInside(p, {pos, idx}) {
  const d = [.8132, .4021, .4213], n = Math.hypot(...d); d[0] /= n; d[1] /= n; d[2] /= n;
  let hits = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const a = idx[i] * 3, b = idx[i + 1] * 3, c = idx[i + 2] * 3;
    const e1 = [pos[b] - pos[a], pos[b + 1] - pos[a + 1], pos[b + 2] - pos[a + 2]], e2 = [pos[c] - pos[a], pos[c + 1] - pos[a + 1], pos[c + 2] - pos[a + 2]];
    const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(det) < 1e-18) continue;
    const f = 1 / det, s = [p[0] - pos[a], p[1] - pos[a + 1], p[2] - pos[a + 2]], u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]); if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]); if (v < 0 || u + v > 1) continue;
    if (f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) > 0) hits++;
  }
  return hits % 2 === 1;
}
const deg = x => Math.acos(Math.max(-1, Math.min(1, x))) * 180 / Math.PI;
/** Segments count as adjacent when the gap is at most this many mm: a few millimetres plus six diameters, never more than SEARCH_MM. */
export const adjacentMm = diameterMm => Math.min(SEARCH_MM, 3 + 6 * diameterMm);

/** Ends the build rounded in the vessel's own mesh, and candidate ends that are none (the vessel carries on past them): {vesselId: [[x,y,z], ...]} from work/vessel-tip-plan.json (written by scripts/prepare-model-stream.mjs). */
let tipPlan = null;
function roundedTips() {
  if (tipPlan) return tipPlan;
  try { tipPlan = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../../work/vessel-tip-plan.json', import.meta.url)), 'utf8')); } catch { tipPlan = {}; }
  return tipPlan;
}

// A vessel the stream step swept again is one tube with two ends (work/resweep-ends.json); the other cap-like rings the tip finder meets along it (stacked collars of the source mesh, stubs of dropped side branches) are no ends, and no
// segment starts or stops there. An end counts when it lies within 12 mm of one of the two ends of the new tube (the same rule as the vessel-ends step).
const resweepEnds = (() => { try { return JSON.parse(fs.readFileSync(file('work/resweep-ends.json'), 'utf8')); } catch { return {}; } })();
const isEnd = (id, p) => { const t = resweepEnds[id]; return !t || t.ends.some(e => Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < .012); };

/** The two ends of a swept vessel's new tube, as {at, dir (outward along the tube's own axis)}; the one whose end is nearest this ring when no other ring of the vessel is nearer to it, else null. */
function sweptEndOf(swept, ring, tips) {
  const path = swept.path; if (!path?.length || path.length < 2) return null;
  const cand = [{at: swept.ends[0], next: path[1]}, {at: swept.ends[1], next: path[path.length - 2]}];
  for (const c of cand) {
    if (len(sub(ring, c.at)) > .012) continue;
    if (tips.some(o => o.center !== ring && len(sub(o.center, c.at)) < len(sub(ring, c.at)))) continue;
    return {at: c.at, dir: unit(sub(c.at, c.next))};
  }
  return null;
}

/** One row per end of every in-scope vessel that has a same-kind segment close enough ahead of it to be the next segment (or the trunk it joins).
 *  Ends without one are counted as terminal (`terminal`), ends that the vessel-ends step tapers to a point as `tapered`. */
export async function analyse({regions = ['upper'], mode = 'after', V} = {}) {
  V ??= await loadVessels({mode});
  const want = new Set(regions.map(r => REGIONS[r] ?? r)), rows = [], stats = {ends: 0, terminal: 0, tapered: 0, vessels: 0, open: []};
  // an end is only continued into a vessel of its own tree (scripts/lib/vessel-relation.mjs), the same rule the connectors of the vessel-ends step follow
  const relation = await relationFor(id => V.byId.get(id)?.name, V.bases.map(p => p.name)), allIds = V.bases.map(p => p.id);
  const related = (p, c, dist) => { const r = relation.rel(p.id, c.id ?? c); return r === 'yes' || (r === 'unknown' && dist <= UNKNOWN_MM / 1000); };
  const scope = V.bases.filter(p => want.has(V.region(p).region));
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const p of scope) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p.bounds[0][k]); hi[k] = Math.max(hi[k], p.bounds[1][k]); }
  const near = V.bases.filter(p => [0, 1, 2].every(k => p.bounds[1][k] > lo[k] - .05 && p.bounds[0][k] < hi[k] + .05));
  // every end cap of every nearby vessel: the candidates for "the next segment"
  const caps = {arterial: [], venous: []};
  for (const p of near) for (const t of V.infoOf(p.id).tips.filter(t => isEnd(p.id, t.center))) caps[p.system].push({id: p.id, name: p.name, ...t});
  stats.vessels = scope.length;
  for (const p of scope) {
    const rg = V.region(p), tips = V.infoOf(p.id).tips.filter(t => isEnd(p.id, t.center)), connector = V.ends.get(p.id);
    const rounded = mode === 'after' ? roundedTips()[p.id] ?? [] : [];
    for (const tip of tips) {
      stats.ends++;
      if (rounded.some(a => Math.hypot(a[0] - tip.at[0], a[1] - tip.at[1], a[2] - tip.at[2]) < .0012)) { stats.tapered++; continue; }
      let end = {at: tip.center, dir: tip.dir, radius: tip.radius, connector: false};
      if (mode === 'after' && connector) {
        const c = connectorEnd(connector, V.g, tip);
        if (c && c.lengthMm > 2.5) { if (c.radius < tip.radius * .4) { stats.tapered++; continue; } end = {at: c.center, dir: c.dir, radius: c.radius, connector: true}; }
      }
      // the proximal end of a swept pelvic branch (the new tube's end that is nearest this ring): the tube may stop beside a vein that is not its trunk, so the trunk lies off to the side of the end's axis (the left inferior gluteal vein ends
      // against the external iliac vein, 12 mm from the internal iliac vein). The end is measured from the true end of the tube along the tube's own axis, and the trunk counts as ahead of it whatever the angle (2026-12-14, #661)
      const swept = resweepEnds[p.id], sweptEnd = swept && PELVIC_BRANCH.test(p.name) ? sweptEndOf(swept, tip.center, tips) : null;
      if (sweptEnd) end = {...end, at: sweptEnd.at, dir: sweptEnd.dir};
      const d2 = end.radius * 2000, limit = adjacentMm(d2) / 1000, skip = new Set([p.id, p.id + '-END']);
      // (1) another end cap that faces this one
      let best = null;
      for (const c of caps[p.system]) {
        if (c.id === p.id) continue;
        const v = sub(c.center, end.at), dist = len(v); if (dist > limit || !related(p, c, dist)) continue;
        const faces = dist < Math.max(end.radius, c.radius) || (deg(dot(end.dir, unit(v))) <= 55 && deg(dot(c.dir, unit(sub(end.at, c.center)))) <= 70);
        if (faces && (!best || dist < best.dist)) best = {dist, cap: c};
      }
      // (2) otherwise the surface of the trunk it runs into
      const hit = relation.nearest(V.grids[p.system], end.at, p.id, limit, allIds);
      let kind, nId, nName, nRadius, angle, gap, target;
      if (best) {
        const surf = hit.tag ? hit.d : best.dist; gap = Math.min(best.dist, surf);
        target = {point: best.cap.center, dir: best.cap.dir, radius: best.cap.radius, inward: best.cap.dir.map(v => -v)};
        kind = 'end-to-end'; nId = best.cap.id; nName = best.cap.name; nRadius = best.cap.radius; angle = deg(-dot(end.dir, best.cap.dir));
      } else if (hit.tag && hit.q && (hit.d < end.radius * 1.2 || deg(dot(end.dir, unit(sub(hit.q, end.at)))) <= 70 || (sweptEnd && /internal iliac/i.test(V.byId.get(hit.tag.replace(/-END$/, ''))?.name ?? '')))) {
        gap = hit.d; kind = 'junction'; nId = hit.tag.replace(/-END$/, ''); const np = V.byId.get(nId) ?? V.byId.get(hit.tag); nName = np?.name ?? hit.tag;
        const fr = endFrame(V.infoOf(V.byId.has(nId) ? nId : hit.tag).surf, hit.q); nRadius = fr?.radius ?? null; angle = fr ? deg(Math.abs(dot(end.dir, fr.dir))) : null;
        target = {point: hit.q, dir: fr?.dir ?? null, radius: fr?.radius ?? end.radius, inward: fr ? unit(sub(fr.centroid, hit.q)) : unit(sub(hit.q, end.at))};
      } else { stats.terminal++; if (end.radius >= .0015) stats.open.push({id: p.id, name: p.name, side: rg.side, sub: rg.sub, diameterMm: +(end.radius * 2000).toFixed(1), at: end.at.map(v => +v.toFixed(3))}); continue; }
      // a connector that dives into the next tube ends inside it: overlap, not a gap
      if (gap > 0 && [nId, hit.tag].some(id => id && V.byId.has(id) && pointInside(end.at, V.g(V.byId.get(id))))) gap = 0;
      rows.push({id: p.id, name: p.name, system: p.system, region: rg.region, sub: rg.sub, side: rg.side, at: end.at, diameterMm: +d2.toFixed(2), connector: end.connector,
        gapMm: +(gap * 1000).toFixed(2), kind, tangentDeg: angle == null ? null : +angle.toFixed(0), neighbourId: nId, neighbour: nName, neighbourDiameterMm: nRadius ? +(nRadius * 2000).toFixed(2) : null,
        diameterRatio: nRadius ? +(Math.max(end.radius, nRadius) / Math.min(end.radius, nRadius)).toFixed(2) : null, dir: end.dir, radius: end.radius, capAt: end.at, tipAt: tip.at, target});
    }
  }
  // a vessel has one proximal end: of the ends of a pelvic branch that face the internal iliac trunk only the nearest one is the junction, the others are distal ends in the muscle (not a gap)
  const toTrunk = r => PELVIC_BRANCH.test(r.name) && /internal iliac/i.test(r.neighbour ?? '') && (r.kind === 'junction' || r.kind === 'end-to-end'), best = new Map();
  for (const r of rows) if (toTrunk(r)) { const b = best.get(r.id); if (!b || r.gapMm < b.gapMm) best.set(r.id, r); }
  for (let i = rows.length - 1; i >= 0; i--) { const r = rows[i]; if (!toTrunk(r)) continue; if (r === best.get(r.id)) r.proximal = true; else { rows.splice(i, 1); stats.terminal++; } }
  return {rows, stats, V};
}
export const GAP_FACTOR = .5;   // a gap is listed when it is larger than half the vessel's diameter
export const bigGaps = rows => rows.filter(r => r.gapMm > r.diameterMm * GAP_FACTOR);

/** Which gaps the vessel-ends step bridges with a connector: a continuation (end facing end) within reach, or a branch that runs into its trunk within a few diameters.
 *  Small branches that stop short of a trunk are left alone: they end in muscle or fascia, and joining them would invent anatomy. */
export function bridgeable(r) {
  if (r.sub === 'hand') return false;
  if (LIMB_BRIDGES.some(b => b.id === r.id && Math.hypot(b.at[0] - r.capAt[0], b.at[1] - r.capAt[1], b.at[2] - r.capAt[2]) < .003)) return true;   // listed in scripts/data/limb-bridges.json: joined across any gap (checked in 3D)   // the hand and fingers have their own digit rig (finger motion): connectors there would not follow the phalanges, so those ends keep their original connector and are listed instead
  if (r.gapMm <= r.diameterMm * GAP_FACTOR) return false;
  if (r.kind === 'end-to-end') return r.tangentDeg <= 120 && r.gapMm <= adjacentMm(r.diameterMm);
  // the proximal end of a pelvic branch of the internal iliac vessel always joins the trunk, however far the model's branch stops from it (check VS-09, 2026-11-22: it used to be joined to a neighbouring branch instead);
  // its other ends are the distal ends and are not joined (see the proximal ends in analyse: check VS-11/12, 2026-11-28: they were bridged to the trunk through the veins in between)
  if (r.proximal) return r.gapMm <= adjacentMm(r.diameterMm);
  return (r.diameterMm > 3.6 || r.gapMm <= 1.5 * r.diameterMm + 1) && r.gapMm <= 2 + 3 * r.diameterMm;
}
const LIMB_DATA = JSON.parse(fs.readFileSync(file('scripts/data/limb-bridges.json'), 'utf8')), LIMB_BRIDGES = LIMB_DATA.bridges;
/** True for the ends listed in scripts/data/limb-bridges.json. */
export const isLimbBridge = r => LIMB_BRIDGES.some(b => b.id === r.id && Math.hypot(b.at[0] - r.capAt[0], b.at[1] - r.capAt[1], b.at[2] - r.capAt[2]) < .003);
const PELVIC_BRANCH = /gluteal|pudendal|obturator|vesical|middle rectal|uterine|vaginal|lateral sacral|iliolumbar|prostatic/i;
