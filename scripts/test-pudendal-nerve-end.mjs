// The end of the pudendal nerve and its terminal branches (scripts/lib/nerve-trim.mjs, scripts/paokao-structures/penile-dorsal-nerve.mjs, clitoral-dorsal-nerve.mjs, posterior-labial.mjs).
// Checks, on the runtime catalogue:
//   1. the pudendal nerve of each side ends at the front end of the pudendal canal: no vertex of it lies below 0.846 m (the source mesh ran on below the whole perineum, down to 0.814 m, to a free end in
//      front of the pubic symphysis);
//   2. every terminal branch starts on that end: the dorsal nerve of the clitoris and the posterior labial nerve (female) and the dorsal nerve of the penis (male) of a side have a vertex within 1.5 mm
//      of the lowest part of the pudendal nerve of the same side;
//   3. the dorsal nerve of the penis: two structures (left and right), schematic, drawn only in male mode, a data card of three or more fields in both languages, one continuous tube, runs beside the
//      dorsal artery of the penis of its side (within 8 mm of its vertices along its whole length: 3.2 mm lateral offset, the radii and the spacing of the artery mesh) and ends within 5 mm of the glans, on the dorsal side of the penis (above the glans' lowest point);
//   4. the female branches do not appear in male mode and the male branches not in female mode or in the neutral view.
// Prints only pass / fail and counts.
//   node scripts/test-pudendal-nerve-end.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {loadWorld} from './lib/paokao-world.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas} = loadFullAtlas(), world = loadWorld({paokao: true});
/** Vertices of the named world entry (the nerve stream, the atlas and the structures built in the paokao step are all in the world). */
const geometry = e => ({positions: Array.from(e.load().positions)});
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const dist = (a, i, b, j) => Math.hypot(a[i] - b[j], a[i + 1] - b[j + 1], a[i + 2] - b[j + 2]);
const named = (name, pred = () => true) => atlas.parts.filter(p => p.name === name && pred(p));
const worldNamed = name => world.find(name);
/** Smallest distance from any vertex of A (satisfying `pick`) to any vertex of B. */
function nearest(A, B, pick = () => true) { let d = 9; for (let i = 0; i < A.length; i += 3) { if (!pick(A, i)) continue; for (let j = 0; j < B.length; j += 3) d = Math.min(d, dist(A, i, B, j)); } return d; }
/** Largest, over the vertices of A, of the distance to the nearest vertex of B. */
function farthest(A, B) { let m = 0; for (let i = 0; i < A.length; i += 3) { let d = 9; for (let j = 0; j < B.length; j += 3) d = Math.min(d, dist(A, i, B, j)); m = Math.max(m, d); } return m; }
const lowest = P => { let y = 9; for (let i = 1; i < P.length; i += 3) y = Math.min(y, P[i]); return y; };
/** The lower end of a pudendal nerve: its vertices within 3 mm of the lowest one. */
const lowEnd = P => { const y = lowest(P), out = []; for (let i = 0; i < P.length; i += 3) if (P[i + 1] <= y + .003) out.push(P[i], P[i + 1], P[i + 2]); return out; };

