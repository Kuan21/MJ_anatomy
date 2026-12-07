// The membranous urethra (scripts/paokao-structures/membranous-urethra.mjs): one patch on the urethra of each sex, over the height of the external urethral sphincter of that sex, schematic. Checks,
// on the runtime catalogue:
//   1. the set: one membranous urethra per sex, marked schematic, with a data card of three or more fields in both languages;
//   2. the display rule: each part is drawn only in the mode of its sex;
//   3. the patch lies on its host urethra (within 2.5 mm of its vertices; the urethra is a sparse tube), over the height of the sphincter of the same sex (within 2 mm), and is a short stretch (3 to 30 mm tall).
// Prints only pass / fail and counts.
//   node scripts/test-membranous-urethra.mjs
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
ok(count === 2, `expected 2 parts, found ${count}`);
if (fails.length) { console.error(fails.map(f => `FAIL ${f}`).join('\n')); console.error(`\nMembranous urethra: ${fails.length} of ${checks} checks failed`); process.exit(1); }
console.log(`Membranous urethra passed: ${checks} checks on ${count} parts.`);
