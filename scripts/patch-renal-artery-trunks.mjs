// One-off data fix (same kind as patch-penile-dorsal-arteries.mjs): the source trunks of the renal arteries are two overlapping, very coarse and ragged sleeves (165 and 132 vertices on the left,
// 119 and 145 on the right, made of long thin slivers), so the artery looks flat and twisted between the aorta and the hilum and meets the aorta in a ragged stump. Both sides are rebuilt here as one continuous
// round tube (schematic vessel) per side: the centre line is fitted through the source trunk, starts 9 mm inside the wall (about the axis of the aorta) of the abdominal aorta (so the origin is a clean junction on the side wall),
// and ends where the source trunk ends (the start of the anterior and posterior divisions, which stay as they are). The radius tapers from 3.0 mm to 2.7 mm. The tube is cut in two at its middle: the
// proximal half (the one that leaves the aorta) is written into the part called renal artery (FJ2046 left, FJ2038 right) and the distal half into the part called trunk (FJ3476 left, FJ3576 right), sharing the ring at the cut, so the two
// source parts no longer overlap each other (they were the same sleeve twice).
// The hilum order of the atlas (renal vein in front of the renal artery in front of the pelvis) is a load-time shift (app/biomechanics-v2/renal-hilum-shift.ts) that moves each vertex of a part by a smooth
// forward shift field. A field applied vertex by vertex shears a thin round tube, so for these four parts the shift is applied here, to each ring as a whole: the centre line is shifted with the same field first and the
// rings are built round and perpendicular to the shifted line. The four parts are listed in BAKED of the shift module, which leaves them alone at load time.
// Public sources only for the course (the renal artery leaves the lateral wall of the aorta below the superior mesenteric artery and runs laterally and backwards to the hilum; the right artery passes behind the
// inferior vena cava): the user verifies.
// Layout of each part: rings of SIDES vertices from the proximal end to the distal end, then one centre vertex for every closed end (the end at the cut stays open, the other half starts there).
// The script rewrites the affected chunks (.bin and .bin.gz), the part sizes and bounds and the triangle count in public/models/atlas.json, and does nothing when the parts are already rebuilt.
// Run: node scripts/patch-renal-artery-trunks.mjs [--report]   (--report only prints the fitted course and the sizes)
import fs from 'node:fs';
import {gzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
import {TriGrid} from './lib/stability-geom.mjs';

const M = await quizModule('app/biomechanics-v2/renal-hilum-shift.ts'), {shiftAt} = M;
const root = new URL('../public/models/', import.meta.url), report = process.argv.includes('--report');
export const SIDES = 10, R_START = .0030, R_END = .0027, INSIDE = .0090, STEP = .0028, MARGIN = .008;
const CFG = {
  Left: {proximal: 'FJ2046', distal: 'FJ3476', sign: 1},
  Right: {proximal: 'FJ2038', distal: 'FJ3576', sign: -1},
};
const AORTA = 'FJ1932';
// small branches that leave the old trunk (inferior suprarenal artery, ureteric branch of the renal artery): their root vertices follow onto the wall of the new tube
const BRANCHES = {Left: ['FJ3467', 'FJ3481'], Right: ['FJ3584', 'FJ3581', 'FJ3575']}, TOUCH = .0015, FADE = .005;
const BONES = ['FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3211', 'FJ3212', 'FJ3214'];   // twelfth thoracic to third lumbar vertebra and their discs
const BONE_MARGIN = -.0012;   // the wall of the tube may lie at most this far (1.2 mm) inside the bones: the vertebrae and discs here are in front of the vein (the renal vein, kept in front of the artery, lies in the same place), so a tube clear of them would have to pass in front of the vein

const atlasFile = new URL('atlas.json', root), atlas = JSON.parse(fs.readFileSync(atlasFile, 'utf8')), bins = new Map(), touched = new Map();
const bin = i => { if (!bins.has(i)) bins.set(i, fs.readFileSync(new URL('..' + atlas.chunks[i].url, root))); return bins.get(i); };
const partOf = id => { const p = atlas.parts.find(q => q.id === id); if (!p) throw new Error(`no atlas part ${id}`); return p; };
const readPos = part => { const b = bin(part.chunk), pos = new Float64Array(part.vertexCount * 3); for (let i = 0; i < pos.length; i++) pos[i] = b.readFloatLE(part.positions + i * 4); return pos; };

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Least-squares polynomial fit of degree 2: returns the coefficients [c0, c1, c2] of y(t). */
function fit2(ts, ys, ws) {
  const A = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], b = [0, 0, 0];
  for (let i = 0; i < ts.length; i++) { const p = [1, ts[i], ts[i] * ts[i]]; for (let r = 0; r < 3; r++) { b[r] += ws[i] * p[r] * ys[i]; for (let c = 0; c < 3; c++) A[r][c] += ws[i] * p[r] * p[c]; } }
  // solve the 3x3 system by Cramer's rule
  const det3 = M => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]), D = det3(A);
  return [0, 1, 2].map(k => det3(A.map((row, r) => row.map((v, c) => c === k ? b[r] : v))) / D);
}

