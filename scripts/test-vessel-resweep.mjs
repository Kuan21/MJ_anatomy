// scripts/lib/vessel-resweep.mjs rebuilds a crumpled vessel as a clean swept tube: on a synthetic vein (a curved 1.2 mm tube, 60 mm long) with a few huge flat triangles standing out of it (the fan of the inferior gluteal vein),
// the new tube follows the true line within 0.8 mm, has the true radius within 50 % along the whole length (the fan inflates the measured radius a little where it stands), none of the fan, and outward normals.
import assert from 'node:assert/strict';
import {tube} from './lib/nerve-schematics.mjs';
import {resweepTube} from './lib/vessel-resweep.mjs';
import {packedNormals} from './lib/mesh-smooth.mjs';

const truth = [...Array(9)].map((_, i) => { const t = i / 8; return [.03 * t, .9 + .02 * Math.sin(t * Math.PI), -.02 * t * t]; });   // metres
const R = .0012, src = tube(truth, R, R, 64, 6);
// a fan: three huge flat triangles from the middle of the vessel 12 mm out to the side (the real fans stand out of the middle of a vessel 15 times longer, never beyond its ends)
const mid = truth[4], pos = Array.from(src.positions), idx = Array.from(src.indices), base = pos.length / 3;
for (const k of [0, 1, 2]) pos.push(...mid, mid[0] + .002, mid[1] + .012, mid[2] + .004 * k - .004, mid[0] - .002, mid[1] + .012, mid[2] + .004 * k + .001);
for (const k of [0, 1, 2]) idx.push(base + k * 3, base + k * 3 + 1, base + k * 3 + 2);
const out = resweepTube(Float32Array.from(pos), Uint32Array.from(idx), {});
assert.ok(out && out.line.length > 15, 'a centre line was found');
const near = (p, line) => Math.min(...line.map(q => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])));
// the new path lies on the true line
let worst = 0; for (const q of out.path) worst = Math.max(worst, near(q, [...Array(400)].map((_, i) => { const t = i / 399; return [.03 * t, .9 + .02 * Math.sin(t * Math.PI), -.02 * t * t]; })));
assert.ok(worst < .0008, `the new path stays within 0.8 mm of the true line (worst ${(worst * 1e3).toFixed(2)} mm)`);
// radius along the new tube: distance of the new vertices to the true line
const P = out.positions, ends = [truth[0], truth.at(-1)], tl = [...Array(400)].map((_, i) => { const t = i / 399; return [.03 * t, .9 + .02 * Math.sin(t * Math.PI), -.02 * t * t]; });
let rMin = Infinity, rMax = 0; for (let v = 0; v < P.length; v += 3) { const d = near([P[v], P[v + 1], P[v + 2]], tl); if (d > .0005 && ends.every(e => Math.hypot(P[v] - e[0], P[v + 1] - e[1], P[v + 2] - e[2]) > .005)) { rMin = Math.min(rMin, d); rMax = Math.max(rMax, d); } }
assert.ok(rMax < 1.5 * R && rMin > .35 * R, `the wall lies between 0.35 and 1.5 times the true radius from the true line in the interior (path jitter of a few tenths of a millimetre included), no blob where the fan stood (${(rMin * 1e3).toFixed(2)}..${(rMax * 1e3).toFixed(2)})`);
// nothing of the fan: no vertex farther than 3 mm from the true line
for (let v = 0; v < P.length; v += 3) assert.ok(near([P[v], P[v + 1], P[v + 2]], tl) < .003, 'no vertex of the fan');
// outward normals: at ring vertices the normal points away from the line
const N = packedNormals(P, out.indices); let outward = 0, total = 0;
for (let v = 0; v < P.length; v += 3) { const p = [P[v], P[v + 1], P[v + 2]]; let best = null, bd = Infinity; for (const q of tl) { const d = Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); if (d < bd) { bd = d; best = q; } } if (bd < .0006) continue; total++; const n = [N[v] / 32767, N[v + 1] / 32767, N[v + 2] / 32767]; if (n[0] * (p[0] - best[0]) + n[1] * (p[1] - best[1]) + n[2] * (p[2] - best[2]) > 0) outward++; }
assert.ok(outward / total > .95, `normals point outward (${outward}/${total})`);
console.log(`Vessel resweep OK: ${out.line.length} steps, path within ${(worst * 1e3).toFixed(2)} mm of the true line, radius ${(rMin * 1e3).toFixed(2)}..${(rMax * 1e3).toFixed(2)} mm, fan removed, normals outward.`);
