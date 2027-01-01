// Inferior vena cava back-wall regression (right lumbar splanchnic nerves behind the vena cava; user 2026-12-18 and 2026-12-19), on the real meshes. The load-time shift of
// app/biomechanics-v2/ivc-shift.ts (the code the viewer runs) must
//  1. stay small and smooth: at most DZ (about 3 mm) anywhere, nothing above Y_TOP[0], below Y_BOTTOM[0] or in front of Z_BACK[1], and no step (the shift changes by less than
//     0.5 mm per mm along any mesh edge of the vena cava);
//  2. keep every junction closed: the right renal vein and the right suprarenal vein move with the vena cava where they join it and stay on what else they join (kidney,
//     suprarenal gland, other veins); both common iliac veins (below the moved stretch) touch it where they did; no other vessel touches the vena cava where it moves, except
//     the ones listed in NOT_CONNECTED (lying against it, not joining it);
//  3. keep the vena cava's own shape: at every front-to-back line through it, its depth stays at least 65% of what it was, and its back wall gets no dent across its width;
//  4. take the vena cava out of the vertebral bodies (from L1 to L3, across x −18 to −4 mm, its back wall no longer lies inside them; reverse test: the source does) and
//     open the gap the right L2 and L3 lumbar splanchnic nerves pass through: between the moved back wall and the vertebral bodies and discs, at the heights the nerves cross
//     (1060–1068 mm), at least 3.2 mm across the width the nerves cross (x −14 to −6 mm), which holds the nerve (1.6 mm) with its clearances; reverse test: the source meshes
//     leave less than that somewhere there.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas, STREAMS} from './lib/full-atlas.mjs';
import {surfaceIndex} from './lib/surface-distance.mjs';
const M = await quizModule('app/biomechanics-v2/ivc-shift.ts');
const H = await quizModule('app/biomechanics-v2/renal-hilum-shift.ts');
const {atlas, geometry} = loadFullAtlas({streams: process.env.IVC_NO_STREAMS ? [] : STREAMS.filter(s => !s.startsWith('paokao/'))});
const part = id => atlas.parts.find(p => p.id === id);
const load = (id, apply) => { const g = geometry(part(id)), pos = Float32Array.from(g.positions); if (apply) M.shiftIvcPart(id, pos); return {pos, idx: g.indices}; };
assert.deepEqual(M.IVC_PARTS, ['FJ3659'], 'only the lower part of the inferior vena cava moves');
assert.deepEqual(M.TRIBUTARY_PARTS.map(id => part(id)?.name), ['Right renal vein', 'Right renal vein', 'Right suprarenal vein']);
assert.equal(part('FJ3659')?.name, 'Inferior vena cava');

// 1. size, extent, smoothness
for (let y = 1020; y <= 1100; y += .5) for (let z = 0; z <= 30; z += .5) {
  const s = M.shiftAt(y, z);
  assert.ok(s >= 0 && s <= M.DZ + 1e-9, `shift ${s} at y ${y}, z ${z}`);
  if (y >= M.Y_TOP[0] || y <= M.Y_BOTTOM[0] || z >= M.Z_BACK[1]) assert.equal(s, 0, `must not move at y ${y}, z ${z}`);
}
assert.ok(M.DZ <= 3.0001, `the shift is to stay about 3 mm (now ${M.DZ})`);
const ivc0 = load('FJ3659', false), ivc1 = load('FJ3659', true);
{
  let worst = 0;
  for (let i = 0; i < ivc0.idx.length; i += 3) for (let k = 0; k < 3; k++) {
    const a = ivc0.idx[i + k] * 3, b = ivc0.idx[i + (k + 1) % 3] * 3, len = Math.hypot(ivc0.pos[a] - ivc0.pos[b], ivc0.pos[a + 1] - ivc0.pos[b + 1], ivc0.pos[a + 2] - ivc0.pos[b + 2]);
    if (len < 5e-4) continue;
    worst = Math.max(worst, Math.abs((ivc1.pos[a + 2] - ivc0.pos[a + 2]) - (ivc1.pos[b + 2] - ivc0.pos[b + 2])) / len);
  }
  assert.ok(worst < .5, `the shift changes by ${worst.toFixed(2)} mm per mm along an edge of the vena cava`);
}