/** Circle through the aorta wall near the renal arteries (x, z in the horizontal plane; the aorta is nearly vertical here). */
function aortaCircle() {
  const P = readPos(partOf(AORTA)), Q = [];
  for (let i = 0; i < P.length; i += 3) if (P[i + 1] > 1.108 && P[i + 1] < 1.134) Q.push([P[i], P[i + 2]]);
  if (Q.length < 12) throw new Error(`only ${Q.length} aorta vertices at the level of the renal arteries`);
  const mx = Q.reduce((s, q) => s + q[0], 0) / Q.length, mz = Q.reduce((s, q) => s + q[1], 0) / Q.length;
  let Suu = 0, Suv = 0, Svv = 0, Suuu = 0, Svvv = 0, Suvv = 0, Svuu = 0;
  for (const q of Q) { const u = q[0] - mx, v = q[1] - mz; Suu += u * u; Suv += u * v; Svv += v * v; Suuu += u * u * u; Svvv += v * v * v; Suvv += u * v * v; Svuu += v * u * u; }
  const det = Suu * Svv - Suv * Suv, uc = ((Suuu + Suvv) * Svv - (Svvv + Svuu) * Suv) / (2 * det), vc = ((Svvv + Svuu) * Suu - (Suuu + Suvv) * Suv) / (2 * det);
  return {x: uc + mx, z: vc + mz, r: Math.sqrt(uc * uc + vc * vc + (Suu + Svv) / Q.length)};
}

