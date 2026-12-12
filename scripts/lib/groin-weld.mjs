// The external iliac vessel continues into the femoral vessel at the inguinal ligament (2026-11-29, user: the four joints must read as one smooth vessel).
// In the atlas the two meshes overlap: the external iliac mesh runs on past the top of the femoral mesh for 25 to 40 mm (its "tail" ends where the superficial epigastric vessel starts) while the femoral mesh
// begins beside it with a flat cut. The tail is as wide as the external iliac vessel but joins a vessel a third of its width (a bulge below the joint), the flat femoral top stands out beside the tail, and the
// tail of the vein narrows to a point before the wider femoral vein starts. This module finds, for each of the four pairs, the top ring of the femoral mesh and the part of the iliac mesh beyond it (the tail):
//   scripts/prepare-model-stream.mjs  cuts the tail off the iliac mesh (the vertices and triangles beyond the plane through the femoral top ring),
//   scripts/prepare-vessel-ends.mjs   joins the cut rim of the iliac mesh to the femoral top ring with a short tube whose width changes gradually, and joins the branches that left the tail to the femoral vessel.
// Pure geometry on positions in metres; both steps call it with the source meshes so they agree.
export const GROIN_PAIRS = [
  ['Left external iliac artery', 'Left femoral artery'], ['Right external iliac artery', 'Right femoral artery'],
  ['Left external iliac vein', 'Left femoral vein'], ['Right external iliac vein', 'Right femoral vein'],
];
/** The topology rules name the pair child -> parent (femoral -> external iliac): the pairs the weld joins. */
export const isGroinPair = (child, parent) => GROIN_PAIRS.some(([i, f]) => i === parent && f === child);
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mean = pts => { const c = [0, 0, 0]; for (const v of pts) { c[0] += v[0]; c[1] += v[1]; c[2] += v[2]; } return [c[0] / pts.length, c[1] / pts.length, c[2] / pts.length]; };
export const CUT_MARGIN = .001;   // the plane is 1 mm above the femoral top ring, along the femoral axis

const vertsOf = positions => { const v = []; for (let i = 0; i < positions.length; i += 3) v.push([positions[i], positions[i + 1], positions[i + 2]]); return v; };
const axisOf = pts => {
  const c = mean(pts), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const v of pts) { const d = sub(v, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j]; }
  let a = unit([1, .7, .4]); for (let k = 0; k < 40; k++) a = unit([0, 1, 2].map(i => cov[i][0] * a[0] + cov[i][1] * a[1] + cov[i][2] * a[2]));
  return a;
};
/** Centre and radius of the ring of vertices around `p`, in the plane through `p` perpendicular to `axis` (within 1.5 mm of it and 8 mm of `p`). */
const ringAround = (pts, p, axis) => {
  const r = pts.filter(v => Math.abs(dot(sub(v, p), axis)) < .0015 && len(sub(v, p)) < .008); if (r.length < 5) return null;
  const c = mean(r); return {c, r: r.reduce((a, v) => a + len(sub(v, c)), 0) / r.length, n: r.length};
};

/** Cuts a mesh at the plane (normal `n`, offset `d`: the kept side has dot(vertex, n) >= d): triangles on the far side go, triangles across it are clipped at the plane. Vertices no remaining triangle uses are dropped.
 *  `normals` (any per-vertex array of `nStride` numbers, may be null) is subset the same way. Returns the new arrays, the number of removed triangles, the removed triangle centroids and the cut rim. */
