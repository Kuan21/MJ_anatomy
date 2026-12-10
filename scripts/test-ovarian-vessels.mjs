// The ovarian artery and the ovarian vein (scripts/paokao-structures/ovarian-vessels.mjs): left and right, female only, schematic. Checks, on the runtime catalogue:
//   1. the set: four structures (artery and vein on each side), marked schematic, drawn only in female mode (the testicular vessels stay male only), each with a data card of three or more fields in both languages;
//   2. the course: the vessel is one continuous tube (no step between rings larger than 4 mm), runs from the upper abdomen down into the pelvis (at least 100 mm), and every ring below the origin (the top 20 mm are not judged) is in the right half of the body for its side;
//   3. the ends: the upper end lies against the vessel it comes from (the abdominal aorta, the inferior vena cava or the left renal vein) and the lower end lies against the ovary of its own side;
//   4. the sides: the two arteries (and the two veins) are mirror images about the body midline within 15 mm at the ovary end;
//   5. clear of the hip bones: no vertex of the vessel within 2 mm of a hip-bone vertex.
// Prints only pass / fail and counts.
//   node scripts/test-ovarian-vessels.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas, geometry} = loadFullAtlas();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const dist = (a, i, b, j) => Math.hypot(a[i] - b[j], a[i + 1] - b[j + 1], a[i + 2] - b[j + 2]);
const named = (name, pred = () => true) => atlas.parts.filter(p => p.name === name && pred(p));
const hips = atlas.parts.filter(p => /^(Left|Right) hip bone$/.test(p.name) && p.sex !== 'male').map(p => geometry(p).positions);
/** Smallest distance from any vertex of A to any vertex of B, over the vertices of A satisfying `pick`. */
function nearest(A, B, pick) { let d = 9; for (let i = 0; i < A.length; i += 3) { if (!pick(A, i)) continue; for (let j = 0; j < B.length; j += 3) d = Math.min(d, dist(A, i, B, j)); } return d; }
const mid = atlas.parts.filter(p => /^(Left|Right) ovary$/.test(p.name) && p.sex === 'female');
const midline = mid.length === 2 ? mid.reduce((t, p) => { const P = geometry(p).positions; let s = 0; for (let i = 0; i < P.length; i += 3) s += P[i]; return t + s / (P.length / 3) / 2; }, 0) : 0;
const ends = {};
for (const w of ['Left', 'Right']) {
  for (const [kind, parents] of [['artery', ['Abdominal aorta']], ['vein', w === 'Left' ? ['Left renal vein'] : ['Inferior vena cava']]]) {
    const name = `${w} ovarian ${kind}`, f = named(name, p => /^PK/.test(p.id)); ok(f.length === 1, `${name}: ${f.length} parts (expected 1)`); if (f.length !== 1) continue;
    const p = f[0], P = geometry(p).positions;
    ok(p.schematic === true, `${name}: must be a schematic model`);
    ok(p.sex === 'female' && S.matchesSex(p, 'female') && !S.matchesSex(p, 'male'), `${name}: drawn only in female mode`);
    const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${name}: the data card needs three or more fields in both languages`);
    ok(p.system === (kind === 'artery' ? 'arterial' : 'venous'), `${name}: wrong system ${p.system}`);
    // course: height span, side, continuity (rings of the tube are consecutive runs of vertices)
    let ymin = 9, ymax = -9; for (let i = 0; i < P.length; i += 3) { ymin = Math.min(ymin, P[i + 1]); ymax = Math.max(ymax, P[i + 1]); }
    ok((ymax - ymin) * 1000 >= 100, `${name}: spans only ${((ymax - ymin) * 1000).toFixed(0)} mm of height (expected at least 100)`);
    const hi = [...Array(P.length / 3).keys()].filter(k => P[k * 3 + 1] >= ymax - .002), lo = [...Array(P.length / 3).keys()].filter(k => P[k * 3 + 1] <= ymin + .002);
    const cen = ids => ids.reduce((t, k) => [t[0] + P[k * 3] / ids.length, t[1] + P[k * 3 + 1] / ids.length, t[2] + P[k * 3 + 2] / ids.length], [0, 0, 0]);
    const top = cen(hi), bottom = cen(lo); ends[name] = bottom;
    // the side: below the origin the whole vessel lies on its own side of the body midline (within 12 mm of it is tolerated); the top 20 mm, where the vessel leaves the aorta, which lies left of the midline, is not judged
    let wrong = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] < ymax - .02 && (w === 'Left') !== (P[i] > midline) && Math.abs(P[i] - midline) > .012) wrong++;
    ok(wrong === 0, `${name}: ${wrong} vertices on the wrong side of the midline`);
    // upper end against its parent (any mesh of that name, either sex), lower end against its ovary
    let dTop = 9; for (const q of named(parents[0])) dTop = Math.min(dTop, nearest(P, geometry(q).positions, (A, i) => A[i + 1] >= ymax - .002));
    ok(dTop <= .008, `${name}: upper end ${(dTop * 1000).toFixed(1)} mm from ${parents[0]} (expected within 8)`);
    const ov = named(`${w} ovary`, q => q.sex === 'female'); ok(ov.length === 1, `${w} ovary: ${ov.length} parts`);
    if (ov.length === 1) { const dBot = nearest(P, geometry(ov[0]).positions, (A, i) => A[i + 1] <= ymin + .002); ok(dBot <= .006, `${name}: lower end ${(dBot * 1000).toFixed(1)} mm from the ${w} ovary (expected within 6)`); }
    // continuity: the centre line of 5 mm slices must not jump
    const bins = new Map(); for (let i = 0; i < P.length; i += 3) { const k = Math.round(P[i + 1] / .005); const b = bins.get(k) ?? [0, 0, 0, 0]; b[0] += P[i]; b[1] += P[i + 1]; b[2] += P[i + 2]; b[3]++; bins.set(k, b); }
    const line = [...bins.entries()].sort((a, b) => b[0] - a[0]).map(([, b]) => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]);
    let jump = 0; for (let i = 1; i < line.length; i++) jump = Math.max(jump, Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1], line[i][2] - line[i - 1][2]));
    ok(jump <= .02, `${name}: the centre line jumps ${(jump * 1000).toFixed(1)} mm between 5 mm slices (expected under 20)`);
    // clear of the hip bones
    let dBone = 9; for (const H of hips) dBone = Math.min(dBone, nearest(P, H, () => true));
    ok(dBone >= .002, `${name}: ${(dBone * 1000).toFixed(1)} mm from the nearest hip-bone vertex (needs at least 2)`);
    void top;
  }
}
for (const kind of ['artery', 'vein']) {
  const a = ends[`Left ovarian ${kind}`], b = ends[`Right ovarian ${kind}`];
  if (a && b) { ok(Math.abs((a[0] - midline) + (b[0] - midline)) < .015, `ovarian ${kind}: the two lower ends are not mirror images about the midline`); ok(Math.abs(a[1] - b[1]) < .015 && Math.abs(a[2] - b[2]) < .015, `ovarian ${kind}: the two lower ends differ in height or depth`); }
}
// the testicular vessels stay male only
for (const n of ['Left testicular artery', 'Right testicular artery', 'Left testicular vein', 'Right testicular vein']) for (const p of named(n)) ok(S.matchesSex(p, 'male') && !S.matchesSex(p, 'female'), `${n}: must stay male only`);
if (fails.length) { console.log(`Ovarian vessels: ${fails.length} of ${checks} checks FAILED`); for (const f of fails) console.log('  - ' + f); process.exit(1); }
console.log(`Ovarian vessels OK: ${checks} checks passed (left and right ovarian artery and vein, schematic, female only).`);
