// Posterior labial nerve, posterior labial artery and opening of the paraurethral duct (scripts/paokao-structures/posterior-labial.mjs, paraurethral-openings.mjs): left and right, female only, schematic.
// Checks, on the runtime catalogue:
//   1. the set: six structures, marked schematic, drawn only in female mode, each with a data card of three or more fields in both languages, right system and kind;
//   2. each is one continuous tube (its vertices form one connected piece at 12 mm cells; the stored mesh is simplified);
//   3. the nerve runs beside the internal pudendal artery of its side (within 5 mm) and ends within 8 mm of the bulb of the vestibule of its side; the artery starts on the internal pudendal artery
//      (within 2 mm) and ends within 8 mm of the bulb; the nerve and the artery of one side stay apart by more than 1 mm at the end;
//   4. the opening starts and ends within 3 mm of the female urethra, its mouth lies lower than its start, and the two mouths lie on their own sides of the urethra;
//   5. none appears in male mode. (Penetration into the hip bone is the job of check-stability.)
// Prints only pass / fail and counts.
//   node scripts/test-posterior-labial-paraurethral.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas, geometry} = loadFullAtlas();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const dist = (a, i, b, j) => Math.hypot(a[i] - b[j], a[i + 1] - b[j + 1], a[i + 2] - b[j + 2]);
const named = (name, pred = () => true) => atlas.parts.filter(p => p.name === name && pred(p));
function nearest(A, B, pick = () => true) { let d = 9; for (let i = 0; i < A.length; i += 3) { if (!pick(A, i)) continue; for (let j = 0; j < B.length; j += 3) d = Math.min(d, dist(A, i, B, j)); } return d; }
const mean = (P, k) => { let s = 0; for (let i = 0; i < P.length; i += 3) s += P[i + k]; return s / (P.length / 3); };
const tubes = {};

for (const w of ['Left', 'Right']) {
  for (const [name, system, kind] of [[`${w} posterior labial nerve`, 'nervous', 'nerve'], [`${w} posterior labial artery`, 'arterial', 'artery'], [`${w} opening of paraurethral duct`, 'reproductive', 'duct']]) {
    const f = named(name, p => /^PK/.test(p.id)); ok(f.length === 1, `${name}: ${f.length} parts (expected 1)`); if (f.length !== 1) continue;
    const p = f[0], P = geometry(p).positions; tubes[name] = P;
    ok(p.schematic === true, `${name}: must be a schematic model`);
    ok(p.sex === 'female' && S.matchesSex(p, 'female') && !S.matchesSex(p, 'male'), `${name}: drawn only in female mode`);
    const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${name}: the data card needs three or more fields in both languages`);
    ok(p.system === system, `${name}: wrong system ${p.system}`);
    ok(c?.kind === kind, `${name}: card kind ${c?.kind} (expected ${kind})`);
    { const cell = 0.012, key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, cells = new Set(); for (let i = 0; i < P.length; i += 3) cells.add(key(P[i], P[i + 1], P[i + 2]));
      const seen = new Set(), start = [...cells][0]; const stack = [start]; seen.add(start);
      while (stack.length) { const [x, y, z] = stack.pop().split(',').map(Number); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const k = `${x + dx},${y + dy},${z + dz}`; if (cells.has(k) && !seen.has(k)) { seen.add(k); stack.push(k); } } }
      ok(seen.size === cells.size, `${name}: the tube falls into more than one piece (${seen.size} of ${cells.size} cells reached)`); }
    if (kind !== 'duct') {
      const art = atlas.parts.filter(q => q.name === `${w} internal pudendal artery`); ok(art.length >= 1, `${w} internal pudendal artery: ${art.length} parts`);
      let dArt = 9; for (const q of art) dArt = Math.min(dArt, nearest(P, geometry(q).positions));
      ok(dArt <= (kind === 'nerve' ? .005 : .002), `${name}: ${(dArt * 1000).toFixed(1)} mm from the internal pudendal artery`);
      const bulb = named(`${w} bulb of vestibule`, q => q.sex === 'female'); ok(bulb.length === 1, `${w} bulb of vestibule: ${bulb.length} parts`);
      if (bulb.length === 1) { const dB = nearest(P, geometry(bulb[0]).positions, (A, i) => A[i + 2] >= -.02); ok(dB <= .008, `${name}: ${(dB * 1000).toFixed(1)} mm from the bulb (expected within 8)`); }
    } else {
      const ur = named('Female urethra').map(q => geometry(q).positions); ok(ur.length > 0, 'Female urethra missing');
      let d = 9; for (const U of ur) d = Math.min(d, nearest(P, U));
      ok(d <= .003, `${name}: ${(d * 1000).toFixed(1)} mm from the female urethra (expected within 3)`);
      ok(Math.min(...Array.from({length: P.length / 3}, (_, i) => P[i * 3 + 1])) < mean(P, 1) - .002, `${name}: the mouth must lie lower than the rest of the duct`);
      const cxU = ur.length ? mean(ur[0], 0) : 0, mx = mean(P, 0);
      ok(w === 'Left' ? mx > cxU : mx < cxU, `${name}: not on its own side of the urethra`);
    }
  }
}
for (const w of ['Left', 'Right']) { const N = tubes[`${w} posterior labial nerve`], A = tubes[`${w} posterior labial artery`]; if (N && A) { const gap = nearest(N, A, (X, i) => X[i + 2] >= -.015); ok(gap > .001, `${w}: the posterior labial nerve and artery are only ${(gap * 1000).toFixed(1)} mm apart at the end (expected over 1)`); } }
if (fails.length) { console.log(`Posterior labial nerve and artery, paraurethral openings: ${fails.length} of ${checks} checks FAILED`); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log(`Posterior labial nerve and artery, paraurethral openings OK: ${checks} checks passed (left and right, schematic, female only).`);