function clipAtPlane(positions, indices, normals, n, d, nStride = 3) {
  const nTri = indices.length / 3, P = positions, sd = v => P[v * 3] * n[0] + P[v * 3 + 1] * n[1] + P[v * 3 + 2] * n[2] - d;
  // a triangle that crosses the plane is clipped at the plane (two new vertices on it, shared with the neighbour across the edge), so the rim is a straight edge and not a ragged line of whole triangles (2026-12-08: the ragged rim showed through the weld)
  const outPos = [], outNormals = [], outIdx = [], used = new Map(), cutV = new Map(), rimIdx = new Set(), removed = [];
  const addOld = v => { let m = used.get(v); if (m === undefined) { m = outPos.length / 3; used.set(v, m); outPos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); if (normals) for (let q = 0; q < nStride; q++) outNormals.push(normals[v * nStride + q]); } return m; };
  const addCut = (a, b) => {   // the point of the edge a-b on the plane (a on the kept side, b on the far side)
    const key = a * 4294967296 + b; let m = cutV.get(key); if (m !== undefined) return m;
    const sa = sd(a), sb = sd(b), t = sa / (sa - sb); m = outPos.length / 3; cutV.set(key, m); rimIdx.add(m);
    for (let q = 0; q < 3; q++) outPos.push(P[a * 3 + q] + (P[b * 3 + q] - P[a * 3 + q]) * t);
    if (normals) { const nv = []; let la = 0, lm = 0; for (let q = 0; q < nStride; q++) { const x = normals[a * nStride + q], y = normals[b * nStride + q]; la += x * x; nv.push(x + (y - x) * t); lm += nv[q] * nv[q]; } const k = lm > 0 ? Math.sqrt(la / lm) : 1; for (const x of nv) outNormals.push(Math.round(x * k)); }
    return m;
  };
  const edgeKey = (a, b) => a < b ? a * 4294967296 + b : b * 4294967296 + a;
  const cutEdge = new Map();   // an edge shared by two clipped triangles must give both the same new vertex (keyed on the unordered pair, then oriented to the kept end)
  const cutAt = (a, b) => { const k = edgeKey(a, b); let m = cutEdge.get(k); if (m === undefined) { m = sd(a) >= 0 ? addCut(a, b) : addCut(b, a); cutEdge.set(k, m); } return m; };
  let removedCount = 0;
  for (let t = 0; t < nTri; t++) {
    const v = [indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2]], s = v.map(sd), nk = s.filter(x => x >= 0).length;
    if (nk === 3) { for (const x of v) outIdx.push(addOld(x)); continue; }
    removedCount++; removed.push(v);
    if (nk === 0) continue;
    // 1 or 2 vertices on the kept side: walk the triangle and keep the polygon on that side
    const poly = [];
    for (let k = 0; k < 3; k++) {
      const a = v[k], b = v[(k + 1) % 3], sa = s[k], sb = s[(k + 1) % 3];
      if (sa >= 0) poly.push(addOld(a));
      if ((sa >= 0) !== (sb >= 0)) poly.push(cutAt(a, b));
    }
    for (let k = 1; k + 1 < poly.length; k++) outIdx.push(poly[0], poly[k], poly[k + 1]);
  }
  const removedPts = [], removedTris = []; for (const tri of removed) { const t = tri.map(v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]); removedTris.push(t); for (const v of t) removedPts.push(v); }
  const rimPts = [...rimIdx].map(m => [outPos[m * 3], outPos[m * 3 + 1], outPos[m * 3 + 2]]);
  return {positions: Float32Array.from(outPos), indices: Uint32Array.from(outIdx), normals: normals ? Int16Array.from(outNormals) : null, removedTriangles: removedCount, removedPts, removedTris, rimPts};
}