// 2. junctions and closure. Each part as the viewer shows it: its hilum shift first (right renal vein), then this one.
const ix0 = surfaceIndex(ivc0.pos, ivc0.idx), ix1 = surfaceIndex(ivc1.pos, ivc1.idx);
const shown = (p, apply) => { const g = geometry(p), pos = Float32Array.from(g.positions); H.shiftHilumPart(p.id, pos); if (apply) M.shiftIvcPart(p.id, pos); return {pos, idx: g.indices}; };
const NOT_CONNECTED = {
  FJ3658: 'ascending lumbar vein: runs up behind the vena cava on the vertebral bodies and ends in the azygos system, it does not join the vena cava here',
  FJ3493: 'right ascending lumbar vein (the source labels it left; renamed in app/anatomy-source-overrides.json), behind the vena cava: ends in the azygos system',
  FJ3636: 'lumbar artery: passes behind the vena cava from the aorta to the body wall',
  FJ3632: 'lumbar artery: passes behind the vena cava from the aorta to the body wall',
  FJ2038: 'right renal artery: passes behind the vena cava from the aorta to the right kidney',
  FJ3576: 'trunk of the right renal artery: passes behind the vena cava',
  FJ3586: 'right middle suprarenal artery: passes behind the vena cava from the aorta to the right suprarenal gland',
};
const near = (P, ix, d) => { const out = []; for (let i = 0; i < P.pos.length; i += 3) if (ix.distance([P.pos[i], P.pos[i + 1], P.pos[i + 2]], .01) <= d) out.push(i); return out; };
const vessels = atlas.parts.filter(p => (p.system === 'arterial' || p.system === 'venous') && p.id !== 'FJ3659' && p.bounds && p.bounds[0][1] < 1.16 && p.bounds[1][1] > 1.02 && p.bounds[0][0] < 0);
let kept = 0;
const flagged = [];
for (const p of vessels) {
  const V0 = shown(p, false), touching = near(V0, ix0, .0015); if (!touching.length) continue;
  if (M.isIvcPart(p.id)) {
    // a moved tributary: every vertex that touched the vena cava still touches it (within 1.5 mm, or at most 0.6 mm further than before: the vena cava mesh is coarse)
    const V1 = shown(p, true), lost = touching.filter(i => ix1.distance([V1.pos[i], V1.pos[i + 1], V1.pos[i + 2]], .01) > Math.max(.0015, ix0.distance([V0.pos[i], V0.pos[i + 1], V0.pos[i + 2]], .01) + .0006));
    if (process.env.IVC_DEBUG) for (const i of lost) console.log(p.id, [0, 1, 2].map(k => (V0.pos[i + k] * 1e3).toFixed(1)), (ix1.distance([V1.pos[i], V1.pos[i + 1], V1.pos[i + 2]], .01) * 1e3).toFixed(2), (ix0.distance([V0.pos[i], V0.pos[i + 1], V0.pos[i + 2]], .01) * 1e3).toFixed(2));
    assert.equal(lost.length, 0, `${p.id} ${p.name}: ${lost.length} of its ${touching.length} contact vertices with the vena cava left it`);
    kept++;
    continue;
  }
  const lost = touching.filter(i => ix1.distance([V0.pos[i], V0.pos[i + 1], V0.pos[i + 2]], .01) > .0025);
  if (/common iliac vein/.test(p.name)) { assert.equal(lost.length, 0, `${p.id} ${p.name}: ${lost.length} contact vertices with the vena cava left behind`); kept++; }
  else if (lost.length > touching.length * .05 && !NOT_CONNECTED[p.id.replace(/-END$/, '')]) flagged.push(`${p.id} ${p.name} (${lost.length}/${touching.length})`);
}
assert.deepEqual(flagged, [], 'these touch the vena cava where it moves; list one in NOT_CONNECTED only if it does not join it');
assert.ok(kept >= 4, `expected the right renal and suprarenal veins and both common iliac veins at the vena cava, checked ${kept}`);
// the moved tributaries stay on what else they join (kidney, suprarenal gland, other vessels): no contact vertex moves by more than 0.3 mm (arteries, muscles and bones beside them are not joined)
for (const id of M.TRIBUTARY_PARTS.flatMap(id => [id, id + '-END'])) {
  const p = part(id); if (!p) continue;
  const V0 = shown(p, false), V1 = shown(p, true);
  const lo = p.bounds[0].map(v => v - .002), hi = p.bounds[1].map(v => v + .002);
  const others = atlas.parts.filter(q => q.bounds && !M.isIvcPart(q.id) && !NOT_CONNECTED[q.id] && (q.system === 'venous' || /kidney|suprarenal gland/i.test(q.name)) && [0, 1, 2].every(k => q.bounds[0][k] < hi[k] && q.bounds[1][k] > lo[k]));
  for (const q of others) {
    const Q = shown(q, false), ix = surfaceIndex(Q.pos, Q.idx);
    for (const i of near(V0, ix, .0015)) {
      const d = Math.abs(V1.pos[i + 2] - V0.pos[i + 2]);
      assert.ok(d <= .0003, `${id}: a vertex touching ${q.id} ${q.name} moves ${(d * 1e3).toFixed(2)} mm`);
    }
  }
}

// front-to-back crossings of a mesh at (x, y), metres
const crossings = (m, x, y) => {
  const P = m.pos, I = m.idx, zs = [];
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    if (Math.max(P[a], P[b], P[c]) < x || Math.min(P[a], P[b], P[c]) > x || Math.max(P[a + 1], P[b + 1], P[c + 1]) < y || Math.min(P[a + 1], P[b + 1], P[c + 1]) > y) continue;
    const d = (P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (P[b + 1] - P[a + 1]); if (!d) continue;
    const u = ((x - P[a]) * (P[c + 1] - P[a + 1]) - (P[c] - P[a]) * (y - P[a + 1])) / d, v = ((P[b] - P[a]) * (y - P[a + 1]) - (x - P[a]) * (P[b + 1] - P[a + 1])) / d;
    if (u < 0 || v < 0 || u + v > 1) continue;
    zs.push(P[a + 2] + u * (P[b + 2] - P[a + 2]) + v * (P[c + 2] - P[a + 2]));
  }
  return zs;
};

