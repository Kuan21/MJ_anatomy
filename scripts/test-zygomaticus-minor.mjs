// Zygomaticus minor (user 2026-11-29, scripts/lib/facial-refine.mjs ZYG_MINOR): a short muscle, about half as long as zygomaticus major, parallel to it on its upper medial side, from the body of the
// zygomatic bone (in front of and medial to the origin of zygomaticus major) down and medially to the lateral part of the upper lip, short of the ala of the nose; outside the zygomatic bone and the
// maxilla; left and right mirror images. Reverse test: the source piece (before the reshaping) fails the length and the ala rules. Prints pass / fail and numbers only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import zlib from 'node:zlib';
import {meshOf, closest, ray} from './lib/heart-geom.mjs';
import {readBone} from './lib/facial-refine.mjs';

const dir = new URL('../public/models/facial/', import.meta.url), d = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('facial-stream.json.gz', dir))));
const verts = n => { const p = d.parts.find(q => q.name === n), c = d.chunks[p.chunk], b = fs.readFileSync(new URL('../public' + c.url, import.meta.url)), P = new Float32Array(b.buffer.slice(b.byteOffset + p.positions, b.byteOffset + p.positions + p.vertexCount * 12)); return Array.from({length: P.length / 3}, (_, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); };
const src = n => { const a = JSON.parse(fs.readFileSync(new URL('atlas.json', dir), 'utf8')), p = a.parts.find(q => q.name === n), b = fs.readFileSync(new URL('../work/facial.bin', import.meta.url)); const P = new Float32Array(b.buffer.slice(b.byteOffset + p.positions, b.byteOffset + p.positions + p.vertexCount * 12)); return Array.from({length: P.length / 3}, (_, i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]]); };
/** long axis, length and the centres of the two end slabs (4 mm), the lateral end second */
function axis(V, side) {
  const c = [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of V) { const q = p.map((x, k) => x - c[k]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += q[a] * q[b]; }
  let v = [1, 0, 0]; for (let it = 0; it < 80; it++) { const m = [0, 1, 2].map(a => C[a][0] * v[0] + C[a][1] * v[1] + C[a][2] * v[2]), l = Math.hypot(...m); v = m.map(x => x / l); }
  if (v[0] * side < 0) v = v.map(x => -x);
  const t = V.map(p => p.reduce((s, x, k) => s + (x - c[k]) * v[k], 0)), lo = Math.min(...t), hi = Math.max(...t), end = sel => { const S = V.filter((_, i) => sel(t[i])); return [0, 1, 2].map(k => S.reduce((s, p) => s + p[k], 0) / S.length); };
  return {dir: v, length: hi - lo, medial: end(x => x < lo + .004), lateral: end(x => x > hi - .004)};
}
/** largest distance (front view: x, y only) of the centres of 10 slices along the long axis from the line through the end slices, metres: how much the strap bends */
function bow(V) {
  V = V.map(p => [p[0], p[1], 0]); const c = [0, 1, 2].map(k => V.reduce((s, p) => s + p[k], 0) / V.length), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of V) { const q = p.map((x, k) => x - c[k]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += q[a] * q[b]; }
  let v = [1, 0, 0]; for (let it = 0; it < 80; it++) { const m = [0, 1, 2].map(a => C[a][0] * v[0] + C[a][1] * v[1] + C[a][2] * v[2]), l = Math.hypot(...m); v = m.map(x => x / l); }
  const t = V.map(p => p.reduce((s, x, k) => s + (x - c[k]) * v[k], 0)), lo = Math.min(...t), hi = Math.max(...t), B = 10, cs = [];
  for (let b = 0; b < B; b++) { const S = V.filter((_, i) => Math.min(B - 1, Math.floor((t[i] - lo) / (hi - lo) * B)) === b); cs.push([0, 1, 2].map(k => S.reduce((s, p) => s + p[k], 0) / S.length)); }
  const a = cs[0], dd = cs[B - 1].map((x, k) => x - a[k]), L = Math.hypot(...dd); let mx = 0;
  for (const q of cs) { const w = q.map((x, k) => x - a[k]), tt = w.reduce((s, x, k) => s + x * dd[k], 0) / L; mx = Math.max(mx, Math.hypot(...w.map((x, k) => x - dd[k] * tt / L))); }
  return mx;
}
const rules = (minor, major, lls, side) => {
  const err = [], ratio = minor.length / major.length, angle = Math.acos(Math.min(1, Math.abs(minor.dir.reduce((s, x, k) => s + x * major.dir[k], 0)))) * 180 / Math.PI, sx = x => x * side;
  if (!(ratio > .4 && ratio < .65)) err.push(`length ${(minor.length * 1e3).toFixed(1)} mm is ${(ratio * 100).toFixed(0)}% of zygomaticus major`);
  if (!(angle < 15)) err.push(`not parallel to zygomaticus major (${angle.toFixed(0)} degrees)`);
  if (!(sx(minor.lateral[0]) < sx(major.lateral[0]) && minor.lateral[2] > major.lateral[2])) err.push('origin not in front of and medial to the origin of zygomaticus major');
  if (!(sx(minor.medial[0]) > sx(lls.medial[0]) + .006)) err.push(`insertion reaches the ala (x ${(sx(minor.medial[0]) * 1e3).toFixed(1)} mm, levator labii superioris ends at ${(sx(lls.medial[0]) * 1e3).toFixed(1)} mm)`);
  if (!(minor.medial[1] > 1.545 && minor.medial[1] < 1.565)) err.push(`insertion not at the level of the upper lip (y ${(minor.medial[1] * 1e3).toFixed(1)} mm)`);
  return err;
};
const out = {};
for (const [S, side] of [['Left', 1], ['Right', -1]]) {
  const minor = axis(verts(`${S} zygomaticus minor`), side), major = axis(verts(`${S} zygomaticus major`), side), lls = axis(verts(`${S} levator labii superioris`), side);
  assert.deepEqual(rules(minor, major, lls, side), [], `${S}: zygomaticus minor`);
  assert.ok(rules(axis(src(`${S} zygomaticus minor`), side), major, lls, side).length >= 2, `${S}: reverse test, the source piece should fail the length and ala rules`);
  // outside the zygomatic bone and the maxilla (odd number of ray crossings = inside)
  const bones = (side > 0 ? ['FMA52893', 'FMA53650'] : ['FMA52892', 'FMA53649']).map(id => { const b = readBone(new URL('../public/models/', import.meta.url), id); return meshOf(b.positions, b.indices); });
  let inside = 0; const V = verts(`${S} zygomaticus minor`);
  for (const p of V) for (const m of bones) { const c = closest(m, p); if (!c || c.d > .004) continue; let k = 0, o = p; for (let g = 0; g < 64; g++) { const h = ray(m, o, [.0123, 1, .0071]); if (!h) break; k++; o = h.point.map((x, a) => x + [.0123, 1, .0071][a] * 1e-6); } if (k % 2) inside++; }
  assert.equal(inside, 0, `${S}: ${inside} vertices inside the zygomatic bone or the maxilla`);
  // a straight strap in the front view (the source piece bends like an S, about 6 mm)
  const b1 = bow(V), b0 = bow(src(`${S} zygomaticus minor`));
  assert.ok(b1 < .0025, `${S}: the strap bends ${(b1 * 1e3).toFixed(1)} mm in the front view`); assert.ok(b0 > .004, `${S}: reverse test, the source piece bends ${(b0 * 1e3).toFixed(1)} mm`);
  out[S] = minor;
}
for (const k of ['medial', 'lateral']) assert.ok(Math.hypot(out.Left[k][0] + out.Right[k][0], out.Left[k][1] - out.Right[k][1], out.Left[k][2] - out.Right[k][2]) < .0015, `${k} ends are not mirror images`);
console.log(`Zygomaticus minor: ${(out.Left.length * 1e3).toFixed(1)} mm (about half of zygomaticus major), parallel to it and straight in the front view, from the zygomatic bone to the lateral upper lip short of the ala, outside the bones, left and right mirror images; the source piece fails (reverse test).`);