function cutWholeTriangles(positions, indices, normals, n, d, nStride = 3) {
  const nTri = indices.length / 3, keep = new Uint8Array(nTri), P = positions;
  for (let t = 0; t < nTri; t++) {
    const a = indices[t * 3] * 3, b = indices[t * 3 + 1] * 3, c = indices[t * 3 + 2] * 3;
    // a triangle stays only when all three vertices lie on the kept side (a long triangle that reaches into the tail would leave a spike)
    const da = P[a] * n[0] + P[a + 1] * n[1] + P[a + 2] * n[2], db = P[b] * n[0] + P[b + 1] * n[1] + P[b + 2] * n[2], dc = P[c] * n[0] + P[c + 1] * n[1] + P[c + 2] * n[2];
    keep[t] = Math.min(da, db, dc) >= d ? 1 : 0;
  }
  // rim: edges of kept triangles whose other triangle was removed
  const edgeTris = new Map(), edgeKey = (a, b) => a < b ? a * 4294967296 + b : b * 4294967296 + a;
  for (let t = 0; t < nTri; t++) for (let k = 0; k < 3; k++) { const key = edgeKey(indices[t * 3 + k], indices[t * 3 + (k + 1) % 3]); const l = edgeTris.get(key); if (l) l.push(t); else edgeTris.set(key, [t]); }
  const rimV = new Set();
  for (const [key, l] of edgeTris) if (l.length === 2 && keep[l[0]] !== keep[l[1]]) { rimV.add(Math.floor(key / 4294967296)); rimV.add(key % 4294967296); }
  const used = new Map(), outPos = [], outNormals = [], outIdx = [], removed = [];
  for (let t = 0; t < nTri; t++) {
    if (!keep[t]) { removed.push([0, 1, 2].map(k => indices[t * 3 + k])); continue; }
    for (let k = 0; k < 3; k++) {
      const v = indices[t * 3 + k]; let m = used.get(v);
      if (m === undefined) { m = outPos.length / 3; used.set(v, m); outPos.push(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]); if (normals) for (let q = 0; q < nStride; q++) outNormals.push(normals[v * nStride + q]); }
      outIdx.push(m);
    }
  }
  const removedPts = [], removedTris = []; for (const tri of removed) { const t = tri.map(v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]); removedTris.push(t); for (const v of t) removedPts.push(v); }
  const rimPts = [...rimV].filter(v => used.has(v)).map(v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]);
  return {positions: Float32Array.from(outPos), indices: Uint32Array.from(outIdx), normals: normals ? Int16Array.from(outNormals) : null, removedTriangles: removed.length, removedPts, removedTris, rimPts};
}

/** The cut used for a groin pair: the arteries are cut along the plane (triangles across it are clipped); the veins keep the whole-triangle cut (a straight rim on the vein also changes which vessel the deep femoral vein end finds beside it, a pair the motion check has not seen). */
export function cutBeyondPlane(positions, indices, normals, n, d, nStride = 3, clip = true) {
  return clip ? clipAtPlane(positions, indices, normals, n, d, nStride) : cutWholeTriangles(positions, indices, normals, n, d, nStride);
}

/** For each of the four pairs: ids, the femoral top ring (centre F0, axis `af` pointing up, radius rF) and the cut plane, or `status` when the pair cannot be planned.
 *  parts: [{id, name}], load(id) => {positions, indices} in metres. A part name can occur in several parts (the external iliac vein has four): the one nearest the femoral top is the vessel. */
export function groinPlans(parts, load) {
  const plans = [];
  for (const [iName, fName] of GROIN_PAIRS) {
    const fp = parts.find(p => p.name === fName), cands = parts.filter(p => p.name === iName);
    if (!fp || !cands.length) { plans.push({iName, fName, status: 'vessel missing'}); continue; }
    const F = vertsOf(load(fp.id).positions), top = F.reduce((m, v) => v[1] > m[1] ? v : m, F[0]), Cf = F.filter(v => len(sub(v, top)) < .022), cf = mean(Cf);
    let af = axisOf(Cf); if (dot(af, sub(top, cf)) < 0) af = af.map(x => -x);
    const rg = ringAround(F, top, af), F0 = rg ? rg.c : add(top, af, -.0015), rF = rg ? rg.r : .002;
    let ip = null, best = Infinity;
    for (const c of cands) { for (const v of vertsOf(load(c.id).positions)) { const dd = len(sub(v, F0)); if (dd < best) { best = dd; ip = c; } } }
    const g = load(ip.id), d = dot(F0, af) + CUT_MARGIN;
    const clip = /artery/i.test(iName), cut = cutBeyondPlane(g.positions, g.indices, null, af, d, 3, clip);
    if (!cut.removedTriangles || cut.rimPts.length < 4) { plans.push({iName, fName, iId: ip.id, fId: fp.id, status: 'nothing beyond the femoral top'}); continue; }
    // the axis of the iliac vessel at the rim, pointing out of the remaining mesh: from the remaining vertices around the rim to the rim
    const Rc0 = mean(cut.rimPts), keptV = vertsOf(cut.positions), rimR0 = cut.rimPts.reduce((a, v) => a + len(sub(v, Rc0)), 0) / cut.rimPts.length;
    const near0 = keptV.filter(v => len(sub(v, Rc0)) < Math.max(.012, rimR0 * 3) && len(sub(v, Rc0)) > rimR0 * .8), ar = near0.length >= 3 ? unit(sub(Rc0, mean(near0))) : af.map(x => -x);
    // the rim of a cut through coarse triangles is ragged: the centre and the radius come from the vertices of the last few millimetres behind it (their distance to the axis, median)
    const slab = keptV.filter(v => { const a = dot(sub(v, Rc0), ar); return a < .001 && a > -.008 && len(sub(v, Rc0)) < .016; });
    const Rc = slab.length >= 4 ? add(mean(slab), ar, dot(sub(Rc0, mean(slab)), ar)) : Rc0, perp = slab.map(v => { const d = sub(v, Rc), a = dot(d, ar); return len([d[0] - a * ar[0], d[1] - a * ar[1], d[2] - a * ar[2]]); }).sort((x, y) => x - y);
    const rimR = perp.length >= 4 ? perp[Math.floor(perp.length / 2)] : rimR0;
    plans.push({iName, fName, iId: ip.id, fId: fp.id, status: 'ok', F0, af, rF, rim: {c: Rc, r: rimR, axis: ar, n: cut.rimPts.length, raggedRadius: rimR0}, plane: {n: af, d, clip}, removedTriangles: cut.removedTriangles, removedPts: cut.removedPts, removedTris: cut.removedTris});
  }
  return plans;
}