/** Centre line of the source trunk (both parts together): quadratic fit of bin centres along the principal axis, from the aorta wall to the end of the trunk. */
function course(side, aorta) {
  const cfg = CFG[side], P = [...readPos(partOf(cfg.proximal)), ...readPos(partOf(cfg.distal))], n = P.length / 3;
  const c = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n;
  // principal axis by power iteration on the covariance
  let ax = [cfg.sign, 0, -.5]; for (let it = 0; it < 60; it++) {
    const nx = [0, 0, 0]; for (let i = 0; i < n; i++) { const d = [P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]], s = dot(d, ax); for (let k = 0; k < 3; k++) nx[k] += d[k] * s; }
    ax = unit(nx);
  }
  if (ax[0] * cfg.sign < 0) ax = mul(ax, -1);
  const t = i => dot([P[i * 3] - c[0], P[i * 3 + 1] - c[1], P[i * 3 + 2] - c[2]], ax);
  let tmin = 1e9, tmax = -1e9; for (let i = 0; i < n; i++) { const v = t(i); tmin = Math.min(tmin, v); tmax = Math.max(tmax, v); }
  // bin centres: the middle of the extent of each bin across the axis (the slivers make the mean of the vertices unreliable)
  const ts = [], xs = [[], [], []], ws = [], BIN = .003;
  for (let a = tmin; a < tmax; a += BIN) {
    const V = []; for (let i = 0; i < n; i++) { const v = t(i); if (v >= a && v < a + BIN) V.push(i); }
    if (V.length < 8) continue;
    const m = [0, 0, 0]; for (const i of V) for (let k = 0; k < 3; k++) m[k] += P[i * 3 + k] / V.length;
    ts.push(a + BIN / 2); for (let k = 0; k < 3; k++) xs[k].push(m[k]); ws.push(V.length);
  }
  const coef = xs.map(y => fit2(ts, y, ws.map(w => Math.min(w, 40))));
  const at = s => coef.map(q => q[0] + q[1] * s + q[2] * s * s);
  // the end of the trunk: the end of the source trunk along the axis, less one radius (the end cluster of the source sits there)
  const tEnd = tmax - .0015, dAorta = p => Math.hypot(p[0] - aorta.x, p[2] - aorta.z);
  // the origin: a point W on the side wall of the aorta (OUT = its outward direction in x, z; the source trunk starts as a ragged stump on the wall and the fitted line only runs tangent to it on the right),
  // the tube starts INSIDE the wall below W, leaves W straight outwards and bends into the fitted line, which it joins F1 where it is MARGIN clear of the aortic wall (cubic Hermite curve)
  let t1 = tmin; for (let s = tmin; s < tEnd; s += .0002) if (dAorta(at(s)) >= aorta.r + MARGIN) { t1 = s; break; }
  const F1 = at(t1), T1 = unit(sub(at(t1 + .0005), at(t1 - .0005))), yW = at(tmin)[1], ang = (a, b) => Math.acos(Math.max(-1, Math.min(1, dot(a, b)))) * 180 / Math.PI;
  // W is the point of the lateral half of the aortic wall (n_x of the side's sign, at least 0.3) where the tube has to bend least: the angle between the outward normal and the way to F1, and the angle between
  // that way and the fitted line at F1, as small as possible (the larger of the two is minimised)
  let nOut = null, bend = 1e9;
  for (let th = 0; th < 360; th += 1) {
    const n = [Math.cos(th * Math.PI / 180), 0, Math.sin(th * Math.PI / 180)]; if (n[0] * CFG[side].sign < .3) continue;
    const Wc = [aorta.x + aorta.r * n[0], yW, aorta.z + aorta.r * n[2]], d = unit(sub(F1, Wc)), c = Math.max(ang(n, d), ang(d, T1));
    if (c < bend) { bend = c; nOut = n; }
  }
  const W = [aorta.x + aorta.r * nOut[0], yW, aorta.z + aorta.r * nOut[2]], P0 = sub(W, mul(nOut, INSIDE));
  const Lh = len(sub(F1, W)), poly = [P0];
  for (let u = 0; u < 1 - 1e-9; u += .02) { const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u; poly.push([0, 1, 2].map(k => h00 * W[k] + h10 * nOut[k] * Lh + h01 * F1[k] + h11 * T1[k] * Lh)); }
  for (let s = t1; s < tEnd; s += .0002) poly.push(at(s)); poly.push(at(tEnd));
  // arc length sampling at equal steps
  const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i - 1] + len(sub(poly[i], poly[i - 1])));
  const L = cum[cum.length - 1], K = Math.max(8, Math.round(L / STEP)), out = [];
  for (let k = 0; k <= K; k++) { const target = L * k / K; let j = 1; while (j < cum.length - 1 && cum[j] < target) j++; const f = (target - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); out.push(add(poly[j - 1], mul(sub(poly[j], poly[j - 1]), f))); }
  return {pts: out, length: L, tEnd, tmin, tmax, residual: ts.map((v, i) => len(sub(at(v), [xs[0][i], xs[1][i], xs[2][i]])))};
}

/** Round tube along `line` (rings of SIDES vertices, parallel-transport frames). Returns {positions, rings}. */
function tube(line, radii) {
  const K = line.length, frames = []; let u = null;
  for (let i = 0; i < K; i++) {
    const t = unit(sub(line[Math.min(i + 1, K - 1)], line[Math.max(i - 1, 0)]));
    if (!u) { u = cross(t, [0, 1, 0]); if (len(u) < .2) u = cross(t, [1, 0, 0]); u = unit(u); }
    else { u = sub(u, mul(t, dot(u, t))); u = unit(u); }
    frames.push({t, u, v: cross(t, u)});
  }
  const pos = [];
  for (let i = 0; i < K; i++) for (let j = 0; j < SIDES; j++) { const a = 2 * Math.PI * j / SIDES, {u, v} = frames[i]; pos.push(...add(line[i], add(mul(u, Math.cos(a) * radii[i]), mul(v, Math.sin(a) * radii[i])))); }
  return {positions: pos, frames};
}

