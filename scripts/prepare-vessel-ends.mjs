// Vessel ends. The atlas vessels are closed tubes cut off where the source segmentation stopped, so once the muscles around them are hidden some
// ends hang in mid-air. Every end is audited (scripts/audit-vessel-ends.mjs) and then handled in one of three ways:
//   joined    nothing to do: the end touches its parent or branch
//   gap       a vessel of the same kind lies within 12 mm: a thin curved connector tube is added, so the end now continues into it
//   fade      a small vessel (radius <= 1.8 mm) that really does end in muscle, organ or fascia, or nothing is near it: the end is tapered to a point
//   enters    a large vessel entering an organ or bone (aorta root, hepatic veins …): left as it is and listed
// docs/vessel-ends.md, plus app/mj-vessel-ends.json (vessels whose cards say that an end fades into tissue).
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {createStream} from './lib/stream-writer.mjs';
import {tube} from './lib/nerve-schematics.mjs';
import {auditEnds, atlas, geom, surfacePieces, Grid, NOT_VESSELS, triDist} from './audit-vessel-ends.mjs';
import {groinPlans, cutBeyondPlane, nearRemoved, centreLine} from './lib/groin-weld.mjs';
import {weldSurface, endFrame as endFrameOf, bridgePath, sub, add, len, unit} from './lib/vessel-frames.mjs';
import {loadFullAtlas, STREAMS} from './lib/full-atlas.mjs';
import {loadVessels, analyse, bridgeable, regionTools, pointInside} from './lib/vessel-segments.mjs';
import {relationFor} from './lib/vessel-relation.mjs';
import {COINCIDENT_PAIRS} from './lib/coincident-offset.mjs';
const COINCIDENT_IDS = new Set(COINCIDENT_PAIRS.flat());   // the junction planning reads these meshes as the source holds them: moving the surfaces apart must not change which of two copies a bridge belongs to
import {TriGrid} from './lib/stability-geom.mjs';
import {planJunctions, rolesOf} from './vessel-tubes/junction-bridges.mjs';
import {quizModule} from './quiz-modules.mjs';
import {planTips, tipKey, NECK_ROOT_ARM_RIG, PELVIC_VESSELS, sameJunctionTip} from './lib/vessel-tip-plan.mjs';

const root = new URL('../', import.meta.url), file = f => fileURLToPath(new URL(f, root));
const stamp = file('work/vessel-ends.stamp'), out = new URL('public/models/stream/', root), manifest = file('public/models/vessel-ends/vessel-ends-stream.json.gz');
const inputs = ['work/resweep-ends.json', 'scripts/lib/full-atlas.mjs', 'scripts/prepare-vessel-ends.mjs', 'scripts/lib/groin-weld.mjs', 'scripts/lib/vessel-tip-plan.mjs', 'scripts/lib/vessel-relation.mjs', 'app/mj-vessel-parents.json', 'scripts/lib/vessel-tip-shape.mjs', 'scripts/audit-vessel-ends.mjs', 'scripts/lib/nerve-schematics.mjs', 'scripts/lib/vessel-frames.mjs', 'scripts/lib/vessel-segments.mjs', 'scripts/lib/tube-tips.mjs', 'scripts/lib/region-entry.ts', 'app/mj-part-regions.ts', 'public/models/atlas.json', 'public/models/atlas-stream.json', 'app/anatomy-source-overrides.json', 'scripts/vessel-tubes/junction-bridges.mjs', 'scripts/vessel-tubes/junction-pairs.json', 'scripts/blood-flow/data/abdomen.json', 'app/biomechanics-v2/renal-hilum-shift.ts', 'app/biomechanics-v2/ivc-shift.ts', ...STREAMS.filter(s => !s.startsWith('vessel-ends')).map(s => 'public/models/' + s)];
const hash = createHash('sha256').update(inputs.map(f => fs.readFileSync(file(f))).join('')).digest('hex');
try { if (fs.readFileSync(stamp, 'utf8') === hash && fs.existsSync(manifest)) { console.log('Vessel ends: up to date.'); process.exit(0); } } catch {}

const GAP_MM = 12, FADE_RADIUS = .0018;

const unshaped = new Set(JSON.parse(fs.readFileSync(file('public/models/atlas-stream.json'), 'utf8')).shapedVesselTips?.unshaped ?? []);   // tips the stream step found no wall to narrow: they keep the old cone
// tips shaped by the stream step, or no end at all (the vessel carries on past them), get no cone
// A vessel the stream step swept again (scripts/lib/vessel-resweep.mjs) has the surface of its new tube only: the ends the source mesh showed inside crumpled stretches (sheet edges, fan tips) are gone with that surface, and an end piece or a bridge built for one
// of them would float or reach into the bone. An end is kept when it lies within 12 mm of one of its two ends.
const resweepEnds = (() => { try { return JSON.parse(fs.readFileSync(file('work/resweep-ends.json'), 'utf8')); } catch { return {}; } })();
const onNewTube = (id, p) => {
  // only the two ends of the new tube: the audits read the delivered tube (scripts/lib/full-atlas.mjs), so the ends the source showed along the way (stubs of side branches the sweep dropped) are not ends any more; a bridge built for one of them
  // curls back on itself beside the vein (the knot of stacked green collars at the right inferior gluteal vein)
  const t = resweepEnds[id]; return !t || t.ends.some(e => Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]) < (t.tol ?? .012));
};
const rows = auditEnds().filter(r => onNewTube(r.id, r.at)), plan = process.env.MJ_NO_TIP_SHAPE ? {tapers: [], buried: []} : await planTips(rows), shapedTips = new Set([...plan.tapers.filter(t => !unshaped.has(tipKey(t.row))), ...plan.buried].map(t => t.row)), parts = new Map(atlas.parts.map(p => [p.id, p])), cache = new Map();
/** Welded surface graph of a vessel mesh (cached). */
function surface(id) {
  if (!cache.has(id)) { const g = geom(parts.get(id)); cache.set(id, weldSurface(g.pos, g.idx)); }
  return cache.get(id);
}
const endFrame = (id, tip) => endFrameOf(surface(id), tip);

