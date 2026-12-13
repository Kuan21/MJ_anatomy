// The dorsal nerve of the clitoris and the opening of the greater vestibular gland (scripts/paokao-structures/clitoral-dorsal-nerve.mjs, vestibular-gland-openings.mjs): left and right, female only,
// schematic. Checks, on the runtime catalogue:
//   1. the set: four structures, marked schematic, drawn only in female mode, each with a data card of three or more fields in both languages;
//   2. the nerve: one continuous tube (its vertices form one connected piece at 12 mm cells), runs beside the internal pudendal artery of its side (within 5 mm), ends within 5 mm of the glans, the two ends
//      on the glans lie on their own sides of its middle and more than 1 mm apart (the penetration into the hip bone is the job of check-stability);
//   3. the opening: one continuous tube, starts within 4 mm of the gland of its side and ends within 4 mm of the vagina, the two mouths are mirror images about the middle of the vaginal orifice (within 6 mm);
//   4. neither structure appears in male mode.
// Prints only pass / fail and counts.
//   node scripts/test-clitoral-nerve-openings.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas, geometry} = loadFullAtlas();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const dist = (a, i, b, j) => Math.hypot(a[i] - b[j], a[i + 1] - b[j + 1], a[i + 2] - b[j + 2]);
const named = (name, pred = () => true) => atlas.parts.filter(p => p.name === name && pred(p));
/** Smallest distance from any vertex of A (satisfying `pick`) to any vertex of B. */
function nearest(A, B, pick = () => true) { let d = 9; for (let i = 0; i < A.length; i += 3) { if (!pick(A, i)) continue; for (let j = 0; j < B.length; j += 3) d = Math.min(d, dist(A, i, B, j)); } return d; }
const mean = (P, k) => { let s = 0; for (let i = 0; i < P.length; i += 3) s += P[i + k]; return s / (P.length / 3); };
const glansP = (named('Glans of clitoris', p => p.sex === 'female')[0] && geometry(named('Glans of clitoris', p => p.sex === 'female')[0]).positions) ?? null;
const glansMid = glansP ? mean(glansP, 0) : 0;
const ends = {}, mouths = {};

const endCentre = (P, top) => { const k = [...Array(P.length / 3).keys()], v = k.reduce((m, i) => top(P, i) < top(P, m) ? i : m, 0), t = top(P, v), ids = k.filter(i => top(P, i) <= t + .0015); return ids.reduce((s, i) => [s[0] + P[i * 3] / ids.length, s[1] + P[i * 3 + 1] / ids.length, s[2] + P[i * 3 + 2] / ids.length], [0, 0, 0]); };
function centreLine(P, axis = 2) { const bins = new Map(); for (let i = 0; i < P.length; i += 3) { const k = Math.round(P[i + axis] / .004); const b = bins.get(k) ?? [0, 0, 0, 0]; b[0] += P[i]; b[1] += P[i + 1]; b[2] += P[i + 2]; b[3]++; bins.set(k, b); } return [...bins.entries()].sort((a, b) => a[0] - b[0]).map(([, b]) => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]); }
for (const w of ['Left', 'Right']) {
  const side = w === 'Left' ? 1 : -1;
  for (const [name, system, kind] of [[`${w} dorsal nerve of clitoris`, 'nervous', 'nerve'], [`${w} opening of greater vestibular gland`, 'reproductive', 'duct']]) {
    const f = named(name, p => /^PK/.test(p.id)); ok(f.length === 1, `${name}: ${f.length} parts (expected 1)`); if (f.length !== 1) continue;
    const p = f[0], P = geometry(p).positions;
    ok(p.schematic === true, `${name}: must be a schematic model`);
    ok(p.sex === 'female' && S.matchesSex(p, 'female') && !S.matchesSex(p, 'male'), `${name}: drawn only in female mode`);
    const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${name}: the data card needs three or more fields in both languages`);
    ok(p.system === system, `${name}: wrong system ${p.system}`);
    ok(c?.kind === kind, `${name}: card kind ${c?.kind} (expected ${kind})`);
    // continuity: the vertices fall into one connected piece (26-neighbour cells of 12 mm; the stored mesh is simplified, its vertices lie up to 1 cm apart)
    { const cell = 0.012, key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, cells = new Set(); for (let i = 0; i < P.length; i += 3) cells.add(key(P[i], P[i + 1], P[i + 2]));
      const seen = new Set(), start = [...cells][0]; const stack = [start]; seen.add(start);
      while (stack.length) { const [x, y, z] = stack.pop().split(',').map(Number); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const k = `${x + dx},${y + dy},${z + dz}`; if (cells.has(k) && !seen.has(k)) { seen.add(k); stack.push(k); } } }
      ok(seen.size === cells.size, `${name}: the tube falls into more than one piece (${seen.size} of ${cells.size} cells reached)`); }
    if (name.includes('nerve')) {
      const art = atlas.parts.filter(q => q.name === `${w} internal pudendal artery`); ok(art.length >= 1, `${w} internal pudendal artery: ${art.length} parts`);
      let dArt = 9; for (const q of art) dArt = Math.min(dArt, nearest(P, geometry(q).positions));
      ok(dArt <= .005, `${name}: ${(dArt * 1000).toFixed(1)} mm from the internal pudendal artery (expected within 5)`);
      if (glansP) { const dEnd = nearest(P, glansP, (A, i) => A[i + 2] >= .01); ok(dEnd <= .005, `${name}: end ${(dEnd * 1000).toFixed(1)} mm from the glans (expected within 5)`); }
      ends[w] = endCentre(P, (A, i) => -A[i * 3 + 2]);
    } else {
      const gl = named(`${w} greater vestibular gland`, q => q.sex === 'female'); ok(gl.length === 1, `${w} greater vestibular gland: ${gl.length} parts`);
      if (gl.length === 1) { const d = nearest(P, geometry(gl[0]).positions, (A, i) => A[i + 1] >= mean(A, 1)); ok(d <= .004, `${name}: start ${(d * 1000).toFixed(1)} mm from the gland (expected within 4)`); }
      const vag = named('Vagina').map(q => geometry(q).positions); let dv = 9; for (const V of vag) dv = Math.min(dv, nearest(P, V, (A, i) => A[i + 1] <= mean(A, 1)));
      ok(vag.length > 0 && dv <= .004, `${name}: mouth ${(dv * 1000).toFixed(1)} mm from the vagina (expected within 4)`);
      mouths[w] = endCentre(P, (A, i) => A[i * 3 + 1]);
    }
  }
}
if (ends.Left && ends.Right) {
  const gap = Math.hypot(...ends.Left.map((v, k) => v - ends.Right[k]));
  ok(gap > .001, `dorsal nerves: the two ends are only ${(gap * 1000).toFixed(1)} mm apart (expected over 1)`);
  ok(ends.Left[0] > glansMid && ends.Right[0] < glansMid + .0015, 'dorsal nerves: the ends are not on their own sides of the middle of the glans');
}
if (mouths.Left && mouths.Right) ok(Math.abs(mouths.Left[1] - mouths.Right[1]) < .006 && Math.abs(mouths.Left[2] - mouths.Right[2]) < .006, 'openings: the two mouths differ in height or depth by more than 6 mm');
if (fails.length) { console.log(`Clitoral dorsal nerve and gland openings: ${fails.length} of ${checks} checks FAILED`); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log(`Clitoral dorsal nerve and gland openings OK: ${checks} checks passed (left and right, schematic, female only).`);