/** Triangles of the part: a band between the rings, a cap fan on each closed end. */
function triangles(rings, capStart, capEnd) {
  const idx = [], V = (i, j) => i * SIDES + (j % SIDES), centre0 = rings * SIDES;
  for (let i = 0; i + 1 < rings; i++) for (let j = 0; j < SIDES; j++) { idx.push(V(i, j), V(i, j + 1), V(i + 1, j), V(i, j + 1), V(i + 1, j + 1), V(i + 1, j)); }
  let c = centre0;
  if (capStart) { for (let j = 0; j < SIDES; j++) idx.push(c, V(0, j + 1), V(0, j)); c++; }
  if (capEnd) { for (let j = 0; j < SIDES; j++) idx.push(c, V(rings - 1, j), V(rings - 1, j + 1)); }
  return idx;
}

/** Writes positions, normals (int16 snorm x3, from the triangles), indices, sizes and bounds of a part into its chunk buffer. */
function writePart(part, pos, idx) {
  const n = pos.length / 3, b = bin(part.chunk);
  if (n > part.vertexCount || idx.length > part.indexCount) throw new Error(`${part.id}: the new mesh (${n} vertices, ${idx.length} indices) does not fit in the old one (${part.vertexCount}, ${part.indexCount})`);
  const nrm = new Float64Array(n * 3);
  for (let t = 0; t < idx.length; t += 3) {
    const [p, q, r] = [idx[t], idx[t + 1], idx[t + 2]], e1 = [0, 1, 2].map(k => pos[q * 3 + k] - pos[p * 3 + k]), e2 = [0, 1, 2].map(k => pos[r * 3 + k] - pos[p * 3 + k]);
    const f = cross(e1, e2); for (const s of [p, q, r]) for (let k = 0; k < 3; k++) nrm[s * 3 + k] += f[k];
  }
  for (let i = 0; i < n; i++) { const l = Math.hypot(nrm[i * 3], nrm[i * 3 + 1], nrm[i * 3 + 2]) || 1; for (let k = 0; k < 3; k++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, nrm[i * 3 + k] / l)) * 32767), part.normals + (i * 3 + k) * 2); }
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { b.writeFloatLE(pos[i * 3 + k], part.positions + (i * 3 + k) * 4); lo[k] = Math.min(lo[k], pos[i * 3 + k]); hi[k] = Math.max(hi[k], pos[i * 3 + k]); }
  for (let i = 0; i < idx.length; i++) b.writeUInt32LE(idx[i], part.indices + i * 4);
  part.vertexCount = n; part.indexCount = idx.length; part.bounds = [lo, hi]; touched.set(part.chunk, b);
}

/** Rings placed again at equal steps along the polyline through `pts` (the first and last points stay). */
function equalSteps(pts) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + len(sub(pts[i], pts[i - 1])));
  return pts.map((_, k) => { const target = cum[cum.length - 1] * k / (pts.length - 1); let j = 1; while (j < cum.length - 1 && cum[j] < target) j++; const f = (target - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); return add(pts[j - 1], mul(sub(pts[j], pts[j - 1]), f)); });
}

/** The vertebrae and discs beside the renal arteries, as a triangle grid. */
const boneGrid = (() => { const g = new TriGrid(.008); for (const id of BONES) { const p = partOf(id), pos = readPos(p), b = bin(p.chunk), idx = new Uint32Array(p.indexCount); for (let i = 0; i < idx.length; i++) idx[i] = b.readUInt32LE(p.indices + i * 4); g.add(id, Float32Array.from(pos), idx); } return g; })();
/**
 * Moves the line (not the two end rings) off the bones: every wall vertex must lie at least BONE_MARGIN outside the nearest bone (signed distance from the face normal). Each ring that does not is pushed
 * along the outward normal of the bone under its worst vertex by the shortfall; the pushes are smoothed along the line (a ring never moves alone) and the pass repeats.
 */
