// The left and right deep artery of the clitoris (scripts/paokao-structures/clitoral-artery.mjs), schematic models. Checks, on the runtime catalogue:
//   1. the set: a left and a right deep artery of the clitoris (female), each marked schematic, with a data card of three or more fields in both languages, drawn only in female mode;
//   2. the artery lies on its own side (no more than 1 mm across the middle line), is 20 to 60 mm long and 1 to 2 mm wide;
//   3. it starts where the internal pudendal artery of its side ends (the end of that artery (its vertex farthest forwards) within 1.5 mm of a vertex of the tube);
//   4. from the back end of the crus of the clitoris forwards it runs inside the crus of its side (every vertex within 4 mm of the crus), and the stretch from the internal pudendal artery to the crus is short (under 25 mm);
//   5. the tube wall does not enter the hip bones (the female one and the atlas male one): no vertex more than 1.2 mm inside either, where the stability check allows 2 mm.
// Prints only pass / fail and counts.
//   node scripts/test-clitoral-artery.mjs
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {TriGrid} from './lib/stability-geom.mjs';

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
for (const [w, sx] of [['Left', 1], ['Right', -1]]) {
  const name = `${w} deep artery of clitoris`, p = one(name, 'female'); if (!p) continue; count++;
  ok(p.schematic === true, `${name}: must be a schematic model`); checkCard(p, name);
  ok(S.matchesSex(p, 'female') && !S.matchesSex(p, 'male'), `${name}: drawn only in female mode`);
  const P = pos(p), [x0, x1] = ext(P, 0), [z0, z1] = ext(P, 2), [y0, y1] = ext(P, 1);
  ok(sx > 0 ? x0 > -.001 : x1 < .001, `${name}: crosses the middle line (x ${(x0 * 1000).toFixed(1)}..${(x1 * 1000).toFixed(1)} mm)`);
  const span = Math.hypot(x1 - x0, y1 - y0, z1 - z0); ok(span > .02 && span < .06, `${name}: ${(span * 1000).toFixed(1)} mm long (20 to 60 expected)`);
  const crus = named(`${w} crus of clitoris`, 'female').find(q => /^PK/.test(q.id)), hip = atlas.parts.find(q => q.name === `${w} hip bone` && q.sex === 'female'), hipM = atlas.parts.find(q => q.name === `${w} hip bone` && !q.sex), ipa = atlas.parts.find(q => q.name === `${w} internal pudendal artery` && /^PK/.test(q.id));
  if (!crus || !hip || !hipM || !ipa) { ok(false, `${name}: no crus, hip bone or internal pudendal artery to compare with`); continue; }
  const C = pos(crus), B = pos(hip), BM = pos(hipM), I = pos(ipa), [cz0] = ext(C, 2);
  // 3. the start: the end of the internal pudendal artery is the tube vertex of it farthest along the path; the artery here starts within 1.5 mm of one of its vertices at its end
  let startGap = 9, endGap = 9; const ipaEnd = (() => { let best = null; for (let i = 0; i < I.length; i += 3) { const v = [I[i], I[i + 1], I[i + 2]]; if (!best || v[2] > best[2]) best = v; } return best; })();
  for (let i = 0; i < P.length; i += 3) startGap = Math.min(startGap, Math.hypot(P[i] - ipaEnd[0], P[i + 1] - ipaEnd[1], P[i + 2] - ipaEnd[2]));
  ok(startGap < .0015, `${name}: starts ${(startGap * 1000).toFixed(1)} mm from the end of the internal pudendal artery (1.5 mm at most)`);
  // 4. in the crus
  const grid = new TriGrid(.008); for (const [id, m] of [['f', hip], ['m', hipM]]) { const g = geometry(m); grid.add(id, g.positions, g.indices); }
  let outside = 0, linkN = 0, linkFar = 0, n = 0, close = 0;
  for (let i = 0; i < P.length; i += 3) {
    n++; const v = [P[i], P[i + 1], P[i + 2]], dc = dmin(v, C);
    if (Math.hypot(v[0] - ipaEnd[0], v[1] - ipaEnd[1], v[2] - ipaEnd[2]) < .02) { linkN++; if (dc > .025) linkFar++; } else if (dc > .004) outside++;
    { const h = grid.nearest(v[0], v[1], v[2], .008); if (h && h.d > .0012 && (v[0] - h.qx) * h.nx + (v[1] - h.qy) * h.ny + (v[2] - h.qz) * h.nz < 0) close++; }   // a wall vertex more than 1.2 mm inside a hip bone (the stability check counts 2 mm)
  }
  ok(outside === 0, `${name}: ${outside} vertices more than 2 cm along from the end of the internal pudendal artery lie more than 4 mm from the crus of the clitoris`);
  ok(linkFar === 0, `${name}: ${linkFar} vertices of the stretch from the internal pudendal artery lie more than 25 mm from the crus`);
  ok(close === 0, `${name}: ${close} of ${n} tube vertices lie more than 1.2 mm inside a hip bone`);
  void linkN;
}
ok(count === 2, `expected 2 parts, found ${count}`);
if (fails.length) { console.error(fails.map(f => `FAIL ${f}`).join('\n')); console.error(`\nClitoral artery: ${fails.length} of ${checks} checks failed`); process.exit(1); }
console.log(`Clitoral artery passed: ${checks} checks on ${count} parts.`);
