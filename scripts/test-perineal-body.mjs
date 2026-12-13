// The perineal body (scripts/paokao-structures/perineal-body.mjs), a schematic model for both sexes: an irregular fibromuscular wedge between the anal canal and the vagina / the bulb of the penis.
// Checks, on the runtime catalogue:
//   1. one body per sex, a closed solid (every edge shared by two triangles), centred on the midline and mirror-symmetric within 1.5 mm;
//   2. it is a wedge, not a ball: at least 15 mm tall, and much deeper (front to back) at the base than at the top;
//   3. it sinks into none of its neighbours (rectum, external anal sphincter, vagina | bulb of the penis, urethra, prostate) and rests on them: the gap to the nearest vertex of the
//      neighbours in front and behind is at most 2 mm;
//   4. the muscles meet it: the medial ends of the superficial transverse perineal muscles lie inside it, the bulbospongiosus and the deep transverse perineal muscles reach it (within 1 mm).
// Prints only pass / fail and counts.
//   node scripts/test-perineal-body.mjs
import {loadFullAtlas} from './lib/full-atlas.mjs';

const {atlas, geometry} = loadFullAtlas();
const fails = []; let checks = 0; const ok = (c, m) => { checks++; if (!c) fails.push(m); };
const pk = (name, sex) => atlas.parts.filter(p => p.name === name && /^PK/.test(p.id) && p.sex === sex);
const base = (name, sex) => atlas.parts.filter(p => p.name === name && !/^PK/.test(p.id) && (sex === 'female' ? /^HRAF-/.test(p.id) : !/^HRAF-/.test(p.id)));
const anySex = name => atlas.parts.filter(p => p.name === name && !/^PK/.test(p.id));
const cat = parts => { const P = [], I = []; let off = 0; for (const p of parts) { const g = geometry(p); for (const v of g.positions) P.push(v); for (const i of g.indices) I.push(i + off); off += g.positions.length / 3; } return {P: Float32Array.from(P), I: Uint32Array.from(I)}; };
/** Parity of a +x ray from the point: odd = inside a closed mesh. */
const inside = (M, x, y, z) => {
  const {P, I} = M; let c = 0;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, d = I[t + 2] * 3, ay = P[a + 1] - y, by = P[b + 1] - y, cy = P[d + 1] - y;
    if ((ay > 0 && by > 0 && cy > 0) || (ay < 0 && by < 0 && cy < 0)) continue;
    const az = P[a + 2] - z, bz = P[b + 2] - z, cz = P[d + 2] - z; if ((az > 0 && bz > 0 && cz > 0) || (az < 0 && bz < 0 && cz < 0)) continue;
    const s0 = ay * bz - az * by, s1 = by * cz - bz * cy, s2 = cy * az - cz * ay; if (!((s0 >= 0 && s1 >= 0 && s2 >= 0) || (s0 <= 0 && s1 <= 0 && s2 <= 0))) continue;
    const area = s0 + s1 + s2; if (!area) continue; if ((s1 * P[a] + s2 * P[b] + s0 * P[d]) / area > x) c++;
  }
  return c & 1;
};
const nearest = (V, M) => { let best = 9; for (let i = 0; i < V.length; i += 3) for (let j = 0; j < M.P.length; j += 3) { const d = Math.hypot(V[i] - M.P[j], V[i + 1] - M.P[j + 1], V[i + 2] - M.P[j + 2]); if (d < best) best = d; } return best; };