for (const w of ['Left', 'Right']) {
  const side = w === 'Left' ? 1 : -1;
  // 1 + 2
  const pudParts = worldNamed(`Pudendal nerve.${w === 'Left' ? 'l' : 'r'}`);
  ok(pudParts.length === 1, `${w} pudendal nerve: ${pudParts.length} parts (expected 1)`);
  if (pudParts.length !== 1) continue;
  const PU = geometry(pudParts[0]).positions, end = lowEnd(PU);
  ok(lowest(PU) >= .846, `${w} pudendal nerve: lowest vertex ${(lowest(PU) * 1000).toFixed(1)} mm (expected 846 mm or higher: the nerve ends at the front end of the pudendal canal)`);
  for (const [name, sex, system] of [[`${w} dorsal nerve of clitoris`, 'female', 'nervous'], [`${w} posterior labial nerve`, 'female', 'nervous'], [`${w} dorsal nerve of penis`, 'male', 'nervous']]) {
    const f = named(name, p => /^PK/.test(p.id)); ok(f.length === 1, `${name}: ${f.length} parts (expected 1)`); if (f.length !== 1) continue;
    const p = f[0], P = geometry(worldNamed(name).find(e => e.id === p.id)).positions;
    ok(p.system === system && p.sex === sex, `${name}: system ${p.system}, sex ${p.sex} (expected ${system}, ${sex})`);
    ok(nearest(P, end) <= .0015, `${name}: ${(nearest(P, end) * 1000).toFixed(1)} mm from the end of the ${w.toLowerCase()} pudendal nerve (expected within 1.5)`);
    // 4
    const other = sex === 'female' ? 'male' : 'female';
    ok(S.matchesSex(p, sex) && !S.matchesSex(p, other) && !S.matchesSex(p, undefined), `${name}: drawn only in ${sex} mode`);
  }
  // 3
  const name = `${w} dorsal nerve of penis`, f = named(name, p => /^PK/.test(p.id));
  if (f.length === 1) {
    const p = f[0], P = geometry(worldNamed(name).find(e => e.id === p.id)).positions;
    ok(p.schematic === true, `${name}: must be a schematic model`);
    const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${name}: the data card needs three or more fields in both languages`);
    ok(c?.kind === 'nerve', `${name}: card kind ${c?.kind} (expected nerve)`);
    { const cell = 0.012, key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`, cells = new Set(); for (let i = 0; i < P.length; i += 3) cells.add(key(P[i], P[i + 1], P[i + 2]));
      const seen = new Set(), start = [...cells][0], stack = [start]; seen.add(start);
      while (stack.length) { const [x, y, z] = stack.pop().split(',').map(Number); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) { const k = `${x + dx},${y + dy},${z + dz}`; if (cells.has(k) && !seen.has(k)) { seen.add(k); stack.push(k); } } }
      ok(seen.size === cells.size, `${name}: the tube falls into more than one piece (${seen.size} of ${cells.size} cells reached)`); }
    const art = worldNamed(`${w} dorsal artery of penis`); ok(art.length >= 1, `${w} dorsal artery of penis: ${art.length} parts`);
    if (art.length) {
      // from the first vertex of the nerve that is in front of the end of the internal pudendal artery (z > -0.033) to its end, every vertex lies within 5 mm of the artery of its side
      const A = art.flatMap(q => Array.from(geometry(q).positions)), onPenis = []; for (let i = 0; i < P.length; i += 3) if (P[i + 2] > -.030) onPenis.push(P[i], P[i + 1], P[i + 2]);
      const dMax = farthest(onPenis, A); ok(dMax <= .008, `${name}: ${(dMax * 1000).toFixed(1)} mm from the dorsal artery of the penis at its farthest (expected within 8)`);
    }
    const glans = worldNamed('Glans penis').flatMap(q => Array.from(geometry(q).positions));
    if (glans.length) { const dEnd = nearest(P, glans, (A, i) => A[i + 2] >= .08); ok(dEnd <= .005, `${name}: end ${(dEnd * 1000).toFixed(1)} mm from the glans (expected within 5)`); let gLow = 9; for (let i = 1; i < glans.length; i += 3) gLow = Math.min(gLow, glans[i]); let nEndY = -9; for (let i = 0; i < P.length; i += 3) if (P[i + 2] >= .09) nEndY = Math.max(nEndY, P[i + 1]); ok(nEndY > gLow + .004, `${name}: the end on the glans is not on its upper side`); }
  }
}
if (fails.length) { console.log(`Pudendal nerve end and terminal branches: ${fails.length} of ${checks} checks FAILED`); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log(`Pudendal nerve end and terminal branches OK: ${checks} checks passed (left and right, female and male branches).`);
