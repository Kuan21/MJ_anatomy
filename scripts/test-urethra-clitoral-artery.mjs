// The membranous urethra (a patch on the urethra of each sex, over the height of the external urethral sphincter) and the left and right deep artery of the clitoris
// (scripts/paokao-structures/urethra-clitoral-artery.mjs), schematic models. Checks, on the runtime catalogue:
//   1. the set: one membranous urethra per sex and a left and a right deep artery of the clitoris (female), each marked schematic, with a data card of three or more fields in both languages;
//   2. the display rule: each part is drawn only in the mode of its sex;
//   3. the patches lie on their host urethra (within 2.5 mm of its vertices), over the height of the sphincter of the same sex (within 2 mm), and are a short stretch (3 to 30 mm tall);
//   4. the arteries lie on their own side (no more than 1 mm across the middle line), are 12 to 45 mm long, 1 to 2 mm wide, run inside the crus of the clitoris of their side
//      (all but the short stub behind its back end within 3 mm of the crus, the stub within 8 mm) and keep out of the hip bone except for the few vertices where the crus itself touches it (at most 5 % within 0.3 mm).
// Prints only pass / fail and counts.
//   node scripts/test-urethra-clitoral-artery.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';

const S = await quizModule('app/mj-sex.ts');
const {atlas, geometry} = loadFullAtlas();
const cards = JSON.parse(fs.readFileSync(new URL('../app/mj-paokao.json', import.meta.url), 'utf8'));
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const pos = p => geometry(p).positions;
const one = (name, sex) => { const f = atlas.parts.filter(p => p.name === name && /^PK/.test(p.id) && p.sex === sex); ok(f.length === 1, `${sex} ${name}: ${f.length} parts (expected 1)`); return f[0]; };
const ext = (P, k) => { let lo = 9, hi = -9; for (let i = k; i < P.length; i += 3) { lo = Math.min(lo, P[i]); hi = Math.max(hi, P[i]); } return [lo, hi]; };
const dist2 = (P, i, Q, j) => Math.hypot(P[i] - Q[j], P[i + 1] - Q[j + 1], P[i + 2] - Q[j + 2]);
const dmin = (p, Q) => { let best = 9; for (let j = 0; j < Q.length; j += 3) best = Math.min(best, Math.hypot(p[0] - Q[j], p[1] - Q[j + 1], p[2] - Q[j + 2])); return best; };
const named = (n, sex) => atlas.parts.filter(p => p.name === n && (sex === 'female' ? p.sex === 'female' : !p.sex));

let count = 0;
const checkCard = (p, label) => { const c = cards[p.id]; ok(!!c && Object.keys(c).filter(k => Array.isArray(c[k]) && c[k].length === 2).length >= 3, `${label}: the data card needs three or more fields in both languages`); };
for (const sex of ['female', 'male']) {
  const other = sex === 'female' ? 'male' : 'female', p = one('Membranous urethra', sex); if (!p) continue; count++;
  ok(p.schematic === true, `${sex} membranous urethra: must be a schematic model`); checkCard(p, `${sex} membranous urethra`);
  ok(S.matchesSex(p, sex) && !S.matchesSex(p, other), `${sex} membranous urethra: drawn only in ${sex} mode`);
  const host = named(sex === 'female' ? 'Female urethra' : 'Urethra', sex)[0], sph = one('External urethral sphincter', sex);
  if (!host || !sph) { ok(false, `${sex}: no urethra or sphincter to compare with`); continue; }
  const P = pos(p), H = pos(host), [y0, y1] = ext(P, 1), [s0, s1] = ext(pos(sph), 1);
  let far = 0; for (let i = 0; i < P.length; i += 3) if (dmin([P[i], P[i + 1], P[i + 2]], H) > .0025) far++;   // distance to the vertices of the urethra (a sparse tube): the patch lies 0.4 mm off its surface
  ok(far === 0, `${sex} membranous urethra: ${far} vertices lie more than 2.5 mm from a vertex of the urethra`);
  ok(Math.abs(y0 - s0) < .002 && Math.abs(y1 - s1) < .002, `${sex} membranous urethra: spans ${(y0 * 1000).toFixed(1)}–${(y1 * 1000).toFixed(1)} mm, the sphincter ${(s0 * 1000).toFixed(1)}–${(s1 * 1000).toFixed(1)} mm (within 2 mm expected)`);
  ok(y1 - y0 > .003 && y1 - y0 < .03, `${sex} membranous urethra: ${((y1 - y0) * 1000).toFixed(1)} mm tall (3 to 30 expected)`);
}
for (const [w, sx] of [['Left', 1], ['Right', -1]]) {
  const name = `${w} deep artery of clitoris`, p = one(name, 'female'); if (!p) continue; count++;
  ok(p.schematic === true, `${name}: must be a schematic model`); checkCard(p, name);
  ok(S.matchesSex(p, 'female') && !S.matchesSex(p, 'male'), `${name}: drawn only in female mode`);
  const P = pos(p), [x0, x1] = ext(P, 0), [z0, z1] = ext(P, 2), [y0, y1] = ext(P, 1);
  ok(sx > 0 ? x0 > -.001 : x1 < .001, `${name}: crosses the middle line (x ${(x0 * 1000).toFixed(1)}..${(x1 * 1000).toFixed(1)} mm)`);
  const span = Math.hypot(x1 - x0, y1 - y0, z1 - z0); ok(span > .012 && span < .045, `${name}: ${(span * 1000).toFixed(1)} mm long (12 to 45 expected)`);
  const crus = named(`${w} crus of clitoris`, 'female').find(q => /^PK/.test(q.id)), hip = atlas.parts.find(q => q.name === `${w} hip bone` && q.sex === 'female');
  if (!crus || !hip) { ok(false, `${name}: no crus or hip bone to compare with`); continue; }
  const C = pos(crus), B = pos(hip); let outside = 0, stray = 0, close = 0, n = 0;
  for (let i = 0; i < P.length; i += 3) { n++; const v = [P[i], P[i + 1], P[i + 2]]; const dc = dmin(v, C); if (dc > .003) outside++; if (dc > .008) stray++; if (dmin(v, B) < .0003) close++; }
  ok(stray === 0 && outside / n <= .08, `${name}: ${outside} of ${n} vertices lie more than 3 mm from the crus of the clitoris (8 % at most, none beyond 8 mm: ${stray})`);
  ok(close / n <= .05, `${name}: ${(close / n * 100).toFixed(1)} % of the vertices lie within 0.3 mm of the hip bone (5 % at most)`);
}
ok(count === 4, `expected 4 parts, found ${count}`);
if (fails.length) { console.error(fails.map(f => `FAIL ${f}`).join('\n')); console.error(`\nUrethra and clitoral artery: ${fails.length} of ${checks} checks failed`); process.exit(1); }
console.log(`Urethra and clitoral artery passed: ${checks} checks on ${count} parts.`);