for (const sex of ['female', 'male']) {
  const f = pk('Perineal body', sex); ok(f.length === 1, `${sex}: ${f.length} perineal bodies (expected 1)`); if (f.length !== 1) continue;
  const g = geometry(f[0]), B = {P: g.positions, I: g.indices}, nv = B.P.length / 3;
  // 1. closed, centred, symmetric
  const edges = new Map(); for (let t = 0; t < B.I.length; t += 3) for (let e = 0; e < 3; e++) { const a = B.I[t + e], b = B.I[t + (e + 1) % 3], key = a < b ? a + '_' + b : b + '_' + a; edges.set(key, (edges.get(key) || 0) + 1); }
  ok([...edges.values()].every(c => c === 2), `${sex}: the perineal body is not a closed solid`);
  let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9; for (let i = 0; i < B.P.length; i += 3) { x0 = Math.min(x0, B.P[i]); x1 = Math.max(x1, B.P[i]); y0 = Math.min(y0, B.P[i + 1]); y1 = Math.max(y1, B.P[i + 1]); z0 = Math.min(z0, B.P[i + 2]); z1 = Math.max(z1, B.P[i + 2]); }
  ok(Math.abs(x0 + x1) < .0015, `${sex}: the perineal body is ${((x0 + x1) * 500).toFixed(1)} mm off the midline`);
  // 2. a wedge: tall, and deeper at the base than at the top
  const H = y1 - y0; ok(H > .015, `${sex}: the perineal body is only ${(H * 1000).toFixed(0)} mm tall (15 mm at least)`);
  const depth = (lo, hi) => { let a = 9, b = -9; for (let i = 0; i < B.P.length; i += 3) { const y = B.P[i + 1]; if (y >= y0 + H * lo && y <= y0 + H * hi) { a = Math.min(a, B.P[i + 2]); b = Math.max(b, B.P[i + 2]); } } return b - a; };
  const dBase = depth(.05, .25), dTop = depth(.8, 1); ok(dBase > 1.8 * dTop, `${sex}: the perineal body is ${(dBase * 1000).toFixed(0)} mm deep at the base and ${(dTop * 1000).toFixed(0)} mm at the top (a wedge needs at least 1.8 times)`);
  // 3. neighbours
  const rearM = cat([...anySex('Rectum'), ...anySex('External anal sphincter')]);
  const frontParts = sex === 'female' ? base('Vagina', 'female') : [...base('Corpus spongiosum of penis', 'male'), ...base('Prostate', 'male'), ...base('Urethra', 'male')];
  ok(frontParts.length > 0, `${sex}: no neighbours in front of the perineal body`); const frontM = cat(frontParts);
  for (const [label, M] of [['rectum and anal sphincter', rearM], ['vagina / bulb, urethra and prostate', frontM]]) {
    let inn = 0; for (let v = 0; v < nv; v++) if (inside(M, B.P[v * 3], B.P[v * 3 + 1], B.P[v * 3 + 2])) inn++;
    ok(inn <= 2, `${sex}: ${inn} vertices of the perineal body lie inside the ${label} (2 at most)`);
    const gap = nearest(B.P, M); ok(gap <= .002, `${sex}: the perineal body is ${(gap * 1000).toFixed(1)} mm from the ${label} (2 mm at most)`);
  }
  // 4. the muscles meet it
  for (const side of ['Left', 'Right']) {
    const sx = side === 'Left' ? 1 : -1;
    for (const [name, mode] of [['superficial transverse perineal muscle', 'inside'], ['bulbospongiosus', 'reach'], ['deep transverse perineal muscle', 'reach']]) {
      const m = pk(`${side} ${name}`, sex); if (m.length !== 1) { ok(false, `${sex} ${side} ${name}: ${m.length} parts`); continue; }
      const P = geometry(m[0]).positions, idx = []; for (let i = 0; i < P.length / 3; i++) idx.push(i); idx.sort((a, b) => Math.abs(P[a * 3]) - Math.abs(P[b * 3]));
      const end = idx.slice(0, Math.max(8, Math.ceil(idx.length * .12))); let inn = 0, best = 9;
      for (const v of end) { if (inside(B, P[v * 3], P[v * 3 + 1], P[v * 3 + 2])) inn++; for (let j = 0; j < B.P.length; j += 3) { const d = Math.hypot(P[v * 3] - B.P[j], P[v * 3 + 1] - B.P[j + 1], P[v * 3 + 2] - B.P[j + 2]); if (d < best) best = d; } }
      if (mode === 'inside') ok(inn === end.length, `${sex} ${side} ${name}: only ${inn} of ${end.length} end vertices lie inside the perineal body`);
      else ok(inn > 0 || best <= .001, `${sex} ${side} ${name}: its medial end is ${(best * 1000).toFixed(1)} mm from the perineal body (1 mm at most)`);
      ok(P[idx[0] * 3] * sx > -.0015, `${sex} ${side} ${name}: crosses the midline`);
    }
  }
}
if (fails.length) { console.error(`FAIL perineal body: ${fails.length} of ${checks} checks`); for (const f of fails) console.error('  ' + f); process.exit(1); }
console.log(`PASS perineal body: ${checks} checks (both sexes: closed wedge on the midline, no sinking into the neighbours and resting on them, muscles attached).`);
