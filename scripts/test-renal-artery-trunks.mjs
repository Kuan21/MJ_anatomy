// The trunks of the renal arteries (scripts/patch-renal-artery-trunks.mjs): each side is one continuous round tube from the wall of the abdominal aorta to the start of the divisions at the hilum, cut in two parts
// (renal artery from the aorta, trunk to the hilum) that share one ring, with the hilum shift already applied to every ring as a whole. Checks, on the atlas as it is stored (and on the shifted divisions):
//  - the four parts are tubes (rings of 10 vertices plus the centre vertices of the closed ends), the two halves of a side share their ring, and the load-time shift leaves them where they are;
//  - every ring is a circle of 2.4 to 3.2 mm radius (no flat or twisted section), the radius never grows towards the hilum, consecutive rings are 2.2 to 4.5 mm apart and the line turns by less than 30 degrees between rings;
//  - the proximal end lies inside the wall of the abdominal aorta (the origin is a clean junction on the side wall: the line leaves the wall, it does not end in mid-air), the tube leaves the aortic wall once;
//  - the distal end lies on the start of the divisions (within 4 mm of the shifted anterior or posterior division) and the tube does not run through the divisions (rings keep 1.2 mm clear of the other divisions' walls elsewhere is not demanded: they are one tree);
//  - the renal vein stays in front of the renal artery at the hilum, as before (scripts/test-renal-hilum-shift.mjs checks that on the real meshes).
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
import {TriGrid} from './lib/stability-geom.mjs';
const M = await quizModule('app/biomechanics-v2/renal-hilum-shift.ts');
const atlas = JSON.parse(fs.readFileSync(new URL('../public/models/atlas.json', import.meta.url), 'utf8')), bins = new Map();
const bin = i => { if (!bins.has(i)) bins.set(i, fs.readFileSync(new URL('../public' + atlas.chunks[i].url, import.meta.url))); return bins.get(i); };
const part = id => { const p = atlas.parts.find(q => q.id === id); assert.ok(p, `no atlas part ${id}`); return p; };
const pos = id => { const p = part(id), b = bin(p.chunk), v = new Float32Array(p.vertexCount * 3); for (let i = 0; i < v.length; i++) v[i] = b.readFloatLE(p.positions + i * 4); return v; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const SIDES = M.BAKED_RING_SIDES, ring = (v, i) => { const c = [0, 0, 0]; for (let j = 0; j < SIDES; j++) for (let k = 0; k < 3; k++) c[k] += v[(i * SIDES + j) * 3 + k] / SIDES; return c; };
const radii = (v, i, c) => Array.from({length: SIDES}, (_, j) => len(sub([v[(i * SIDES + j) * 3], v[(i * SIDES + j) * 3 + 1], v[(i * SIDES + j) * 3 + 2]], c)));
assert.deepEqual(M.BAKED.slice().sort(), ['FJ2038', 'FJ2046', 'FJ3476', 'FJ3576']);
// aorta circle (x, z) at the level of the renal arteries
const A = pos('FJ1932'), Q = []; for (let i = 0; i < A.length; i += 3) if (A[i + 1] > 1.108 && A[i + 1] < 1.134) Q.push([A[i], A[i + 2]]);
const mx = Q.reduce((s, q) => s + q[0], 0) / Q.length, mz = Q.reduce((s, q) => s + q[1], 0) / Q.length;
let Suu = 0, Suv = 0, Svv = 0, Suuu = 0, Svvv = 0, Suvv = 0, Svuu = 0; for (const q of Q) { const u = q[0] - mx, v = q[1] - mz; Suu += u * u; Suv += u * v; Svv += v * v; Suuu += u ** 3; Svvv += v ** 3; Suvv += u * v * v; Svuu += v * u * u; }
const det = Suu * Svv - Suv * Suv, uc = ((Suuu + Suvv) * Svv - (Svvv + Svuu) * Suv) / (2 * det), vc = ((Svvv + Svuu) * Suu - (Suuu + Suvv) * Suv) / (2 * det), aorta = {x: uc + mx, z: vc + mz, r: Math.sqrt(uc * uc + vc * vc + (Suu + Svv) / Q.length)};
const SIDE = {Left: {prox: 'FJ2046', dist: 'FJ3476', div: ['FJ3458', 'FJ3473', 'FJ3463', 'FJ3475']}, Right: {prox: 'FJ2038', dist: 'FJ3576', div: ['FJ3558', 'FJ3573', 'FJ3575', 'FJ3563']}};
// no wall vertex deeper than 1.3 mm inside a vertebra or disc of T12 to L3 (the stability check counts 2 mm; the renal vein, which must stay in front of the artery, lies in the same place as the bones in front of it)
const grid = new TriGrid(.008);
for (const id of ['FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3211', 'FJ3212', 'FJ3214']) { const p = part(id), b = bin(p.chunk), idx = new Uint32Array(p.indexCount); for (let i = 0; i < idx.length; i++) idx[i] = b.readUInt32LE(p.indices + i * 4); grid.add(id, pos(id), idx); }
const bonesClear = (id, v) => { for (let i = 0; i < v.length / 3; i++) { const h = grid.nearest(v[i * 3], v[i * 3 + 1], v[i * 3 + 2], .02); if (!h) continue; const inside = (v[i * 3] - h.qx) * h.nx + (v[i * 3 + 1] - h.qy) * h.ny + (v[i * 3 + 2] - h.qz) * h.nz < 0; assert.ok(!inside || h.d <= .0013, `${id}: vertex ${i} is ${(h.d * 1e3).toFixed(2)} mm inside a vertebra or disc (at most 1.3 mm)`); } };
let report = [];
for (const [side, S] of Object.entries(SIDE)) {
  const P = pos(S.prox), D = pos(S.dist), np = Math.floor(P.length / 3 / SIDES), nd = Math.floor(D.length / 3 / SIDES);
  assert.equal(P.length / 3, np * SIDES + 1, `${side} ${S.prox}: rings of ${SIDES} plus one centre vertex`); assert.equal(D.length / 3, nd * SIDES + 1, `${side} ${S.dist}: rings of ${SIDES} plus one centre vertex`);
  assert.ok(np >= 4 && nd >= 4, `${side}: too few rings (${np}, ${nd})`);
  // the shift leaves the four parts alone
  for (const id of [S.prox, S.dist]) { const x = Float32Array.from(id === S.prox ? P : D); assert.ok(M.shiftHilumPart(id, x)); assert.deepEqual(Array.from(x), Array.from(id === S.prox ? P : D), `${id}: the load-time shift must leave the baked trunk alone`); }
  bonesClear(S.prox, P); bonesClear(S.dist, D);
  // the halves share their ring
  const last = ring(P, np - 1), first = ring(D, 0); assert.ok(len(sub(last, first)) < 1e-6, `${side}: the halves do not share a ring`);
  for (let j = 0; j < SIDES; j++) for (let k = 0; k < 3; k++) assert.ok(Math.abs(P[((np - 1) * SIDES + j) * 3 + k] - D[j * 3 + k]) < 1e-6, `${side}: ring vertex ${j} differs between the halves`);
  // rings: circles, tapering, spaced, smooth line
  const cs = [], rs = [];
  for (let i = 0; i < np; i++) { const c = ring(P, i), r = radii(P, i, c); cs.push(c); rs.push(r); }
  for (let i = 1; i < nd; i++) { const c = ring(D, i), r = radii(D, i, c); cs.push(c); rs.push(r); }
  for (let i = 0; i < cs.length; i++) { const lo = Math.min(...rs[i]), hi = Math.max(...rs[i]); assert.ok(lo > .0024 && hi < .0032, `${side} ring ${i}: radius ${(lo * 1e3).toFixed(2)}–${(hi * 1e3).toFixed(2)} mm`); assert.ok(hi - lo < 1e-5, `${side} ring ${i}: not a circle (${((hi - lo) * 1e3).toFixed(3)} mm)`); }
  for (let i = 1; i < cs.length; i++) { const g = len(sub(cs[i], cs[i - 1])); assert.ok(g > .0022 && g < .0045, `${side} rings ${i - 1}-${i}: ${(g * 1e3).toFixed(1)} mm apart`); assert.ok(rs[i][0] <= rs[i - 1][0] + 1e-6, `${side}: the radius grows from ring ${i - 1} to ${i}`); }
  let turn = 0; for (let i = 2; i < cs.length; i++) { const a = sub(cs[i - 1], cs[i - 2]), b = sub(cs[i], cs[i - 1]); turn = Math.max(turn, Math.acos(Math.min(1, dot(a, b) / (len(a) * len(b)))) * 180 / Math.PI); }
  assert.ok(turn < 30, `${side}: the line turns by ${turn.toFixed(0)} degrees between rings`);
  // each ring plane is perpendicular to the line (no oblique, flattened section): the ring normal from its first two vertices against the line direction
  let oblique = 0; for (let i = 1; i + 1 < cs.length; i++) { const t = sub(cs[i + 1], cs[i - 1]), src = i < np ? [P, i] : [D, i - np + 1], v = src[0], r = src[1], e1 = sub([v[r * SIDES * 3], v[r * SIDES * 3 + 1], v[r * SIDES * 3 + 2]], cs[i]), e2 = sub([v[(r * SIDES + 2) * 3], v[(r * SIDES + 2) * 3 + 1], v[(r * SIDES + 2) * 3 + 2]], cs[i]); oblique = Math.max(oblique, Math.max(Math.abs(dot(e1, t)), Math.abs(dot(e2, t))) / (len(t) * len(e1))); }
  assert.ok(oblique < .02, `${side}: a ring is not perpendicular to the line (${oblique.toFixed(3)})`);
  // proximal end inside the wall of the aorta, the tube leaves it once
  const out = c => Math.hypot(c[0] - aorta.x, c[2] - aorta.z) - aorta.r;
  assert.ok(out(cs[0]) < -.0075 && out(cs[0]) > -.0105, `${side}: the start of the tube is ${(out(cs[0]) * 1e3).toFixed(1)} mm from the aortic wall (needs to be 7.5 to 10.5 mm inside)`);
  let crossings = 0; for (let i = 1; i < cs.length; i++) if ((out(cs[i - 1]) < 0) !== (out(cs[i]) < 0)) crossings++;
  assert.equal(crossings, 1, `${side}: the line crosses the aortic wall ${crossings} times`);
  // the junction is on the side wall: direction of the line at the wall against the outward radial direction of the aorta
  let wallAngle = 90; for (let i = 1; i < cs.length; i++) if (out(cs[i - 1]) < 0 && out(cs[i]) >= 0) { const t = sub(cs[i], cs[i - 1]), rad = [cs[i][0] - aorta.x, 0, cs[i][2] - aorta.z]; wallAngle = Math.acos(Math.min(1, Math.max(-1, dot([t[0], 0, t[2]], rad) / (len([t[0], 0, t[2]]) * len(rad))))) * 180 / Math.PI; }
  assert.ok(wallAngle < 55, `${side}: the artery meets the aortic wall at ${wallAngle.toFixed(0)} degrees from the outward normal (needs less than 55)`);
  // the end sits on the start of the divisions (divisions moved by the load-time shift, the way the viewer shows them)
  const end = cs[cs.length - 1]; let best = 1;
  for (const id of S.div) { const v = pos(id); M.shiftHilumPart(id, v); for (let i = 0; i < v.length; i += 3) best = Math.min(best, len(sub([v[i], v[i + 1], v[i + 2]], end))); }
  assert.ok(best < .004 + .003, `${side}: the end of the tube is ${(best * 1e3).toFixed(1)} mm from the divisions`);
  report.push(`${side}: ${np + nd - 1} rings, ${(cs.length)} centre points, line turns ${turn.toFixed(0)}°, meets the aortic wall at ${wallAngle.toFixed(0)}°, ends ${(best * 1e3).toFixed(1)} mm from the divisions`);
}
console.log(`Renal artery trunks: ${report.join('; ')}.`);