// The groin plans (scripts/lib/groin-weld.mjs): the tail of each external iliac mesh beyond the femoral top is cut off in the stream step, so the ends that lay on it do not exist any more.
const groinPlanList = (process.env.MJ_NO_GROIN ? [] : groinPlans(atlas.parts.filter(q => q.system === 'arterial' || q.system === 'venous').map(q => ({id: q.id, name: q.name})), id => { const g = geom(parts.get(id)); return {positions: g.pos, indices: g.idx}; })).filter(q => q.status === 'ok').filter(q => !resweepEnds[q.iId]?.leg && !resweepEnds[q.fId]?.leg);   // an artery rebuilt as one continuous tube (scripts/lib/leg-artery-tubes.mjs) has no cut tail and needs no weld
const groinByIliac = new Map(groinPlanList.map(q => { const g = geom(parts.get(q.iId)), kept = cutBeyondPlane(g.pos, g.idx, null, q.plane.n, q.plane.d, 3, q.plane.clip); return [q.iId, {...q, kept}]; }));
/** Distance from a point to the mesh that is left of an external iliac vessel after the cut. */
const keptDistance = (plan, p) => { const P = plan.kept.positions, I = plan.kept.indices; let m = Infinity; for (let t = 0; t < I.length; t += 3) { const d = triDist(p, [P[I[t] * 3], P[I[t] * 3 + 1], P[I[t] * 3 + 2]], [P[I[t + 1] * 3], P[I[t + 1] * 3 + 1], P[I[t + 1] * 3 + 2]], [P[I[t + 2] * 3], P[I[t + 2] * 3 + 1], P[I[t + 2] * 3 + 2]]); if (d < m) m = d; } return m; };
/** An end of an external iliac vessel that lay on the cut-off tail: it does not exist in the shipped mesh. */
const onRemovedTail = (id, at) => { const plan = groinByIliac.get(id); return !!plan && keptDistance(plan, at) > .0015; };
const report = [];
const pieces = [];   // {id, tip, action, geometry}
// a rebuilt leg artery (scripts/lib/leg-artery-tubes.mjs) is one continuous tube with rounded ends: no connector piece is built on it
const piece = (id, geometry, tip, action) => { if (!resweepEnds[id]?.leg) pieces.push({id, tip, action, geometry}); };
// Limb vessels get round connectors (12 sides); the rest keep the light 5-sided pieces.
const {anatomicalRegion} = await regionTools(), limbIds = new Set(atlas.parts.filter(p => ['upper-limb', 'lower-limb'].includes(anatomicalRegion(p))).map(p => p.id));
// Round connectors: 12 sides on limb vessels and on the vessels of the abdominal and chest wall (the ones in front of the camera there), 8 elsewhere. The light 5-sided prisms of the first version read as faceted, segmented
// vessels where a wall vessel meets its end piece.
// Intercostal and subcostal vessels end beside ribs and discs: as 12-sided prisms their end pieces sank 2-3 mm into the 9th/12th ribs and the intervertebral disk (stability check), so they keep the light end pieces.
// The iliac arteries are round as well (2026-12-09, user: the connector at the top of the internal iliac artery read as a six-sided stub sitting on the common iliac artery): the end pieces and connectors of the common, external and internal iliac arteries have 12 sides.
const ILIAC_ARTERY = /^(?:Left|Right) (?:common|external|internal) iliac artery$/i;
const WALL_VESSELS = /epigastric|circumflex iliac|musculophrenic|lumbar (?:artery|vein)|thoracoepigastric|^(?:Left|Right) (?:common|external|internal) iliac artery$/i;
// Kept light until the stability check passes with round ones (2026-11-14, split out of this change): the inferior epigastric end piece overlapped the femoral artery connector end (112 coincident faces).
// The medial occipital artery (cerebral, inside the skull) keeps the light end pieces as well: its two meshes (FJ1691 and FJ1691M) have end pieces of the same shape, and as 12-sided prisms they coincide (182 faces, stability check).
const LIGHT_ENDS = /inferior epigastric|medial occipital artery/i, lightIds = new Set(atlas.parts.filter(p => LIGHT_ENDS.test(p.name)).map(p => p.id));
// The vessels of the head and neck and the subclavian and brachiocephalic vessels at the neck root are round too (second exam, 2026-11-17): the 5-sided pieces there read as blue triangles and red spikes beside the large veins.
// The neck root is judged by the position of each end, not by the region label or the centre of the vessel (the thoracic apical vessels, the deep cervical and suprascapular vessels and the first intercostal vessels around the clavicle carry other
// labels, and the internal thoracic artery runs down the chest): an end within |x| 170 mm, y 1.37-1.47 m, |z| 80 mm gets round pieces.
const atNeckRoot = at => Math.abs(at[0]) <= .17 && at[1] >= 1.37 && at[1] <= 1.47 && Math.abs(at[2]) <= .08;
const neckIds = new Set([...atlas.parts.filter(p => anatomicalRegion(p) === 'head-neck').map(p => p.id), ...NECK_ROOT_ARM_RIG]);
const wallIds = new Set(atlas.parts.filter(p => WALL_VESSELS.test(p.name)).map(p => p.id)), round = id => (limbIds.has(id) || wallIds.has(id) || neckIds.has(id)) && !lightIds.has(id);
const roundTip = row => (round(row.id) || (atNeckRoot(row.at) && !lightIds.has(row.id))), sides = row => roundTip(row) ? 12 : 5;
// A bridge between two vessels must not run through a bone (the bridge of the left inferior gluteal artery to the internal iliac artery went 4 mm into the sacrum, check stability 2026-11-22): the points of its path that lie inside a bone,
// or closer to it than the tube is wide, are pushed out along the bone's outward normal; the two ends stay where they are. Bone meshes have outward-facing triangles.
const boneGrid = new Grid(); for (const p of atlas.parts.filter(q => q.system === 'skeletal')) { const g = geom(p); for (let i = 0; i < g.idx.length; i += 3) { const t = [0, 1, 2].map(k => [g.pos[g.idx[i + k] * 3], g.pos[g.idx[i + k] * 3 + 1], g.pos[g.idx[i + k] * 3 + 2]]); boneGrid.add(p.id, t[0], t[1], t[2]); } }
function clearOfBone(path, radius, keepEnd = 2) {
  const margin = radius + .0006;
  return path.map((pt, i) => {
    if (i < 2 || i >= path.length - keepEnd) return pt;   // the ends stay on their vessels
    let q = pt;
    for (let k = 0; k < 4; k++) {
      const hit = boneGrid.nearest(q, .02, new Set()); if (!hit.tag || !hit.tri || hit.d > .02) break;
      const [a, b, c] = hit.tri, n = unit([(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]);
      const signed = (q[0] - hit.q[0]) * n[0] + (q[1] - hit.q[1]) * n[1] + (q[2] - hit.q[2]) * n[2], d = signed >= 0 ? hit.d : -hit.d;   // negative: inside the bone
      if (d >= margin) break;
      q = add(q, n, margin - d + .0003);
    }
    return q;
  });
}
// The far end of a connector or bridge ends inside the vessel it joins, never inside another vessel that happens to lie against it (check VS-10 and VS-11/12, 2026-11-28: a connector from the right testicular artery
// to the aorta ended in the left renal vein, which crosses in front of the aorta; bridges of the superior gluteal artery ended in the veins beside the internal iliac artery). A point inside another vessel is moved
// along the inward direction of the vessel it joins, deeper in 1 mm steps, to the first place that is clear of the other vessels.
const relNames = new Map(atlas.parts.map(q => [q.id, q.name])), farRelation = await relationFor(id => relNames.get(id), atlas.parts.filter(q => q.system === 'arterial' || q.system === 'venous').map(q => q.name));
const vesselParts = atlas.parts.filter(q => (q.system === 'arterial' || q.system === 'venous') && q.bounds && !NOT_VESSELS.test(q.name)), vesselGeo = new Map();   // the hepatovenous segments are liver tissue
const strip = id => String(id).replace(/-END$/, '');
// "inside" is judged by two measures, because the vessel meshes are not all closed surfaces (the ray test is unreliable there): the point lies inside the mesh, or within FAR_MARGIN of its surface (check VS-14, 2026-11-28:
// an end 0.5 mm from the left superficial epigastric vein, in a crowded place at the groin, read as joined to it).
const FAR_MARGIN = .0005, vesselGrid = new Grid();
for (const q of vesselParts) { const g = vesselGeoOf(q); for (let i = 0; i < g.idx.length; i += 3) { const t = [0, 1, 2].map(k => [g.pos[g.idx[i + k] * 3], g.pos[g.idx[i + k] * 3 + 1], g.pos[g.idx[i + k] * 3 + 2]]); const y = (t[0][1] + t[1][1] + t[2][1]) / 3; if (y > .72 && y < 1.32) vesselGrid.add(q.id, t[0], t[1], t[2]); } }
function vesselGeoOf(q) { let g = vesselGeo.get(q.id); if (!g) vesselGeo.set(q.id, g = geom(q)); return g; }
const skipCache = new Map();
/** The vessel that the point lies in or against, among the vessels of other trees (only = 'foreign': every vessel that is not of the own tree; 'no': only those known not to be of it), else null. */
function foreignAt(pt, ownId, joinId, only = 'foreign') {
  const k = ownId + '|' + only; let skip = skipCache.get(k);
  if (!skip) { skip = new Set([ownId, ownId + '-END']); for (const q of vesselParts) { const r = farRelation.rel(ownId, q.id); if (only === 'no' ? r !== 'no' : r === 'yes') skip.add(q.id); } skipCache.set(k, skip); }
  const sk = new Set(skip); sk.add(joinId); sk.add(joinId + '-END');
  const near = vesselGrid.nearest(pt, FAR_MARGIN, sk); if (near.tag && near.d < FAR_MARGIN) return vesselParts.find(q => q.id === near.tag);
  for (const q of vesselParts) {
    if (sk.has(q.id)) continue;
    const [lo, hi] = q.bounds; if (pt.some((v, i) => v < lo[i] - .0005 || v > hi[i] + .0005)) continue;
    if (pointInside(pt, vesselGeoOf(q))) return q;
  }
  return null;
}
const insideForeign = (pt, ownId, joinId) => foreignAt(pt, ownId, joinId, 'foreign');
/** The inward direction of a vessel at a wall point: from the wall point to the centre of the vertices within a radius that is wide enough for the vessel (the first radius whose direction leads into the vessel). */
function inwardAt(id, w) {
  const np = atlas.parts.find(q => q.id === id); if (!np) return null;
  const g = geom(np);
  for (const R of [.003, .006, .012, .02]) {
    const c = [0, 0, 0]; let m = 0;
    for (let j = 0; j < g.pos.length; j += 3) { const u = [g.pos[j], g.pos[j + 1], g.pos[j + 2]]; if (len(sub(u, w)) < R) { for (let k = 0; k < 3; k++) c[k] += u[k]; m++; } }
    if (m < 3) continue;
    const d = unit(sub(c.map(x => x / m), w)); if (pointInside(add(w, d, Math.min(.0015, R / 3)), g)) return d;
  }
  return null;
}
/** A joined vessel lies under another vessel at the nearest wall point (the left renal vein crosses in front of the aorta where the right testicular artery meets it): the nearest other wall point within 30 mm whose inside, 1.5 mm in, is clear. */
function retarget(from, ownId, joinId) {
  const jp = atlas.parts.find(q => q.id === strip(joinId)); if (!jp) return null;
  const g = geom(jp), cand = [];
  for (let j = 0; j < g.pos.length; j += 3) { const w = [g.pos[j], g.pos[j + 1], g.pos[j + 2]], d = len(sub(w, from)); if (d < .03) cand.push({d, w}); }
  cand.sort((a, b) => a.d - b.d);
  for (const c of cand.slice(0, 600)) { const inw = inwardAt(strip(joinId), c.w); if (!inw) continue; const p = add(c.w, inw, .0015); if (!insideForeign(p, strip(ownId), strip(joinId))) return {wall: c.w, inward: inw, point: p}; }
  return null;
}
let farMoved = 0, farFree = 0, farBlocked = 0; const farEnds = [];
// only the abdomen and the pelvis (exam scope, 2026-11-28): the limbs and the chest keep their connectors until their own fix
const farScope = (id, pt) => !limbIds.has(strip(id)) && pt[1] >= .78 && pt[1] <= 1.26;
function clearFar(pt, ownId, joinId, wall, inward) {
  if (!farScope(ownId, pt)) return pt;
  const id = strip(ownId), jn = strip(joinId), f0 = insideForeign(pt, id, jn); if (!f0) return pt;
  const jg = atlas.parts.find(q => q.id === jn), jgeo = jg && (vesselGeo.get(jn) ?? (vesselGeo.set(jn, geom(jg)), vesselGeo.get(jn)));
  if (inward) for (const d of [.001, .002, .003, .004, .006, .008]) { const c = add(wall, inward, d); if (!insideForeign(c, id, jn) && (!jgeo || pointInside(c, jgeo))) { farMoved++; return c; } }
  farFree++; return pt;
}
// The path of the groin weld of an external iliac vessel (the same path the weld tube is built along): memoised. A connector whose target would lie on the cut-off tail or at the flat top of the femoral vessel joins this path instead.
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], weldCache = new Map();
// The femoral vessel as it is drawn (the stream step smooths the limb vessels: its surface differs from the source mesh by a millimetre or two, and the source mesh has a ring every 17 mm), so the weld follows the centre line of the
// delivered mesh, not the straight axis of the source mesh, which leaves the lumen a few millimetres further down (the end of the tube stood out of the vessel there).
const shippedStream = JSON.parse(fs.readFileSync(file('public/models/atlas-stream.json'), 'utf8')), shippedBuf = new Map();
function shippedPositions(id) {
  const p = shippedStream.parts.find(q => q.id === id), url = shippedStream.chunks[p.chunk].url;
  if (!shippedBuf.has(url)) shippedBuf.set(url, fs.readFileSync(file('public' + url)));
  const b = shippedBuf.get(url);
  if (p.pq) { const q = new Uint16Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3); return Float32Array.from(q, (v, i) => p.pq[i % 3] + v * p.pq[3 + i % 3]); }
  return new Float32Array(b.buffer.slice(b.byteOffset + p.positions, b.byteOffset + p.positions + p.vertexCount * 12));
}
// The veins keep the straight axis of the source mesh (their weld and roots passed every check in that form); the arteries follow the centre line (the femoral artery bends and the straight axis left its lumen).
const VEIN_STRAIGHT = /vein/i;
function weldOf(plan) {
  if (!weldCache.has(plan.iId) && VEIN_STRAIGHT.test(plan.iName)) {
    const ip = parts.get(plan.iId), fp = parts.get(plan.fId), rF = plan.rF;
    let Bin = add(plan.F0, plan.af, -1.2 * rF);
    for (let t = 1.2 * rF; t <= .03 && foreignAt(Bin, ip.id, fp.id, 'foreign'); t += .001) Bin = add(plan.F0, plan.af, -t);
    weldCache.set(plan.iId, {Bin, path: bridgePath(plan.rim.c, plan.rim.axis, Bin, plan.af.map(x => -x), {n: 9, back: Math.max(.003, plan.rim.r * .6), over: .001}), cl: centreLine(shippedPositions(plan.fId), plan.F0, plan.af, rF, 30, .0015), straight: true});
  }
  if (!weldCache.has(plan.iId)) {
    const ip = parts.get(plan.iId), fp = parts.get(plan.fId), rF = plan.rF;
    const cl = centreLine(shippedPositions(plan.fId), plan.F0, plan.af, rF, 30, .0015);
    let k1 = cl.findIndex(q => q.s >= 1.2 * rF); if (k1 < 1) k1 = Math.min(3, cl.length - 1);
    let kB = k1; while (kB < cl.length - 1 && cl[kB].s < .035 && foreignAt(cl[kB].c, ip.id, fp.id, 'foreign')) kB++;
    const dirAt = k => unit(sub(cl[Math.min(k + 1, cl.length - 1)].c, cl[Math.max(k - 1, 0)].c)), Bin = cl[kB].c;
    const head = bridgePath(plan.rim.c, plan.rim.axis, cl[k1].c, dirAt(k1), {n: 8, back: Math.max(.003, plan.rim.r * .6), over: 0}).slice(0, -1), path = [...head, ...cl.slice(k1 + 1, kB + 1).map(q => q.c)];
    const headLen = head.slice(1).reduce((a, q, k) => a + len(sub(q, head[k])), 0), total = path.slice(1).reduce((a, q, k) => a + len(sub(q, path[k])), 0);
    weldCache.set(plan.iId, {Bin, path, cl, kB, uHead: headLen / total, dirEnd: dirAt(kB)});
  }
  return weldCache.get(plan.iId);
}
/** The groin plan whose cut-off tail or femoral top a connector target lies at, else null. */
const groinPlanAt = (row) => { if (!row.closest) return null; for (const plan of groinByIliac.values()) if (row.id !== plan.iId && row.id !== plan.fId && (nearRemoved(plan, row.closest, .0015) || len(sub(row.closest, plan.F0)) < .006)) return plan; return null; };
/** The point of a polyline nearest to p. */
const nearestOnPath = (path, p) => { let best = null; for (let k = 1; k < path.length; k++) { const a = path[k - 1], ab = sub(path[k], a), l2 = ab[0] * ab[0] + ab[1] * ab[1] + ab[2] * ab[2] || 1, t = Math.max(0, Math.min(1, dot3(sub(p, a), ab) / l2)), q = add(a, ab, t), d = len(sub(p, q)); if (!best || d < best.d) best = {d, q}; } return best.q; };
const RENAL_VESSELS = /^Right renal vein$/;   // the one connector that is closed to the vena cava after the renal hilum shift moved the vein (the left renal vein runs beside the pancreas: deeper there would touch it)
for (const row of rows) {
  if (onRemovedTail(row.id, row.at)) continue;   // the end was on the tail of an external iliac vessel that the stream step cut off
  // a rebuilt leg artery (scripts/lib/leg-artery-tubes.mjs) is one continuous tube: its ends are rounded in the tube itself, so no connector is planned at them (the motion test still measures them as ends)
  const frame = row.kind === 'joined' || resweepEnds[row.id]?.leg ? null : endFrame(row.id, row.at);
  let action = row.kind === 'joined' ? 'joined' : 'enters';
  if (frame) {
    const gap = row.toSameMm <= GAP_MM && row.closest, inTissue = row.toTissueMm <= 4;
    let built = false;
    if (row.kind === 'dangling' && gap && !sameJunctionTip(row)) {   // scripts/lib/vessel-tip-plan.mjs
      let d = row.toSameMm / 1000, target = row.closest, groinPlan = groinPlanAt(row);
      if (groinPlan) target = nearestOnPath(weldOf(groinPlan).path.slice(1, -1), row.at), d = len(sub(target, row.at));   // the target was on the tail that is cut off, or at the flat femoral top: join the groin weld instead
      let chord = unit(sub(target, row.at)), through = add(target, chord, RENAL_VESSELS.test(row.name) ? .004 : .001);   // the right renal vein is shifted at the hilum while the vena cava stays (scripts/test-renal-hilum-shift.mjs): its connector to the cava ends 4 mm inside it, so the joint stays closed after the shift
      if (row.nearestSame) {
        const fixed = clearFar(through, row.id, row.nearestSame, target, inwardAt(strip(row.nearestSame), target));
        if (farScope(row.id, fixed) && insideForeign(fixed, strip(row.id), strip(row.nearestSame))) { const rt = retarget(row.at, row.id, row.nearestSame); if (rt) { farFree--; farMoved++; target = rt.wall; d = len(sub(target, row.at)); chord = unit(sub(target, row.at)); through = rt.point; } else through = fixed; } else through = fixed;
      }
      // no place of the joined vessel is free of the vessels around it (the left external iliac vein at the groin, between the superior and the superficial epigastric vein, check VS-14, 2026-11-28): no connector, the end stays free
      const blocked = row.nearestSame && farScope(row.id, through) && insideForeign(through, strip(row.id), strip(row.nearestSame));
      if (blocked) farBlocked++;
      else {
      action = 'gap';
      farEnds.push({id: row.id, join: row.nearestSame, at: through});
      const bend = add(row.at, chord, d * .5), mid = add(bend, frame.dir, d * .18);
      // An iliac artery whose open end lies inside the iliac artery it comes from (the internal and external iliac artery tops inside the common iliac artery, 2026-12-09, user: the connector read as a six-sided stub sitting on the wall):
      // the end is already joined there, and a connector from it to the nearest wall would only push out through the wall. No connector.
      const parentGeo = ILIAC_ARTERY.test(row.name) && ILIAC_ARTERY.test(vesselParts.find(q => q.id === strip(row.nearestSame))?.name ?? '') ? vesselGeoOf(vesselParts.find(q => q.id === strip(row.nearestSame))) : null;
      if (parentGeo && pointInside(row.at, parentGeo)) { farEnds.pop(); action = 'enters'; }
      else {
      const gapPath = [add(row.at, frame.dir, -.0015), row.at, mid, through];   // the bend point of a pelvic connector leaves the bone as well
      piece(row.id, tube(PELVIC_VESSELS.test(row.name) ? clearOfBone(gapPath, frame.radius, 1) : gapPath, frame.radius * .95, frame.radius * .75, roundTip(row) ? 12 : 6, sides(row)), row.at, 'gap'); built = true;
      }
      }
    }
    if (built) { /* the connector is the end */ } else if (frame.radius <= FADE_RADIUS) {
      action = 'fade';
      if (shapedTips.has(row)) { /* the vessel's own mesh narrows to a rounded tip (scripts/prepare-model-stream.mjs): no cone beyond the end */ } else {
      const L = Math.min(.008, .003 + 3 * frame.radius);
      piece(row.id, tube([add(row.at, frame.dir, -.001), add(row.at, frame.dir, L / 2), add(row.at, frame.dir, L)], frame.radius * .95, frame.radius * .1, roundTip(row) ? 4 : 2, sides(row)), row.at, 'fade'); }
    } else if (!inTissue && row.kind === 'dangling') action = 'enters';
  }
  report.push({id: row.id, name: row.name, system: row.system, action, at: row.at, radiusMm: frame ? +(frame.radius * 1000).toFixed(1) : null, toSameMm: row.toSameMm, toTissueMm: row.toTissueMm, nearest: row.nearestSame});
}

