// Inferior vena cava back-wall regression (right lumbar splanchnic nerves behind the vena cava; user 2026-12-18), on the real meshes. The load-time shift of
// app/biomechanics-v2/ivc-shift.ts (the code the viewer runs) must
//  1. stay small and smooth: at most DZ (about 3 mm) anywhere, nothing above Y_TOP[0], below Y_BOTTOM[0] or in front of Z_BACK[1], and no step (the shift changes by less than
//     0.5 mm per mm along any mesh edge of the vena cava);
//  2. leave the junctions untouched: the right renal vein and the right suprarenal vein (above) and both common iliac veins (below) touch the vena cava exactly where they did;
//     no other vessel touches the vena cava where it moves by more than 0.5 mm, except the ones listed in NOT_CONNECTED (lying against it, not joining it);
//  3. keep the vena cava's own shape: at every front-to-back line through it, its depth stays at least 75% of what it was (the back wall never folds into the front one);
//  4. open the gap the right L2 and L3 lumbar splanchnic nerves pass through: between the moved back wall and the vertebral bodies and discs, at the heights the nerves cross
//     (1060–1068 mm), at least 3.2 mm across the width the nerves cross (x −14 to −6 mm), which holds the nerve (1.6 mm) with its clearances; reverse test: the source meshes
//     leave less than that somewhere there.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas, STREAMS} from './lib/full-atlas.mjs';
import {surfaceIndex} from './lib/surface-distance.mjs';
const M = await quizModule('app/biomechanics-v2/ivc-shift.ts');
const {atlas, geometry} = loadFullAtlas({streams: process.env.IVC_NO_STREAMS ? [] : STREAMS.filter(s => !s.startsWith('paokao/'))});
const part = id => atlas.parts.find(p => p.id === id);
const load = (id, apply) => { const g = geometry(part(id)), pos = Float32Array.from(g.positions); if (apply) M.shiftIvcPart(id, pos); return {pos, idx: g.indices}; };
assert.deepEqual(M.IVC_PARTS, ['FJ3659'], 'only the lower part of the inferior vena cava moves');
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

// 2. junctions and closure
const ix0 = surfaceIndex(ivc0.pos, ivc0.idx), ix1 = surfaceIndex(ivc1.pos, ivc1.idx);
const KEEP = {FJ3577: 'right renal vein', FJ3580: 'right suprarenal vein'};
const NOT_CONNECTED = {
  FJ3658: 'ascending lumbar vein: runs up behind the vena cava on the vertebral bodies and ends in the azygos system, it does not join the vena cava here',
  FJ3636: 'lumbar artery: passes behind the vena cava from the aorta to the body wall',
};
const near = (P, ix, d) => { const out = []; for (let i = 0; i < P.pos.length; i += 3) if (ix.distance([P.pos[i], P.pos[i + 1], P.pos[i + 2]], .01) <= d) out.push(i); return out; };
const vessels = atlas.parts.filter(p => (p.system === 'arterial' || p.system === 'venous') && p.id !== 'FJ3659' && p.bounds && p.bounds[0][1] < 1.12 && p.bounds[1][1] > 1.02);
let checked = 0;
for (const p of vessels) {
  const V = load(p.id, false), touching = near(V, ix0, .0015); if (!touching.length) continue;
  const moving = touching.filter(i => M.shiftAt(V.pos[i + 1] * 1e3, V.pos[i + 2] * 1e3) > .5 || ix1.distance([V.pos[i], V.pos[i + 1], V.pos[i + 2]], .01) > .0025);
  if (KEEP[p.id] || p.name.startsWith('Right common iliac vein') || p.name.startsWith('Left common iliac vein')) {
    assert.equal(moving.length, 0, `${p.id} ${p.name}: ${moving.length} of its ${touching.length} contact vertices with the vena cava would be left behind`);
    checked++;
  } else if (moving.length > touching.length * .05) assert.ok(NOT_CONNECTED[p.id], `${p.id} ${p.name} touches the vena cava where it moves; list it in NOT_CONNECTED only if it does not join it`);
}
assert.ok(checked >= 3, `expected the right renal and suprarenal veins and the common iliac veins against the vena cava, checked ${checked}`);
for (const id of Object.keys(KEEP)) assert.ok(near(load(id, false), ix0, .0015).length, `${id} ${KEEP[id]} should touch the vena cava in the source`);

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

// 3. depth
for (let y = M.Y_BOTTOM[0]; y <= M.Y_TOP[0]; y += 1) for (let x = -30; x <= 5; x += 1) {
  const z0 = crossings(ivc0, x / 1e3, y / 1e3), z1 = crossings(ivc1, x / 1e3, y / 1e3);
  if (z0.length < 2 || z1.length < 2) continue;
  const d0 = Math.max(...z0) - Math.min(...z0), d1 = Math.max(...z1) - Math.min(...z1);
  if (d0 < .004) continue;
  assert.ok(d1 >= .75 * d0, `vena cava at x ${x}, y ${y}: depth ${(d1 * 1e3).toFixed(1)} mm, was ${(d0 * 1e3).toFixed(1)} mm`);
}

// 4. the gap for the nerves
const BONES = ['Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra', 'Intervertebral disk of second lumbar vertebra', 'Intervertebral disk of third lumbar vertebra']
  .map(n => atlas.parts.filter(p => p.name === n)).flat().map(p => ({pos: geometry(p).positions, idx: geometry(p).indices}));
assert.ok(BONES.length >= 5, 'the second to fourth lumbar vertebrae and the discs between them');
const gap = (ivc, x, y) => { const iv = crossings(ivc, x, y); const back = Math.min(...iv); const bz = BONES.flatMap(m => crossings(m, x, y)).filter(z => z < back + .002); return back - Math.max(...bz); };
let least0 = Infinity;
for (let y = 1060; y <= 1068; y += 1) for (const x of [-14, -12, -10, -8, -6]) {
  const g1 = gap(ivc1, x / 1e3, y / 1e3), g0 = gap(ivc0, x / 1e3, y / 1e3); least0 = Math.min(least0, g0);
  assert.ok(g1 >= .0032, `gap behind the vena cava at x ${x}, y ${y}: ${(g1 * 1e3).toFixed(1)} mm`);
}
assert.ok(least0 < .0032, `reverse test: the source meshes should leave less than 3.2 mm behind the vena cava (least ${(least0 * 1e3).toFixed(1)} mm)`);
console.log(`ivc-shift: ok (${checked} junctions kept; nerve gap at least 3.2 mm, source least ${(least0 * 1e3).toFixed(1)} mm)`);