// 3. shape: the vena cava keeps at least 65% of its front-to-back depth on every line through it (the least is on its rounded right side, where it is thin), and its back
// wall gets no dent: across the width at each height, the back wall after the shift is nowhere more than 0.3 mm further forward than the line between its neighbours 2 mm away
// on either side (where it already bent forward in the source, no more than 0.3 mm beyond that); it may get flatter (less rounded), which is how the shift makes room
const backZ = (m, x, y) => { const z = crossings(m, x / 1e3, y / 1e3); return z.length >= 2 ? Math.min(...z) : null; };
for (let y = M.Y_BOTTOM[0]; y <= M.Y_TOP[0]; y += 1) for (let x = -30; x <= 5; x += 1) {
  const z0 = crossings(ivc0, x / 1e3, y / 1e3), z1 = crossings(ivc1, x / 1e3, y / 1e3);
  if (z0.length < 2 || z1.length < 2) continue;
  const d0 = Math.max(...z0) - Math.min(...z0), d1 = Math.max(...z1) - Math.min(...z1);
  if (d0 < .004) continue;
  assert.ok(d1 >= .65 * d0, `vena cava at x ${x}, y ${y}: depth ${(d1 * 1e3).toFixed(1)} mm, was ${(d0 * 1e3).toFixed(1)} mm`);
  const n0 = [x - 2, x, x + 2].map(u => backZ(ivc0, u, y)), n1 = [x - 2, x, x + 2].map(u => backZ(ivc1, u, y));
  if ([...n0, ...n1].some(v => v === null)) continue;
  const dent = n => n[1] - (n[0] + n[2]) / 2;
  if (process.env.IVC_DEBUG) { if (dent(n1) - Math.max(dent(n0), 0) > .0001) console.log("dent", x, y, ((dent(n1) - Math.max(dent(n0), 0)) * 1e3).toFixed(2), n0.map(v => (v * 1e3).toFixed(1)).join(" "), n1.map(v => (v * 1e3).toFixed(1)).join(" ")); continue; }
  assert.ok(dent(n1) - Math.max(dent(n0), 0) <= .0003, `back wall of the vena cava dented at x ${x}, y ${y}: ${((dent(n1) - Math.max(dent(n0), 0)) * 1e3).toFixed(2)} mm`);
}

// 4. the gap for the nerves
const BONES = ['First lumbar vertebra', 'Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra', 'Intervertebral disk of first lumbar vertebra', 'Intervertebral disk of second lumbar vertebra', 'Intervertebral disk of third lumbar vertebra']
  .map(n => atlas.parts.filter(p => p.name === n)).flat().map(p => ({pos: geometry(p).positions, idx: geometry(p).indices}));
assert.ok(BONES.length >= 7, 'the first to fourth lumbar vertebrae and the discs between them');
const gap = (ivc, x, y) => { const iv = crossings(ivc, x, y); const back = Math.min(...iv); const bz = BONES.flatMap(m => crossings(m, x, y)).filter(z => z < back + .002); return back - Math.max(...bz); };
let least0 = Infinity;
for (let y = 1060; y <= 1068; y += 1) for (const x of [-14, -12, -10, -8, -6]) {
  const g1 = gap(ivc1, x / 1e3, y / 1e3), g0 = gap(ivc0, x / 1e3, y / 1e3); least0 = Math.min(least0, g0);
  assert.ok(g1 >= .0032, `gap behind the vena cava at x ${x}, y ${y}: ${(g1 * 1e3).toFixed(1)} mm`);
}
let inside0 = 0;
for (let y = 1056; y <= 1126; y += 2) for (let x = -18; x <= -4; x += 2) {
  if (!crossings(ivc1, x / 1e3, y / 1e3).length) continue;
  const g1 = gap(ivc1, x / 1e3, y / 1e3); if (gap(ivc0, x / 1e3, y / 1e3) < 0) inside0++;
  assert.ok(g1 >= 0, `the back wall of the vena cava lies ${(-g1 * 1e3).toFixed(1)} mm inside a vertebral body at x ${x}, y ${y}`);
}
assert.ok(inside0 > 0, 'reverse test: the source vena cava should lie partly inside the vertebral bodies');
assert.ok(least0 < .0032, `reverse test: the source meshes should leave less than 3.2 mm behind the vena cava (least ${(least0 * 1e3).toFixed(1)} mm)`);
console.log(`ivc-shift: ok (${kept} junctions kept; nerve gap at least 3.2 mm, source least ${(least0 * 1e3).toFixed(1)} mm)`);