// Bridges (upper and lower limb): every end whose next segment lies further away than half the vessel's diameter gets a spline connector that tapers from its own
// diameter to the next segment's, replacing the simple connector of the same end. The measurement is the one scripts/audit-vessel-continuity.mjs uses (scripts/lib/vessel-segments.mjs).
const source = loadFullAtlas({streams: STREAMS.filter(s => !s.startsWith('vessel-ends'))});   // the vessels the viewer shows, without the pieces this step makes
const {rows: gapRows} = await analyse({regions: ['upper', 'lower'], mode: 'before', V: await loadVessels({mode: 'before', source})});
/** Signed distance (m) of a point to the nearest bone triangle, negative inside the bone; null when no bone lies within 2 cm. */
function boneSigned(q) {
  const hit = boneGrid.nearest(q, .02, new Set()); if (!hit.tag || !hit.tri || hit.d > .02) return null;
  const [a, b, c] = hit.tri, n = unit([(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]);
  return ((q[0] - hit.q[0]) * n[0] + (q[1] - hit.q[1]) * n[1] + (q[2] - hit.q[2]) * n[2] >= 0 ? 1 : -1) * hit.d;
}
/** Where a bridge to a pelvic trunk ends inside the bone (the left internal iliac artery lies 3.6 mm in the sacrum, so a bridge to it did too): the nearest wall point of that trunk that is clear of the bone, moved inside the trunk. */
function targetOutOfBone(r, t, to) {
  const s0 = boneSigned(to); if (s0 == null || s0 > -.001) return null;
  const np = atlas.parts.find(q => q.id === r.neighbourId); if (!np) return null;
  const g = geom(np), v = i => [g.pos[i * 3], g.pos[i * 3 + 1], g.pos[i * 3 + 2]], n = g.pos.length / 3, depth = Math.min(.0006 + t.radius * .5, .002);
  let best = null;
  for (let i = 0; i < n; i++) {
    const w = v(i), d = len(sub(w, r.capAt)); if (best && d >= best.d) continue;
    const sw = boneSigned(w); if (sw == null || sw < 0) continue;
    const c = [0, 0, 0]; let m = 0; for (let j = 0; j < n; j += 3) { const u = v(j); if (len(sub(u, w)) < t.radius * 2) { for (let k = 0; k < 3; k++) c[k] += u[k]; m++; } }
    if (m < 3) continue;
    const inward = unit(sub(c.map(x => x / m), w)), p2 = add(w, inward, depth), s2 = boneSigned(p2); if (s2 != null && s2 < -.001) continue;
    best = {d, to: p2};
  }
  return best?.to ?? null;
}
const planned = gapRows.filter(bridgeable).filter(r => !onRemovedTail(r.id, r.capAt)).filter(r => onNewTube(r.id, r.capAt)), mutual = new Set();   // a vessel swept again keeps only the bridges at the ends of its new tube (the segment ends of the source mesh along the way are gone with the old surface: a bridge for one of them is the stacked collars beside the left inferior gluteal vein)

let bridged = 0;
for (const r of planned) {
  if (r.kind === 'end-to-end') { // two ends facing each other would get two tubes: keep one
    const twin = planned.find(o => o !== r && o.id === r.neighbourId && o.neighbourId === r.id && len(sub(o.capAt, r.target.point)) < .002 && len(sub(r.capAt, o.target.point)) < .002);
    if (twin && (mutual.has(twin) || r.id > twin.id)) continue; mutual.add(r);
  }
  const t = r.target; let to = r.kind === 'end-to-end' ? add(t.point, t.dir, -.001) : add(t.point, t.inward, Math.min(.0006 + t.radius * .5, .002));
  const legTarget = !!resweepEnds[r.neighbourId]?.leg;   // a rebuilt leg artery is a clean round tube: the bridge goes on past the end of the wall point only as far as the audit needs to count it as a connector (2.7 mm from the vessel's tip), not the usual 1 mm, so its end ring stays inside the wall instead of at the far wall
  let moved = false;
  if (PELVIC_VESSELS.test(r.name)) { const out = targetOutOfBone(r, t, to); if (out) { to = out; moved = true; } }   // the trunk end lies in the bone: join the wall of the trunk where it is clear of it
  to = clearFar(to, r.id, r.neighbourId, t.point, t.inward ?? inwardAt(strip(r.neighbourId), t.point));
  farEnds.push({id: r.id, join: r.neighbourId, at: to});
  const travel = r.kind === 'end-to-end' && !moved ? t.dir.map(v => -v) : unit(sub(to, r.capAt));
  const r1 = r.kind === 'end-to-end' && !moved ? Math.min(t.radius, r.radius * 2.2) : r.radius * .85;
  const path = PELVIC_VESSELS.test(r.name) ? clearOfBone(bridgePath(r.capAt, r.dir, to, travel), r.radius) : bridgePath(r.capAt, r.dir, to, travel, legTarget ? {over: Math.max(.0003, Math.min(.0027 - len(sub(to, r.tipAt)), .001))} : undefined);   // pelvic vessels only: the bridges of the limbs keep their paths
  const near = pieces.filter(q => q.id === r.id && q.action === 'gap' && len(sub(q.tip, r.tipAt)) < .004);
  for (const q of near) pieces.splice(pieces.indexOf(q), 1);
  const far = pieces.filter(q => q.id === r.id && q.action === 'fade' && len(sub(q.tip, r.tipAt)) < .004);
  for (const q of far) pieces.splice(pieces.indexOf(q), 1);
  const samples = Math.max(16, Math.ceil((r.gapMm / 1.2) / (path.length - 1)) * (path.length - 1));
  piece(r.id, tube(path, r.radius * .95, r1 * .97, samples, 12), r.tipAt, 'bridge'); bridged++;
  const hit = report.find(x => x.id === r.id && len(sub(x.at, r.tipAt)) < .004); if (hit) hit.action = 'bridge';
}
console.log(`Vessel ends: ${bridged} limb bridges planned from ${gapRows.length} adjacent-segment ends; ${farMoved} connector ends moved off a vessel they do not join, ${farBlocked} connectors left out where no free place was found.`);
// Groin weld (2026-11-29, user decision; scripts/lib/groin-weld.mjs): the tail of each external iliac vessel beyond the top of the femoral vessel is cut off in the stream step. A short tube joins the cut rim of the iliac mesh
// to the top ring of the femoral mesh along their own axes, its width changing gradually from the width of the iliac vessel to the width of the femoral vessel (no step, no bulge, no neck), so the two meshes meet with no gap
// and the flat femoral top ends inside the tube. A branch that was joined to the tail (the superficial epigastric artery) gets a root tube of its own from the femoral axis, tapering from the femoral width to its own.
// Every point of both tubes must be clear of the vessels of other trees (0.5 mm, the connector-end test); where it is not, no tube is built and the pair is reported.
const groinReport = [];
{
  const meshDistance = (g, p) => { let m = Infinity; const P = g.pos, I = g.idx; for (let t = 0; t < I.length; t += 3) { const d = triDist(p, [P[I[t] * 3], P[I[t] * 3 + 1], P[I[t] * 3 + 2]], [P[I[t + 1] * 3], P[I[t + 1] * 3 + 1], P[I[t + 1] * 3 + 2]], [P[I[t + 2] * 3], P[I[t + 2] * 3 + 1], P[I[t + 2] * 3 + 2]]); if (d < m) m = d; } return m; };
  for (const plan of groinByIliac.values()) {
    const ip = parts.get(plan.iId), fp = parts.get(plan.fId), fg = geom(fp), rF = plan.rF, rimR = plan.rim.r;
    const {Bin, path, uHead, straight} = weldOf(plan);   // the end of the weld is a point on the femoral axis, below the top ring, that is clear of the vessels of other trees (the connector-end test)
    const info = {pair: plan.iName + ' > ' + plan.fName, from: plan.rim.c.map(v => +(v * 1e3).toFixed(1)), to: Bin.map(v => +(v * 1e3).toFixed(1)), rimRadiusMm: +(rimR * 1e3).toFixed(1), femoralRadiusMm: +(rF * 1e3).toFixed(1), removedTriangles: plan.removedTriangles, branches: []};
    // the vessel meshes overlap at the groin, so a tube that crosses another vessel on its way is only reported; the end must be clear
    const bad = foreignAt(Bin, ip.id, fp.id, 'foreign');
    if (bad) { groinReport.push({...info, status: 'not built: the end of the weld lies in ' + bad.name + ' (' + bad.id + ')'}); continue; }
    info.crosses = [...new Set(path.map(q => foreignAt(q, ip.id, fp.id, 'foreign')).filter(Boolean).map(q => q.name))];
    const weldLen = path.slice(1).reduce((a, q, k) => a + len(sub(q, path[k])), 0);
    piece(fp.id, tube(path, straight ? rimR * 1.04 : u => u <= uHead ? rimR * 1.04 + (rF * 1.04 - rimR * 1.04) * (u / uHead) : rF * 1.04 + (rF * .92 - rF * 1.04) * ((u - uHead) / (1 - uHead)), straight ? rF * 1.04 : 0, Math.max(16, Math.ceil(weldLen * 1e3 / 1.2)), 12), plan.rim.c, 'bridge'); farEnds.push({id: ip.id, join: fp.id, at: Bin});   // the piece belongs to the femoral vessel: the end part of the iliac vessel already holds its upstream connectors, 90 mm away (stability check: detached piece)
    info.lengthMm = +(weldLen * 1e3).toFixed(1); info.status = 'built';
    // branches that were joined to the tail and now stand free
    for (const row of rows) {
      if (row.id === ip.id || row.id === fp.id || row.kind !== 'joined') continue;
      if (row.nearestSame !== ip.id || !nearRemoved(plan, row.at, .004)) continue;
      const frame = endFrame(row.id, row.at), touch = Math.min(.0015, (frame?.radius ?? .0015) * .9);   // the continuity audit lists a gap larger than half the diameter
      if (keptDistance(plan, row.at) <= touch || meshDistance(fg, row.at) <= touch) continue;   // still touching what is left of the iliac vessel or the femoral vessel: nothing to join
      // the root ends on the centre line of the joined vessel (a cap stays inside the lumen): the femoral centre line below the top ring or the weld tube above it, whichever is nearer (a branch of the iliac vessel, such as the inferior epigastric artery, joins the weld and not the femoral vessel 15 mm further on)
      const {cl, path: wpath, uHead: wHead, straight: wStraight} = weldOf(plan), wLen = wpath.slice(1).map((q, k) => len(sub(q, wpath[k]))), wTot = wLen.reduce((a, b) => a + b, 0) || 1, cand = [];
      const wRadius = u => wStraight ? rimR * 1.04 : u <= wHead ? rimR * 1.04 + (rF * 1.04 - rimR * 1.04) * (u / wHead) : rF * 1.04 + (rF * .92 - rF * 1.04) * ((u - wHead) / (1 - wHead));
      { let acc = 0; for (let k = 1; k < wpath.length; k++) { const n = Math.max(1, Math.ceil(wLen[k - 1] / .001)); for (let j = 0; j < n; j++) { const f = j / n, u = Math.min(1, (acc + wLen[k - 1] * f) / wTot); cand.push({c: add(wpath[k - 1], sub(wpath[k], wpath[k - 1]), f), r: wRadius(u) / 1.04}); } acc += wLen[k - 1]; } }
      cl.forEach((q, k) => { if (q.s >= 1.5 * rF || k >= 1) cand.push({c: q.c, r: rF}); });
      const order = cand.map(q => ({...q, d: len(sub(q.c, row.at))})).sort((a, b) => a.d - b.d);
      let target = null, toward = null, rEnd = rF; for (const q of order.slice(0, 16)) { if (q.d >= .0032 && !foreignAt(q.c, row.id, fp.id, 'foreign')) { target = q.c; toward = unit(sub(q.c, row.at)); rEnd = q.r; break; } }   // a root shorter than 2.5 mm is not counted as a connector by the continuity audit: it runs at least 3.2 mm
      const rs = frame?.radius ?? .0015, name = parts.get(row.id).name;
      if (!target) { info.branches.push({id: row.id, name, status: 'not built: no point of the femoral centre line is clear of other vessels'}); continue; }
      // the root starts inside the branch's own mesh, a little behind its tip, and no wider than the mesh is there: a tube that starts at the tip with the measured end radius stood out of the tapered tip as a blunt stub (2026-12-08)
      const dir0 = frame?.dir ?? toward, back = Math.min(.004, Math.max(.0015, rs * .9)), bg = geom(parts.get(row.id)), side = [];
      for (let i = 0; i < bg.pos.length; i += 3) { const d = sub([bg.pos[i], bg.pos[i + 1], bg.pos[i + 2]], row.at), a = d[0] * dir0[0] + d[1] * dir0[1] + d[2] * dir0[2]; if (a < -back + .0012 && a > -back - .0012) side.push(len([d[0] - a * dir0[0], d[1] - a * dir0[1], d[2] - a * dir0[2]])); }
      side.sort((a, b) => a - b); const bodyR = side.length >= 4 ? side[Math.floor(side.length / 2)] : null, r0 = bodyR ? Math.min(rs, bodyR * .9) : Math.min(rs, .0015);
      const bpath = bridgePath(row.at, dir0, target, toward, {n: 8, back, over: .0005});
      const rlen = bpath.slice(1).reduce((a, q, k) => a + len(sub(q, bpath[k])), 0);
      piece(row.id, tube(bpath, r0, Math.min(Math.max(r0, rEnd * .7), rEnd * .8), Math.max(16, Math.ceil(rlen * 1e3 / 1.2)), 12), row.at, 'bridge'); farEnds.push({id: row.id, join: fp.id, at: target});
      info.branches.push({id: row.id, name, status: 'built', lengthMm: +(rlen * 1e3).toFixed(1), radiusMm: +(r0 * 1e3).toFixed(1), atMm: row.at.map(v => +(v * 1e3).toFixed(1)), toMm: target.map(v => +(v * 1e3).toFixed(1)), frameDir: frame?.dir?.map(v => +v.toFixed(2)) ?? null});
    }
    groinReport.push(info);
  }
  console.log('Groin weld: ' + groinReport.map(r => `${r.pair}: ${r.status}${r.status === 'built' ? ` (${r.lengthMm} mm, r ${r.rimRadiusMm}>${r.femoralRadiusMm} mm; ${r.branches.map(b => b.name + ' ' + b.status).join(', ') || 'no branches to join'})` : ''}`).join('; '));
  fs.mkdirSync(file('work/'), {recursive: true}); fs.writeFileSync(file('work/groin-weld.json'), JSON.stringify(groinReport));
}
// Pelvic vein chains (2026-12-05, user: the internal iliac vein and its tributaries read as blocks, broken, flat cuts, kinked): the internal iliac vein is drawn as three (left) or six (right) pieces of one name. Where the end of one piece
// meets the end of another (facing each other, centres within 6.5 mm), a short tube of their own widths, tangent to both, joins them, so there is no flat cut and no kink at the joint. Ends that only rest against the side of a piece (a tributary) are not touched.
const CHAIN_VEINS = /^(?:Left|Right) internal iliac vein$/, chainReport = [];
{
  const ends = rows.filter(r => CHAIN_VEINS.test(parts.get(r.id)?.name ?? '')).map(r => ({r, f: endFrame(r.id, r.at)})).filter(e => e.f);
  const used = new Set();
  for (let i = 0; i < ends.length; i++) for (let j = i + 1; j < ends.length; j++) {
    const A = ends[i], B = ends[j]; if (A.r.id === B.r.id || parts.get(A.r.id).name !== parts.get(B.r.id).name) continue;
    const ka = A.r.id + '@' + i, kb = B.r.id + '@' + j; if (used.has(ka) || used.has(kb)) continue;
    const gap = len(sub(A.f.center, B.f.center)); if (process.env.MJ_DEBUG_CHAIN && gap < .02) console.log('chain candidate', A.r.id, B.r.id, 'gap mm', (gap * 1e3).toFixed(1), 'dot', dot3(A.f.dir, B.f.dir).toFixed(2), A.r.kind, B.r.kind);
    if (gap > .0065 || dot3(A.f.dir, B.f.dir) > -.5) continue;   // facing ends only
    const rA = A.f.radius, rB = B.f.radius, path = bridgePath(A.f.center, A.f.dir, B.f.center, B.f.dir.map(x => -x), {n: 7, back: Math.max(.0015, rA * .5), over: .0005});
    // a bridge shorter than the widths adds nothing the two cut faces do not already cover: the tube is built for any gap, its length is at least 2 mm so that the audit counts it as a connector
    const l = path.slice(1).reduce((a, q, k) => a + len(sub(q, path[k])), 0);
    piece(A.r.id, tube(path, rA * 1.02, rB * 1.02, Math.max(14, Math.ceil(l * 1e3 / 1.0)), 12), A.r.at, 'bridge'); farEnds.push({id: A.r.id, join: B.r.id, at: B.f.center});
    used.add(ka); used.add(kb);
    chainReport.push({name: parts.get(A.r.id).name, a: A.r.id, b: B.r.id, gapMm: +(gap * 1e3).toFixed(1), radiiMm: [+(rA * 1e3).toFixed(2), +(rB * 1e3).toFixed(2)], lengthMm: +(l * 1e3).toFixed(1)});
  }
  console.log('Pelvic vein chain welds: ' + (chainReport.length ? chainReport.map(r => `${r.name} ${r.a}-${r.b} (${r.gapMm} mm apart, r ${r.radiiMm.join('>')} mm, tube ${r.lengthMm} mm)`).join('; ') : 'none'));
  fs.mkdirSync(file('work/'), {recursive: true}); fs.writeFileSync(file('work/vein-chain-welds.json'), JSON.stringify(chainReport));
}
// The far ends of the connectors and bridges are checked once more against every vessel that is known not to belong to the tree of their own vessel (scripts/test-connector-ends.mjs reads the result).
{
  const wrong = farEnds.filter(e => e.join && farScope(e.id, e.at)).map(e => {
    const q = foreignAt(e.at, strip(e.id), strip(e.join), 'no');
    return q ? {id: strip(e.id), name: relNames.get(strip(e.id)), inside: q.id, insideName: q.name, at: e.at.map(v => +(v * 1e3).toFixed(1))} : null;
  }).filter(Boolean);
  fs.mkdirSync(file('work/'), {recursive: true}); fs.writeFileSync(file('work/connector-ends.json'), JSON.stringify({checked: farEnds.length, wrong}));
  console.log(`Vessel ends: ${farEnds.length} connector and bridge ends checked, ${wrong.length} inside a vessel of another tree.`);
}
// A vessel whose mesh lost a stretch in the segmentation and kept a small fragment of it, floating a few millimetres away from the rest (check VS-06: the posterior division of the left renal artery, a 22-triangle piece 11 mm
// from the rest of the artery): a thin link tube from the fragment to the nearest point of the main piece makes it one vessel again. Only the vessels listed here; two separate vessels in one mesh (the lumbar veins) are not linked.
// the link tubes of loose pieces are now part of the vessel's own mesh (scripts/lib/fragment-links.mjs, applied in prepare-model-stream.mjs), so none is built here
const LINK_FRAGMENTS = /^$^/;
let linked = 0;
for (const p of atlas.parts.filter(q => LINK_FRAGMENTS.test(q.name))) {
  const pcs = surfacePieces(geom(p), 8).sort((a, b) => b.idx.length - a.idx.length), main = pcs[0], centre = pc => { const c = [0, 0, 0]; for (let i = 0; i < pc.pos.length; i += 3) for (let k = 0; k < 3; k++) c[k] += pc.pos[i + k] / (pc.pos.length / 3); return c; };
  for (const frag of pcs.slice(1)) {
    let best = {d: Infinity};
    for (let i = 0; i < frag.pos.length; i += 3) for (let j = 0; j < main.pos.length; j += 3) {
      const d = Math.hypot(frag.pos[i] - main.pos[j], frag.pos[i + 1] - main.pos[j + 1], frag.pos[i + 2] - main.pos[j + 2]);
      if (d < best.d) best = {d, a: [frag.pos[i], frag.pos[i + 1], frag.pos[i + 2]], b: [main.pos[j], main.pos[j + 1], main.pos[j + 2]]};
    }
    if (!(best.d < .03)) continue;
    const cf = centre(frag), cm = centre(main), fb = endFrame(p.id, best.b), r = Math.min(.0008, (fb?.radius ?? .0015) * .6);
    const inA = add(best.a, unit(sub(cf, best.a)), Math.min(.001, len(sub(cf, best.a)))), inB = add(best.b, unit(sub(cm, best.b)), .0008), chord = unit(sub(inB, inA));
    piece(p.id, tube([inA, best.a, add(best.a, chord, best.d / 3), add(best.a, chord, 2 * best.d / 3), best.b, inB], r, r, 16, 12), best.a, 'link'); linked++;
  }
}
console.log(`Vessel ends: ${linked} link tube(s) between a vessel and a fragment of its own mesh.`);
// The stability check (scripts/lib/stability-static.mjs) judges a wall inside a bone by the nearest bone face and its normal; the junction bridges are planned with the same measure.
const stabilityBones = new TriGrid(.008);
for (const p of source.atlas.parts) if (p.system === 'skeletal' && p.kind !== 'landmark' && p.kind !== 'region') { const g = source.geometry(p); stabilityBones.add(p.id, g.positions, g.indices); }
/** Signed distance (m) from a point to the nearest bone face: negative inside the bone; 0.03 when no bone lies within 3 cm. */
const boneDepth = q => { const h = stabilityBones.nearest(q[0], q[1], q[2], .03); if (!h) return .03; return (q[0] - h.qx) * h.nx + (q[1] - h.qy) * h.ny + (q[2] - h.qz) * h.nz >= 0 ? h.d : -h.d; };
/** Path points that lie inside a bone, or closer to it than the tube is wide, are pushed out along the face normal; the two ends of the path stay. */
const pushOutOfBone = (path, radius, keepEnd = 3) => path.map((pt, i) => {
  if (i < 2 || i >= path.length - keepEnd) return pt;
  let q = pt;
  for (let k = 0; k < 6; k++) { const h = stabilityBones.nearest(q[0], q[1], q[2], .03); if (!h) break; const n = [h.nx, h.ny, h.nz], sd = (q[0] - h.qx) * n[0] + (q[1] - h.qy) * n[1] + (q[2] - h.qz) * n[2], d = sd >= 0 ? h.d : -h.d; if (d >= radius + .0008) break; q = add(q, n, radius + .0008 - d + .0003); }
  return q;
});
// Big vessels a bridge must not run through (a long bridge in the liver went straight through a branch of the portal vein): signed distance to their walls, negative inside; the vessels the bridge belongs to are skipped.
const BIG_VESSELS = /portal vein|hepatic vein|vena cava|aorta|superior mesenteric (?:artery|vein)|splenic vein|common iliac|renal vein/i, obstacleGrid = new TriGrid(.008);
for (const p of source.atlas.parts) if ((p.system === 'arterial' || p.system === 'venous') && BIG_VESSELS.test(p.name) && !/hepatovenous/i.test(p.name)) { const g = source.geometry(p); obstacleGrid.add(p.id, g.positions, g.indices); }
const obstacleDepth = (q, skip) => { const h = obstacleGrid.nearest(q[0], q[1], q[2], .02, id => skip?.has(id)); if (!h) return .02; return (q[0] - h.qx) * h.nx + (q[1] - h.qy) * h.ny + (q[2] - h.qz) * h.nz >= 0 ? h.d : -h.d; };
// Junction bridges (腹部斷口; scripts/vessel-tubes/junction-bridges.mjs): the open joints of the blood-flow table and the loose pieces of a vessel get a round connector from the vessel's own open end to the wall it joins.
// The table measures the meshes as the viewer shows them (renal hilum and vena cava shifts applied), so the bridges are planned there and mapped back: the viewer applies the same shift to the `-END` piece of those vessels.
{
  const [{shiftHilumPart}, {shiftIvcPart}, {shiftSubclavianPart}] = await Promise.all(['renal-hilum-shift', 'ivc-shift', 'subclavian-shift'].map(m => quizModule('app/biomechanics-v2/' + m + '.ts')));
  const shifters = [shiftSubclavianPart, shiftHilumPart, shiftIvcPart], shifted = (id, pos) => { const p = Float32Array.from(pos); for (const s of shifters) s(id, p); return p; };
  const spec = JSON.parse(fs.readFileSync(file('scripts/vessel-tubes/junction-pairs.json'), 'utf8')), flow = JSON.parse(fs.readFileSync(file('scripts/blood-flow/data/' + spec.region + '.json'), 'utf8')), V = new Map(flow.vessels.map(v => [v.name, v]));
  const byName = new Map(); for (const p of source.atlas.parts) if (p.kind !== 'region' && p.kind !== 'landmark') (byName.get(p.name) ?? byName.set(p.name, []).get(p.name)).push(p);
  const meshesOf = name => (byName.get(name) ?? []).map(p => { const g = COINCIDENT_IDS.has(p.id) ? source.rawGeometry(p) : source.geometry(p); return {id: p.id, pos: shifted(p.id, g.positions), idx: g.indices}; });
  const plan = planJunctions({pairs: spec.pairs, selfs: spec.selfs, meshesOf, V, overrides: spec.overrides, chains: spec.chains, depthAt: boneDepth, obstacleDepth, clear: (path, r) => { if (path.every((p, i) => i < 2 || i >= path.length - 3 || boneDepth(p) >= r + .0006)) return path; const smooth = P => P.map((p, i) => i < 2 || i >= P.length - 2 ? p : [0, 1, 2].map(a => (P[i - 1][a] + 2 * p[a] + P[i + 1][a]) / 4)); let P = path; for (let k = 0; k < 3; k++) P = pushOutOfBone(smooth(P), r); return pushOutOfBone(P, r); }});
  // back to the source space: the viewer shifts the piece by the same field as its vessel, so the piece is moved until it lands where it was planned
  const unshift = (id, positions) => { const want = Float32Array.from(positions), cur = Float32Array.from(positions); for (let k = 0; k < 6; k++) { const s = shifted(id + '-END', cur); let worst = 0; for (let i = 0; i < cur.length; i++) { const d = want[i] - s[i]; cur[i] += d; worst = Math.max(worst, Math.abs(d)); } if (worst < 1e-6) break; } return cur; };
  if (process.env.MJ_JUNCTION_LIST) for (const j of plan.pieces) console.log('JUNCTION', j.label, '|', j.id, j.kind, 'gap', j.gapMm, 'mm r', j.radiusMm, 'to', j.to.map(v => +(v * 1e3).toFixed(0)).join(','));
  // The pieces of one vessel are one `-END` mesh; the stability check calls a small piece of a mesh that lies 8 mm or more from the rest a fragment. A bridge that would be that for its own vessel (a vessel that already has an end piece
  // at its other end) goes to the vessel it joins instead, when that one has no end piece far from it; it moves with that vessel (the two meet at the wall).
  const nearPiece = (id, positions) => pieces.filter(q => q.id === id).every(q => { const P = q.geometry.positions; let m = Infinity; for (let i = 0; i < positions.length; i += 3) for (let k = 0; k < P.length; k += 3) { const d = Math.hypot(positions[i] - P[k], positions[i + 1] - P[k + 1], positions[i + 2] - P[k + 2]); if (d < m) m = d; } return m < .008; });
  const moved = [], skipped = [];
  for (const j of plan.pieces) {
    const g = j.geometry, positions = unshift(j.id, g.positions);
    let owner = j.id;
    if (!nearPiece(owner, positions) && j.trunkId && j.trunkId !== owner && source.atlas.parts.some(q => q.id === j.trunkId)) { const alt = unshift(j.trunkId, g.positions); if (nearPiece(j.trunkId, alt)) { owner = j.trunkId; moved.push(j.label + ' -> ' + owner); } }
    const placed = owner === j.id ? positions : unshift(owner, g.positions);
    // the stability check (a wall deeper than 2 mm inside a bone, three vertices or more, per bone) must not get a new finding: a bridge whose start lies in a bone (the vessel's own end is inside the vertebra or the disk) is not built and stays listed
    const deep = new Map(); for (let i = 0; i < placed.length; i += 3) { const h = stabilityBones.nearest(placed[i], placed[i + 1], placed[i + 2], .008); if (!h || h.d <= .002) continue; if ((placed[i] - h.qx) * h.nx + (placed[i + 1] - h.qy) * h.ny + (placed[i + 2] - h.qz) * h.nz >= 0) continue; deep.set(h.owner, (deep.get(h.owner) ?? 0) + 1); }
    if ([...deep.values()].some(n => n >= 3)) {
      skipped.push(j.label + ' (' + owner + ')');
      continue;
    }
    piece(owner, {positions: placed, indices: g.indices}, j.tip, 'junction');
  }
  if (skipped.length) console.log('Vessel ends: junction bridges NOT built (the bridge would lie inside a bone): ' + skipped.join('; '));
  if (moved.length) console.log('Vessel ends: junction bridges given to the vessel they join (the own vessel has an end piece far away): ' + moved.join('; '));
  fs.writeFileSync(file('work/junction-plan.json'), JSON.stringify(plan.pieces.map(j => ({label: j.label, id: j.id, kind: j.kind, buried: j.buried, radiusMm: j.radiusMm, gapMm: j.gapMm, path: j.path.map(p => p.map(v => +(v * 1e3).toFixed(2))), start: j.path[0], mid: j.path[j.path.length >> 1], to: j.to, dbg: j.dbg, lengthRatio: +(j.path.slice(1).reduce((a, p, k) => a + len(sub(p, j.path[k])), 0) / (len(sub(j.to, j.path[0])) || 1)).toFixed(2), turnDeg: Math.round(j.path.slice(2).reduce((a, p, k) => { const u = unit(sub(j.path[k + 1], j.path[k])), w = unit(sub(p, j.path[k + 1])); return a + Math.acos(Math.max(-1, Math.min(1, u[0] * w[0] + u[1] * w[1] + u[2] * w[2]))) * 180 / Math.PI; }, 0))}))));   // for the close-up screenshots (work/ is not committed)
  console.log(`Vessel ends: junction bridge end caps: ${plan.pieces.filter(q => q.buried).length} buried whole in the vessel they join (the deepest entry and widest end that fit), ${plan.pieces.filter(q => !q.buried).length} on a vessel whose walls do not close (parity test fails): end narrowed to 0.35 and entry kept to about 1.2 mm${plan.pieces.filter(q => !q.buried).length ? ' [' + plan.pieces.filter(q => !q.buried).map(q => q.label + ' ' + q.id).join('; ') + ']' : ''}.`);
  console.log(`Vessel ends: ${plan.pieces.length} junction bridge(s) (${plan.pieces.filter(q => q.kind === 'side').length} from the side of a vessel); ${plan.notes.length} not built${plan.notes.length ? ': ' + plan.notes.join('; ') : ''}.`);
}
const byPart = new Map(); for (const q of pieces) { if (!byPart.has(q.id)) byPart.set(q.id, []); byPart.get(q.id).push(q.geometry); }

fs.mkdirSync(out, {recursive: true}); fs.mkdirSync(new URL('public/models/vessel-ends/', root), {recursive: true}); fs.mkdirSync(new URL('work/', root), {recursive: true});
const stream = createStream(out, 'vessel-ends');
// Each end piece moves exactly like the vessel it finishes: it copies that vessel's arm (tissue) and body-rig bindings.
const paokaoJson = JSON.parse(fs.readFileSync(file('app/biomechanics-v2/paokao-bindings.json'), 'utf8')), tissueJson = {...JSON.parse(fs.readFileSync(file('app/biomechanics-v2/tissue-bindings.json'), 'utf8')), ...paokaoJson.tissue}, bodyJson = {...JSON.parse(fs.readFileSync(file('app/biomechanics-v2/body-bindings.json'), 'utf8')), ...paokaoJson.body}, endBindings = {tissue: {}, body: {}};
for (const [id, list] of byPart) {
  const positions = [], indices = [];
  for (const g of list) { const base = positions.length / 3; positions.push(...g.positions); for (const i of g.indices) indices.push(i + base); }
  const parent = parts.get(id) ?? source.atlas.parts.find(q => q.id === id);
  if (tissueJson[id]) endBindings.tissue[`${id}-END`] = {...tissueJson[id]};
  if (bodyJson[id]) endBindings.body[`${id}-END`] = {...bodyJson[id]};
  stream.add({id: `${id}-END`, conceptId: parent.conceptId, name: parent.name, system: parent.system, schematic: true}, Float32Array.from(positions), Uint32Array.from(indices));
}
const info = stream.finish({source: 'Generated for this atlas from the vessel meshes (connector and taper pieces)', license: 'Derived from BodyParts3D (CC BY-SA 2.1 Japan)', attribution: 'Connector and taper pieces added at audited vessel ends by scripts/prepare-vessel-ends.mjs.'}, new URL(manifest, 'file:'));

const count = k => report.filter(r => r.action === k).length, fading = {};
for (const r of report) if (r.action === 'fade') fading[r.id] = (fading[r.id] ?? 0) + 1;
fs.writeFileSync(file('app/mj-vessel-ends.json'), JSON.stringify(fading));
fs.writeFileSync(file('app/biomechanics-v2/vessel-end-bindings.json'), JSON.stringify(endBindings));
const grouped = new Map();
for (const r of report.filter(r => r.action === 'gap' || r.action === 'enters')) {
  const key = r.id + r.action, g = grouped.get(key) ?? {name: r.name, id: r.id, action: r.action, n: 0, radius: 0, same: Infinity, tissue: Infinity};
  g.n++; g.radius = Math.max(g.radius, r.radiusMm ?? 0); g.same = Math.min(g.same, r.toSameMm); g.tissue = Math.min(g.tissue, r.toTissueMm); grouped.set(key, g);
}
const md = [`# 血管末端審核`, '', `共檢查 ${report.length} 個血管末端（動脈與靜脈；每個血管網格的各分支尖端）。`, '', '| 處理 | 數量 | 說明 |', '| --- | ---: | --- |',
  `| 原本已相連 | ${count('joined')} | 末端接到同類型的上游或分支血管，不處理 |`,
  `| 補接（connector） | ${count('gap')} | 12 mm 內有同類型血管，加一條細而彎的連接管，接回母血管 |`,
  `| 樣條橋接（bridge） | ${count('bridge')} | 上肢與下肢：下一段血管距離大於本段管徑一半者，加一條口徑漸變的樣條連接管（半徑由本段漸變到下一段），取代簡單連接管 |`,
  `| 漸細（fade） | ${count('fade')} | 半徑 1.8 mm 以下的小血管，真實解剖上止於肌肉、器官或筋膜；末端收成尖端，資料卡註明「末端逐漸變細，進入周圍組織」 |`,
  `| 進入器官／其他（enters） | ${count('enters')} | 較大的血管進入器官或骨（如主動脈根部、肝靜脈進入肝），不改形狀，列在下方供人工複查 |`, '',
  '## 補接與未處理清單', '', '| 血管 | 處理（末端數） | 最大半徑 (mm) | 最近同類血管 (mm) | 最近組織 (mm) |', '| --- | --- | ---: | ---: | ---: |',
  ...[...grouped].map(([key, g]) => `| ${g.name} (${g.id}) | ${g.action} × ${g.n} | ${g.radius} | ${g.same} | ${g.tissue} |`), '',
  '重新產生：`node scripts/prepare-vessel-ends.mjs`（輸入變動時自動重跑）。', ''].join('\n');
fs.writeFileSync(file('docs/vessel-ends.md'), md);
fs.writeFileSync(stamp, hash);
console.log(`Vessel ends: ${report.length} audited — joined ${count('joined')}, gap ${count('gap')}, fade ${count('fade')}, enters ${count('enters')}; ${info.parts} pieces in ${info.chunks} packages, ${(info.gzipBytes / 1e6).toFixed(2)} MB.`);