/** Distance from a point to the closest point of a triangle. */
export function pointTriangleDistance(p, a, b, c) {
  const ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap);
  if (d1 <= 0 && d2 <= 0) return len(ap);
  const bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp); if (d3 >= 0 && d4 <= d3) return len(bp);
  const vc = d1 * d4 - d3 * d2; if (vc <= 0 && d1 >= 0 && d3 <= 0) return len(sub(p, add(a, ab, d1 / (d1 - d3))));
  const cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp); if (d6 >= 0 && d5 <= d6) return len(cp);
  const vb = d5 * d2 - d1 * d6; if (vb <= 0 && d2 >= 0 && d6 <= 0) return len(sub(p, add(a, ac, d2 / (d2 - d6))));
  const va = d3 * d6 - d5 * d4; if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) return len(sub(p, add(b, sub(c, b), (d4 - d3) / ((d4 - d3) + (d5 - d6)))));
  const den = 1 / (va + vb + vc); return len(sub(p, add(add(a, ab, vb * den), ac, vc * den)));
}
/** Whether a point lies within `within` metres of the removed part of an external iliac mesh (its triangles), for deciding which ends and targets belonged to the tail. */
export const nearRemoved = (plan, p, within) => plan.status === 'ok' && plan.removedTris.some(t => pointTriangleDistance(p, t[0], t[1], t[2]) < within);

/** The centre line of a vessel mesh from its top ring downwards (`step` metres at a time, `n` steps): the femoral vessel bends, so a straight line down its first 22 mm leaves the lumen further down. Each point is the lateral mean
 *  of the vertices within 4 mm along the local axis (coarse meshes have a ring every 3 to 4 mm, so a thinner slice can be empty), the axis is the direction between the last two points. radius = mean distance of those vertices to the line.
 *  Returns [{c, r, s}] (s = arc length from the top ring); stops where fewer than 6 vertices are near. */
export function centreLine(positions, F0, af, rF, n = 40, step = .0015) {
  const V = vertsOf(positions), out = [{c: F0, r: rF, s: 0}]; let a = af.map(x => -x), c = F0;
  for (let k = 1; k <= n; k++) {
    let p = add(c, a, step), win = [];
    for (let it = 0; it < 3; it++) {
      win = V.filter(v => { const d = sub(v, p); return Math.abs(dot(d, a)) < .004 && len(d) < rF * 3 + .004; }); if (win.length < 6) break;
      const m = mean(win), d = sub(m, p), ax = dot(d, a); p = add(p, [d[0] - ax * a[0], d[1] - ax * a[1], d[2] - ax * a[2]]);
    }
    if (win.length < 6) break;
    const r = win.reduce((q, v) => { const d = sub(v, p), ax = dot(d, a); return q + len([d[0] - ax * a[0], d[1] - ax * a[1], d[2] - ax * a[2]]); }, 0) / win.length;
    a = unit(add(a, unit(sub(p, c)), 1)); out.push({c: p, r, s: out[k - 1].s + len(sub(p, c))}); c = p;
  }
  return out;
}
