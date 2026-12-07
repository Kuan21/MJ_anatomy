// One-off data fix (same kind as patch-gluteal-veins.mjs): the source dorsal arteries of the penis pass a few millimetres into the hip bone of the male atlas where they leave the
// perineum over the pubic arch (the stability check measures 3.4 mm on the left and 3.7 mm on the right, about 15 vertices each at 2 to 10 mm behind the symphysis). The female hip bones,
// which hide the male ones in female mode, covered this until the penetration check was made to compare each structure only with the bones shown in the same sex.
// Every vertex that lies inside the male hip bone (or within 0.5 mm of it) needs to move out of it along one direction per artery (the mean outward normal of the bone faces under the deep vertices), by
// just enough to lie 0.5 mm outside. The move is a function of the position along the artery only (the artery runs forwards here, so the z coordinate): every vertex at the same position moves by the same
// amount, so the tube is shifted as a whole, never sheared (the source mesh is made of long thin slivers, which a per-vertex move would twist), and it falls from its largest value to nothing over 14 mm
// along a cosine slope (the script stops when the slope is steeper than 0.6 mm per mm). The proximal end does not move: vertices behind z = -26 mm (the join with the internal pudendal artery) keep their place,
// so the join stays where the internal pudendal artery ends. The short branch of each artery (FJ3497, FJ3593; its root lies on the artery at about 35 mm) would follow the move within 6 mm of the artery;
// with the present move it lies beyond the moved part and stays put (the script reports its closest approach to the artery before and after). No exception is registered anywhere; the arteries are moved.
// Public sources only for the course (the dorsal artery passes below the pubic arch, in front of the perineal membrane): the user verifies.
// The script rewrites the affected chunk (.bin and .bin.gz) and the part's bounds in public/models/atlas.json and does nothing when nothing needs to move.
// Run: node scripts/patch-penile-dorsal-arteries.mjs [--check]   (--check only reports; exit code 1 when an artery still has vertices inside the male hip bone)
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {TriGrid} from './lib/stability-geom.mjs';

const root = new URL('../public/models/', import.meta.url), check = process.argv.includes('--check');
const MARGIN = .0005, STEP = .0001, MAX = .012, PIN_Z = -.026, SLOPE = .6, HALF = .002, WIDTH = .014;   // z of the proximal end of the arteries is about -34 mm; the pubic arch is at about 0 to 10 mm
const ARTERIES = [{id: 'FJ3496', branch: 'FJ3497', bone: 'FJ3288'}, {id: 'FJ3592', branch: 'FJ3593', bone: 'FJ3152'}];   // left and right dorsal artery of the penis, its branch, left and right male hip bone
const FOLLOW = .006;   // the branch follows the artery within this distance

const atlasFile = new URL('atlas.json', root), atlas = JSON.parse(fs.readFileSync(atlasFile, 'utf8')), bins = new Map(), touched = new Map();
const bin = i => { if (!bins.has(i)) bins.set(i, fs.readFileSync(new URL('..' + atlas.chunks[i].url, root))); return bins.get(i); };
const readPart = part => {
  const b = bin(part.chunk), n = part.vertexCount, pos = new Float32Array(n * 3), idx = new Uint32Array(part.indexCount);
  for (let i = 0; i < n * 3; i++) pos[i] = b.readFloatLE(part.positions + i * 4);
  for (let i = 0; i < idx.length; i++) idx[i] = b.readUInt32LE(part.indices + i * 4);
  return {b, n, pos, idx};
};

/** Is the point inside the bone (behind the face nearest to it)? Returns the hit (with the outward normal) or null. */
const inside = (grid, x, y, z) => {
  const h = grid.nearest(x, y, z, .02); if (!h) return null;
  return (x - h.qx) * h.nx + (y - h.qy) * h.ny + (z - h.qz) * h.nz < 0 ? h : null;
};
/** Distance to the bone surface when outside, or Infinity when far. */
const outsideGap = (grid, x, y, z) => { const h = grid.nearest(x, y, z, MARGIN * 2); return h ? h.d : Infinity; };

