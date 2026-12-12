// The bulbourethral glands (scripts/paokao-structures/bulbourethral-glands.mjs): one schematic ovoid on each side of the membranous urethra, male only. Checks, on the runtime catalogue:
//   1. the set: a left and a right gland, marked schematic, drawn only in male mode, each with a data card of three or more fields in both languages;
//   2. the size: pea-sized (longest side 5 to 12 mm);
//   3. the place: inside the box of the male external urethral sphincter widened by 8 mm, on opposite sides of its axis at equal distances (within 1 mm), at the same height and depth;
//   4. clear of the hip bones: the gland lies between the pubic rami, so the bone is close by, but the surface of the gland (centre distance minus its largest radius) must stay at least 4 mm from the nearest hip-bone vertex.
// Prints only pass / fail and counts.
//   node scripts/test-bulbourethral-glands.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas, geometry} = loadFullAtlas();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const box = P => { const lo = [9, 9, 9], hi = [-9, -9, -9]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); } return {lo, hi, c: lo.map((v, k) => (v + hi[k]) / 2)}; };
const one = (name, sex) => { const f = atlas.parts.filter(p => p.name === name && /^PK/.test(p.id) && p.sex === sex); ok(f.length === 1, `${name}: ${f.length} parts (expected 1)`); return f[0]; };
const sph = one('External urethral sphincter', 'male');
const sb = sph ? box(geometry(sph).positions) : null, axis = sb ? (sb.lo[0] + sb.hi[0]) / 2 : 0;
const hips = atlas.parts.filter(p => /^(Left|Right) hip bone$/.test(p.name) && p.sex !== 'female').map(p => geometry(p).positions);
const glands = {};
for (const w of ['Left', 'Right']) {
  const p = one(`${w} bulbourethral gland`, 'male'); if (!p) continue; glands[w] = p;
  ok(p.schematic === true, `${w} bulbourethral gland: must be a schematic model`);
  const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${w} bulbourethral gland: the data card needs three or more fields in both languages`);
  ok(S.matchesSex(p, 'male') && !S.matchesSex(p, 'female'), `${w} bulbourethral gland: drawn only in male mode`);
  const g = box(geometry(p).positions), size = Math.max(...g.hi.map((v, k) => v - g.lo[k])) * 1000;
  ok(size >= 5 && size <= 12, `${w} bulbourethral gland: longest side ${size.toFixed(1)} mm (expected 5 to 12)`);
  if (sb) for (let k = 0; k < 3; k++) ok(g.c[k] >= sb.lo[k] - .008 && g.c[k] <= sb.hi[k] + .008, `${w} bulbourethral gland: centre outside the sphincter box on axis ${k}`);
  ok((w === 'Left') === (g.c[0] > axis), `${w} bulbourethral gland: on the wrong side of the sphincter axis`);
  let dmin = 9; for (const H of hips) for (let i = 0; i < H.length; i += 3) dmin = Math.min(dmin, Math.hypot(H[i] - g.c[0], H[i + 1] - g.c[1], H[i + 2] - g.c[2]));
  const gap = dmin - Math.max(...g.hi.map((v, k) => (v - g.lo[k]) / 2)); ok(gap >= .004, `${w} bulbourethral gland: ${(gap * 1000).toFixed(1)} mm between its surface and the hip bone (needs at least 4)`);
}
if (glands.Left && glands.Right) {
  const a = box(geometry(glands.Left).positions).c, b = box(geometry(glands.Right).positions).c;
  ok(Math.abs((a[0] - axis) + (b[0] - axis)) < .001, 'the two glands are not at equal distances from the sphincter axis');
  ok(Math.abs(a[1] - b[1]) < .001 && Math.abs(a[2] - b[2]) < .001, 'the two glands are not at the same height and depth');
}
if (fails.length) { console.log(`Bulbourethral glands: ${fails.length} of ${checks} checks FAILED`); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log(`Bulbourethral glands OK: ${checks} checks passed (two schematic male glands beside the membranous urethra).`);