function clearBones(line, radii) {
  for (let pass = 0; pass < 80; pass++) {
    const T = tube(line, radii), push = line.map(() => [0, 0, 0]); let worst = 0;
    for (let i = 1; i < line.length - 1; i++) {
      let need = 0, dir = null;
      for (let j = 0; j < SIDES; j++) {
        const x = T.positions[(i * SIDES + j) * 3], y = T.positions[(i * SIDES + j) * 3 + 1], z = T.positions[(i * SIDES + j) * 3 + 2], h = boneGrid.nearest(x, y, z, .02); if (!h) continue;
        const inside = (x - h.qx) * h.nx + (y - h.qy) * h.ny + (z - h.qz) * h.nz < 0, short = inside ? h.d + BONE_MARGIN : BONE_MARGIN - h.d;   // (BONE_MARGIN is negative: a vertex may be inside by up to its size)
        if (short > need) { need = short; dir = [h.nx, h.ny, h.nz]; }
      }
      if (need > 0) { push[i] = mul(dir, need); worst = Math.max(worst, need); }
    }
    if (worst < 1e-5) return;
    // smooth the pushes (eight passes of a 1-2-1 filter keep the ends where they are)
    for (let k = 0; k < 8; k++) { const old = push.map(p => p.slice()); for (let i = 1; i < line.length - 1; i++) push[i] = add(add(mul(old[i - 1], .25), mul(old[i], .5)), mul(old[i + 1], .25)); }
    for (let i = 1; i < line.length - 1; i++) line[i] = add(line[i], mul(push[i], 1.6));
    const even = equalSteps(line); for (let i = 0; i < line.length; i++) line[i] = even[i];
  }
  throw new Error('the renal artery could not be moved clear of the vertebrae');
}

/** Closest point on the polyline `line` to p, and the tube radius there. */
function onLine(line, radii, p) {
  let best = null;
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], ab = sub(line[i], a), t = Math.max(0, Math.min(1, dot(sub(p, a), ab) / (dot(ab, ab) || 1e-12))), c = add(a, mul(ab, t)), d = len(sub(p, c));
    if (!best || d < best.d) best = {d, c, r: radii[i - 1] + (radii[i] - radii[i - 1]) * t};
  }
  return best;
}
/**
 * The branches that touched the old trunk (a vertex within TOUCH of it) are laid onto the wall of the new tube: the vertex moves to the nearest point of the wall, the move fades out over FADE
 * with the distance from the old trunk, so the rest of the branch stays. The branch is shifted by the hilum field at load time while the tube already is: the move is made in the shifted frame and
 * the field at the vertex is taken off again.
 */
function followBranches(side, oldGrid, line, radii) {
  for (const id of BRANCHES[side]) {
    const part = partOf(id), pos = readPos(part), b = bin(part.chunk), idx = new Uint32Array(part.indexCount); for (let i = 0; i < idx.length; i++) idx[i] = b.readUInt32LE(part.indices + i * 4);
    const role = M.roleOf(id); if (!role) throw new Error(`${id} is not a hilum part`);
    let moved = 0, worst = 0, skipped = 0, skippedTouch = 0;
    for (let v = 0; v < pos.length / 3; v++) {
      const p = [pos[v * 3], pos[v * 3 + 1], pos[v * 3 + 2]], h = oldGrid.nearest(p[0], p[1], p[2], FADE); if (!h) continue;
      const w = h.d <= TOUCH ? 1 : 1 - ((h.d - TOUCH) / (FADE - TOUCH)) ** 2 * (3 - 2 * (h.d - TOUCH) / (FADE - TOUCH)), dz = M.shiftAt(id, role.side, role.role, p[0] * 1e3, p[1] * 1e3, p[2] * 1e3) * 1e-3;
      const q = [p[0], p[1], p[2] + dz], o = onLine(line, radii, q), target = o.d < 1e-9 ? q : add(o.c, mul(sub(q, o.c), o.r / o.d));
      // touching the old trunk: onto the wall of the new tube (the vertex is then within a fraction of a millimetre of it); further away it only follows a part of the way
      const move = sub(target, q); if (len(move) > .008) { skipped++; if (h.d <= TOUCH) skippedTouch++; continue; }
      for (let k = 0; k < 3; k++) pos[v * 3 + k] += move[k] * w; moved++; worst = Math.max(worst, len(move) * w);
    }
    console.log(`  ${id}: ${moved} vertices laid onto the new tube (largest move ${(worst * 1e3).toFixed(1)} mm); ${skipped} too far to follow (${skippedTouch} of them touched the old trunk)`);
    writePart(part, pos, idx);
  }
}

