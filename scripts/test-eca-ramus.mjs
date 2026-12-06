// External carotid artery, upper end (clearRamus in app/biomechanics-v2/carotid-bifurcation.ts): from 50 mm above the bifurcation to the end of the tube, where the artery climbs behind the ramus of the
// mandible and divides behind its neck, the wall is clear of the mandible and the temporal bone (styloid process) on both sides. Reverse test: the tube without that shift enters the mandible.
// The shift is smooth (no step between rings) and leaves the first 40 mm untouched.   node scripts/test-eca-ramus.mjs
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {loadWorld} from './lib/paokao-world.mjs';
import {makeUtil} from './lib/paokao-util.mjs';
import {quizModule} from './quiz-modules.mjs';
import {centreLine} from './lib/eca-reference.mjs';
import {signedDistance} from './paokao-structures/eca-branches.mjs';

const M = await quizModule('app/biomechanics-v2/carotid-bifurcation.ts');
const raw = () => JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('../public/models/neck-vessels.json.gz', import.meta.url)))).vessels;
const now = raw(); M.smoothCarotids(now);
// the same steps without the shift of the upper end
const before = raw(); { const by = n => before.find(v => v.name === n); for (const [side, c, i, e] of [['left', 'Left common carotid artery', 'Internal carotid artery.l', 'External carotid artery.l'], ['right', 'Right common carotid artery', 'Internal carotid artery.r', 'External carotid artery.r']]) { M.raiseBifurcation(by(c), by(i), by(e)); if (M.smoothBifurcation(by(c), by(i), by(e))) M.separateExternal(by(e), side === 'left' ? -1 : 1); } }
const w = loadWorld({paokao: false}), U = makeUtil(w), MIN = .0005, out = [];
const clearance = (cl, side, from) => { let worst = Infinity, at = 0; for (let s = from; s <= cl.length; s += .001) { const q = cl.at(s); for (const n of ['Mandible', `${side} temporal bone`]) { const d = signedDistance(U.mesh(n), q.c) - q.r; if (d < worst) { worst = d; at = s; } } } return {worst, at}; };
for (const [side, tag] of [['Left', 'l'], ['Right', 'r']]) {
  const name = `External carotid artery.${tag}`, A = centreLine(now.find(v => v.name === name)), B = centreLine(before.find(v => v.name === name));
  const a = clearance(A, side, .05), b = clearance(B, side, .05);
  assert.ok(a.worst >= MIN, `${name}: wall ${(a.worst * 1e3).toFixed(1)} mm from bone at ${(a.at * 1e3).toFixed(0)} mm above the bifurcation (needs ${MIN * 1e3} mm)`);
  assert.ok(b.worst < 0, `${name}: reverse test, the unshifted tube should enter bone (${(b.worst * 1e3).toFixed(1)} mm)`);
  // untouched below RAMUS_FROM, and no step between neighbouring rings
  const n = A.c.length; let step = 0;
  for (let r = 0; r < n; r++) { const d = A.c[r].map((x, k) => x - B.c[r][k]); if (B.arc[r] < M.RAMUS_FROM - .001) assert.ok(Math.hypot(...d) < 1e-9, `${name}: ring ${r} below ${M.RAMUS_FROM * 1e3} mm moved`); if (r) { const p = A.c[r - 1].map((x, k) => x - B.c[r - 1][k]); step = Math.max(step, Math.hypot(...d.map((x, k) => x - p[k]))); } }
  assert.ok(step < .0008, `${name}: shift changes by ${(step * 1e3).toFixed(2)} mm between neighbouring rings`);
  out.push(`${side} ${(b.worst * 1e3).toFixed(1)} -> ${(a.worst * 1e3).toFixed(1)} mm`);
}
console.log(`External carotid upper end clear of the mandible and the temporal bone from 50 mm up (wall clearance before -> after: ${out.join(', ')}).`);