/** Writes new positions, normals (int16 snorm x3, from the new triangles) and bounds of a part into its chunk buffer. */
const writePart = (part, b, n, pos, idx) => {
  const nrm = new Float64Array(n * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [p, q, r] = [idx[t], idx[t + 1], idx[t + 2]], e1 = [0, 1, 2].map(k => pos[q * 3 + k] - pos[p * 3 + k]), e2 = [0, 1, 2].map(k => pos[r * 3 + k] - pos[p * 3 + k]);
    const f = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
    for (const s of [p, q, r]) for (let k = 0; k < 3; k++) nrm[s * 3 + k] += f[k];
  }
  for (let i = 0; i < n; i++) { const l = Math.hypot(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, nrm[i * 3 + k] / l)) * 32767), part.normals + (i * 3 + k) * 2); }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { b.writeFloatLE(pos[i * 3 + k], part.positions + (i * 3 + k) * 4); lo[k] = Math.min(lo[k], pos[i * 3 + k]); hi[k] = Math.max(hi[k], pos[i * 3 + k]); }
  part.bounds = [lo, hi]; touched.set(part.chunk, b);
};

let deep = 0;
for (const {id, branch, bone} of ARTERIES) {
  const part = atlas.parts.find(p => p.id === id), bpart = atlas.parts.find(p => p.id === bone); if (!part || !bpart) throw new Error(`no atlas part ${id} or ${bone}`);
  const {b, n, pos, idx} = readPart(part), B = readPart(bpart), grid = new TriGrid(.008); grid.add(bone, B.pos, B.idx); const pos0 = Float32Array.from(pos);
  const inIdx = []; let worst = 0;
  for (let v = 0; v < n; v++) { const h = inside(grid, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]); if (h) { inIdx.push([v, h]); worst = Math.max(worst, h.d); } }
  console.log(`${id}: ${inIdx.length} of ${n} vertices inside ${bone}; deepest ${(worst * 1000).toFixed(1)} mm`);
  deep += inIdx.length; if (check || !inIdx.length) continue;
  // one direction for the whole artery: the mean outward normal of the bone faces under the vertices that are inside
  const u = [0, 0, 0]; for (const [, h] of inIdx) { u[0] += h.nx; u[1] += h.ny; u[2] += h.nz; }
  const ul = Math.hypot(...u); for (let k = 0; k < 3; k++) u[k] /= ul;
  console.log(`  direction of the move (${u.map(x => x.toFixed(2)).join(', ')})`);
  // how far each vertex must move along u to lie outside the bone by the margin
  const need = new Float64Array(n);
  for (let v = 0; v < n; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
    if (!inside(grid, x, y, z) && outsideGap(grid, x, y, z) >= MARGIN) continue;
    let s = STEP; for (; s <= MAX; s += STEP) { const px = x + u[0] * s, py = y + u[1] * s, pz = z + u[2] * s; if (!inside(grid, px, py, pz) && outsideGap(grid, px, py, pz) >= MARGIN) break; }
    need[v] = Math.min(s, MAX);
  }
  // the move is a function of the position along the artery (here the artery runs forwards, so the z coordinate is the position along it): every vertex of a ring, and every sliver that spans a few
  // millimetres, moves by the same amount, so the tube is shifted, never sheared. Each vertex that needs to move lays a plateau (HALF either side) and a cosine slope (WIDTH long) around its position,
  // the move is the highest of these; so it falls from its largest value to nothing over WIDTH, with a slope of at most pi / 2 x need / WIDTH (mm per mm), which keeps the join with the internal
  // pudendal artery (proximal end, z below PIN_Z) where it is.
  const d = new Float64Array(n);
  const move = z => { let m = 0; for (let v = 0; v < n; v++) { if (!need[v]) continue; const x = Math.max(0, Math.abs(pos[v * 3 + 2] - z) - HALF); if (x < WIDTH) m = Math.max(m, need[v] * .5 * (1 + Math.cos(Math.PI * x / WIDTH))); } return m; };
  for (let v = 0; v < n; v++) d[v] = move(pos[v * 3 + 2]);
  let slope = 0; for (let z = -.04; z < .1; z += .0005) slope = Math.max(slope, Math.abs(move(z + .0005) - move(z)) / .0005);
  console.log(`  steepest change of the move along the artery ${slope.toFixed(2)} mm per mm (no edge of the mesh turns by more than ${(Math.atan(slope) * 180 / Math.PI).toFixed(0)} degrees)`);
  if (slope > SLOPE) throw new Error(`${id}: the move changes too fast along the artery (${slope.toFixed(2)} mm per mm)`);
  for (let v = 0; v < n; v++) if (pos[v * 3 + 2] < PIN_Z && d[v] > 0) throw new Error(`${id}: a vertex at z ${(pos[v * 3 + 2] * 1000).toFixed(1)} mm, behind the pinned end, would move`);
  let moved = 0, largest = 0; for (let v = 0; v < n; v++) { const s = d[v]; for (let k = 0; k < 3; k++) pos[v * 3 + k] += u[k] * s; if (s > .0001) moved++; largest = Math.max(largest, s); }
  console.log(`  moved ${moved} vertices, largest move ${(largest * 1000).toFixed(1)} mm`);
  let left = 0; for (let v = 0; v < n; v++) if (inside(grid, pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2])) left++;
  if (left) throw new Error(`${id}: ${left} vertices are still inside ${bone} after the move`);
  const orig = pos0;   // positions before the move (the move is pos - orig)
  writePart(part, b, n, pos, idx);
  // the branch: shift its vertices near the artery by the move of the nearest artery vertex, fading out with the distance
  const br = atlas.parts.find(p => p.id === branch); if (!br) throw new Error(`no atlas part ${branch}`);
  const R = readPart(br); let followed = 0, rootGap = 9, rootGapAfter = 9;
  for (let v = 0; v < R.n; v++) {
    const x = R.pos[v * 3], y = R.pos[v * 3 + 1], z = R.pos[v * 3 + 2]; let bi = -1, bd = 9;
    for (let a = 0; a < n; a++) { const dd = Math.hypot(orig[a * 3] - x, orig[a * 3 + 1] - y, orig[a * 3 + 2] - z); if (dd < bd) { bd = dd; bi = a; } }
    rootGap = Math.min(rootGap, bd);
    if (bd >= FOLLOW) continue;
    const f = 1 - bd / FOLLOW; let moved = false;
    for (let k = 0; k < 3; k++) { const dlt = (pos[bi * 3 + k] - orig[bi * 3 + k]) * f; if (Math.abs(dlt) > 1e-7) moved = true; R.pos[v * 3 + k] += dlt; }
    if (moved) followed++;
  }
  for (let v = 0; v < R.n; v++) { let bd = 9; for (let a = 0; a < n; a++) bd = Math.min(bd, Math.hypot(pos[a * 3] - R.pos[v * 3], pos[a * 3 + 1] - R.pos[v * 3 + 1], pos[a * 3 + 2] - R.pos[v * 3 + 2])); rootGapAfter = Math.min(rootGapAfter, bd); }
  let inBone = 0; for (let v = 0; v < R.n; v++) if (inside(grid, R.pos[v * 3], R.pos[v * 3 + 1], R.pos[v * 3 + 2])) inBone++;
  if (inBone) throw new Error(`${branch}: ${inBone} vertices are inside ${bone} after following ${id}`);
  console.log(`  branch ${branch}: ${followed} vertices followed; closest approach to the artery ${(rootGap * 1000).toFixed(2)} mm before, ${(rootGapAfter * 1000).toFixed(2)} mm after`);
  writePart(br, R.b, R.n, R.pos, R.idx);
}
if (check) process.exit(deep ? 1 : 0);
for (const [i, b] of touched) {
  fs.writeFileSync(new URL('..' + atlas.chunks[i].url, root), b);
  const gz = gzipSync(b, {level: 9}); fs.writeFileSync(new URL('..' + atlas.chunks[i].gzip, root), gz); atlas.chunks[i].gzipBytes = gz.length;
}
if (touched.size) fs.writeFileSync(atlasFile, JSON.stringify(atlas));
console.log(touched.size ? `moved the dorsal arteries of the penis in ${touched.size} chunk(s)` : 'both dorsal arteries of the penis already lie outside the male hip bones');