const aorta = aortaCircle();
console.log(`aorta at the level of the renal arteries: centre x ${(aorta.x * 1000).toFixed(1)} z ${(aorta.z * 1000).toFixed(1)} mm, radius ${(aorta.r * 1000).toFixed(1)} mm`);
let triDelta = 0, done = 0; const courses = {};
for (const [side, cfg] of Object.entries(CFG)) {
  const prox = partOf(cfg.proximal), dist = partOf(cfg.distal), oldGrid = new TriGrid(.006);
  for (const part of [prox, dist]) { const b = bin(part.chunk), idx = new Uint32Array(part.indexCount); for (let i = 0; i < idx.length; i++) idx[i] = b.readUInt32LE(part.indices + i * 4); oldGrid.add(part.id, Float32Array.from(readPos(part)), idx); }
  if (prox.vertexCount % SIDES === 1 && dist.vertexCount % SIDES === 1) { console.log(`${side}: already rebuilt`); done++; continue; }
  const cv = course(side, aorta), K = cv.pts.length;
  console.log(`${side}: course ${(cv.length * 1000).toFixed(1)} mm in ${K} rings; residual of the fit up to ${(Math.max(...cv.residual) * 1000).toFixed(1)} mm; start ${cv.pts[0].map(x => (x * 1000).toFixed(1))} end ${cv.pts[K - 1].map(x => (x * 1000).toFixed(1))}`);
  if (report) { courses[side] = cv.pts.map(q => [q[0] * 1e3, q[1] * 1e3, q[2] * 1e3]); continue; }
  // shift each centre point with the hilum field (millimetres in the field), the rings are built round on the shifted line
  const shiftedLine = cv.pts.map(p => { const dz = shiftAt('FJ2046', side, 'artery', p[0] * 1e3, p[1] * 1e3, p[2] * 1e3); return [p[0], p[1], p[2] + dz * 1e-3]; });
  // the field stretches the line where it changes fast, so the rings are placed again at equal steps along the shifted line
  const line = equalSteps(shiftedLine);
  const radii = line.map((_, i) => R_START + (R_END - R_START) * i / (K - 1));
  clearBones(line, radii);
  const T = tube(line, radii);
  // the two halves share the ring at the cut; each part takes as many rings as fit in the source part (vertices and triangles), the distal part about half
  const fit = (p, closedEnds) => Math.min(Math.floor((p.vertexCount - closedEnds) / SIDES), Math.floor((p.indexCount / 3 - closedEnds * SIDES) / (2 * SIDES)) + 1);
  const nProx = Math.min(fit(prox, 1), Math.ceil((K + 1) / 2)), cut = nProx - 1;   // ring shared by the two halves
  if (K - cut + 1 > fit(dist, 1)) throw new Error(`${side}: ${K - cut + 1} rings do not fit in ${cfg.distal} (room for ${fit(dist, 1)})`);
  const half = (a, b, capStart, capEnd) => {
    const pos = T.positions.slice(a * SIDES * 3, (b + 1) * SIDES * 3), extra = [];
    if (capStart) extra.push(...line[a]);
    if (capEnd) extra.push(...line[b]);
    return {positions: Float64Array.from([...pos, ...extra]), idx: triangles(b - a + 1, capStart, capEnd)};
  };
  const pr = half(0, cut, true, false), ds = half(cut, K - 1, false, true);
  const before = prox.indexCount / 3 + dist.indexCount / 3;
  writePart(prox, pr.positions, pr.idx); writePart(dist, ds.positions, ds.idx);
  followBranches(side, oldGrid, line, radii);
  triDelta += (prox.indexCount + dist.indexCount) / 3 - before;
  console.log(`  ${cfg.proximal}: ${prox.vertexCount} vertices, ${prox.indexCount / 3} triangles; ${cfg.distal}: ${dist.vertexCount} vertices, ${dist.indexCount / 3} triangles`);
}
if (report) { if (process.env.COURSE_OUT) fs.writeFileSync(process.env.COURSE_OUT, JSON.stringify(courses)); process.exit(0); }
for (const [i, b] of touched) {
  fs.writeFileSync(new URL('..' + atlas.chunks[i].url, root), b);
  const gz = gzipSync(b, {level: 9}); fs.writeFileSync(new URL('..' + atlas.chunks[i].gzip, root), gz); atlas.chunks[i].gzipBytes = gz.length;
}
if (touched.size) { atlas.triangles += triDelta; fs.writeFileSync(atlasFile, JSON.stringify(atlas)); }
console.log(touched.size ? `rebuilt the renal artery trunks in ${touched.size} chunk(s)` : done === 2 ? 'both renal artery trunks are already rebuilt' : 'nothing written');
