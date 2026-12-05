// Rebuilds a crumpled thin vessel mesh as a clean swept tube (2026-12-05, user: the gluteal veins of the pelvis read as stacked bars and flat fans).
// A few source meshes (the superior gluteal veins, a stretch of the inferior gluteal vein) are not tubes any more: rings are misaligned, a few huge flat triangles stand where a ring should be, and smoothing only
// rounds the mess. The centre line is found by tracking from one end through the vertices (a window of vertices around each step, trimmed so that stray fan vertices do not pull it), the radius is the median distance of
// those vertices to the line, and the tube is swept along the smoothed line with `sides` facets. Pure geometry on positions in metres.
import {tube} from './nerve-schematics.mjs';
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, s = 1) => [a[0] + b[0] * s, a[1] + b[1] * s, a[2] + b[2] * s], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const median = xs => { const s = [...xs].sort((p, q) => p - q); return s.length ? s[s.length >> 1] : 0; };
const perp = (d, a) => { const x = dot(d, a); return len([d[0] - x * a[0], d[1] - x * a[1], d[2] - x * a[2]]); };

/** Unique vertices of the mesh. */
const uniqueVertices = positions => { const seen = new Set(), out = []; for (let i = 0; i < positions.length; i += 3) { const k = `${Math.round(positions[i] * 1e6)},${Math.round(positions[i + 1] * 1e6)},${Math.round(positions[i + 2] * 1e6)}`; if (!seen.has(k)) { seen.add(k); out.push([positions[i], positions[i + 1], positions[i + 2]]); } } return out; };

/** Points on the surface of the mesh, `spacing` metres apart or closer (a thin tail of the vessel is a few long strips with a vertex every centimetre, so the vertices alone do not cover it). */
const surfacePoints = (positions, indices, spacing = .0008) => {
  const out = [], P = positions, at = i => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
  for (let t = 0; t < indices.length; t += 3) {
    const a = at(indices[t]), b = at(indices[t + 1]), c = at(indices[t + 2]), n = Math.min(40, Math.max(1, Math.ceil(Math.max(len(sub(b, a)), len(sub(c, a)), len(sub(c, b))) / spacing)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) { const u = i / n, v = j / n, w = 1 - u - v; out.push([a[0] * w + b[0] * u + c[0] * v, a[1] * w + b[1] * u + c[1] * v, a[2] * w + b[2] * u + c[2] * v]); }
  }
  return out;
};

/** Principal axis of a point set (power iteration on the covariance). */
const axisOf = V => {
  const c = [0, 1, 2].map(k => V.reduce((s, v) => s + v[k], 0) / V.length), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const v of V) { const d = sub(v, c); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j]; }
  let a = unit([1, .7, .4]); for (let k = 0; k < 60; k++) a = unit([0, 1, 2].map(i => cov[i][0] * a[0] + cov[i][1] * a[1] + cov[i][2] * a[2]));
  return {c, a};
};

/** Track the centre line from the end of the part along its principal axis. Returns [{c, r}] (centre, radius), one per `step` metres.
 *  `rGuess` is the radius of the tube at the start (metres), the window is 3 radii wide. */
export function trackCentreLine(V, {step = .0015, rGuess = .0012, maxSteps = 400, radiusPercentile = .15, verts = null, anchor = null} = {}) {
  const {c, a} = axisOf(V), t = V.map(v => dot(sub(v, c), a));
  // start at the low end: the mean of the vertices within 2 radii of the extreme
  let i0 = 0; for (let i = 1; i < V.length; i++) if (t[i] < t[i0]) i0 = i;
  // with an anchor (the point where the vessel drains into its trunk) the track starts at the surface point farthest from it and heads for it
  if (anchor) { let far = -1; for (let i = 0; i < V.length; i++) { const d = len(sub(V[i], anchor)); if (d > far) { far = d; i0 = i; } } }
  const near0 = V.filter(v => len(sub(v, V[i0])) < 3 * rGuess);
  let p = [0, 1, 2].map(k => near0.reduce((s, v) => s + v[k], 0) / near0.length), dir = anchor ? unit(sub(anchor, V[i0])) : a, r = rGuess;
  // the principal axis of the whole mesh can be tilted by a fan or a side branch: the start direction comes from the surface within 6 mm of the start
  const local = V.filter(v => len(sub(v, p)) < .006); if (local.length > 30) { let la = axisOf(local).a; if (dot(la, dir) < 0) la = la.map(x => -x); dir = la; }
  const out = [{c: p, r}];
  for (let n = 0; n < maxSteps; n++) {
    if (anchor) dir = unit(add(dir, unit(sub(anchor, p)), .3));   // a gentle pull towards the anchor: the track does not wander off into the other arm of a crumpled loop
    let q = add(p, dir, step), win = [];
    for (let it = 0; it < 3; it++) {
      win = V.filter(v => { const d = sub(v, q); return Math.abs(dot(d, dir)) < 1.6 * step + r && perp(d, dir) < 3 * r + .0008; });
      if (win.length < 3) break;
      // trimmed centre: the median of the window on each axis keeps stray fan vertices from pulling the line aside
      let m = [0, 1, 2].map(k => median(win.map(v => v[k])));
      // a sheet or a fan inside the window drags the median sideways: keep the points near the first estimate (2 radii) and take the median again
      const keep = win.filter(v => len(sub(v, m)) < 2.2 * r + .0004); if (keep.length >= 3) m = [0, 1, 2].map(k => median(keep.map(v => v[k])));
      const d = sub(m, q), ax = dot(d, dir);
      q = add(q, [d[0] - ax * dir[0], d[1] - ax * dir[1], d[2] - ax * dir[2]]);
    }
    if (win.length < 3) break;
    if (anchor && len(sub(q, anchor)) < 2.5 * step) { out.push({c: anchor, r: Math.max(.0004, r)}); break; }
    // the end of the vessel: when the surface ahead of this step is shorter than a step, the line ends where the surface ends (a step beyond it would stand out of the vessel)
    const ahead = Math.max(...win.filter(v => perp(sub(v, q), dir) < 2.2 * r + .0004).map(v => dot(sub(v, q), dir)));
    if (ahead < .7 * step) {
      // a crumpled stretch can have no surface just ahead and plenty a few millimetres further on: the track only ends when there is none within 12 mm
      const far = V.filter(v => { const d = sub(v, q), a = dot(d, dir); return a > 0 && a < .012 && perp(d, dir) < 4 * r + .002; });
      if (far.length >= 25) { q = [0, 1, 2].map(k => median(far.map(v => v[k]))); }
      else { const e = add(q, dir, Math.min(0, ahead - .0003)); if (len(sub(e, p)) > step * .3) out.push({c: e, r: out.at(-1).r}); break; }
    }
    // the radius: the vertices of the mesh lie on the wall (a decimated triangle crosses the lumen, so the points sampled on it do not); where a window holds too few vertices the low percentile of the samples is used
    const wv = verts ? verts.filter(v => { const d = sub(v, q); return Math.abs(dot(d, dir)) < 2.5 * step + r && perp(d, dir) < 3 * r + .0008; }) : [];
    const ds = (wv.length >= 5 ? wv : win).map(v => perp(sub(v, q), dir)).sort((x, y) => x - y), rr = wv.length >= 5 ? ds[ds.length >> 1] : ds[Math.floor(ds.length * radiusPercentile)];   // a low percentile (15 % by default; 75 % for a vein whose surface is a clean tube whose triangles cross the lumen): sheets and fans in the window lie far from the line
    if (len(sub(q, p)) < step * .3) break;
    dir = unit(add(dir, unit(sub(q, p)), 1)); r = Math.max(.0004, Math.min(.006, .5 * r + .5 * Math.max(.0005, rr))); out.push({c: q, r}); p = q;
  }
  if (anchor && out.length > 3) {
    // the line ends at the closest approach to the anchor and then joins it (what lies beyond is the other arm of a crumpled loop)
    let k = 0, m = Infinity; out.forEach((q, i) => { const d = len(sub(q.c, anchor)); if (d < m) { m = d; k = i; } });
    if (m < .012) { out.length = k + 1; if (m > .0008) out.push({c: anchor, r: out[k].r}); else out[k].c = anchor; }
  }
  return out;
}

/** Smoothed radius profile r(u), u in 0..1 (running median of 5, then linear interpolation). */
const radiusProfile = (line, capScale = 1.5) => {
  // a crumpled stretch (stacked sheets) inflates the measured radius there: no stretch is wider than `capScale` times the 30th percentile of the whole line (and never wider than 3.5 mm); a vein that really widens towards one end (the inferior gluteal vein) is swept with a large capScale
  const sorted = line.map(x => x.r).sort((p, q) => p - q), cap = Math.min(.0035, capScale * sorted[Math.floor(sorted.length * .3)]);
  const R = line.map((q, i) => Math.min(cap, median(line.slice(Math.max(0, i - 2), i + 3).map(x => x.r))));
  return u => { const x = Math.max(0, Math.min(1, u)) * (R.length - 1), i = Math.floor(x), f = x - i; return R[i] + (R[Math.min(i + 1, R.length - 1)] - R[i]) * f; };
};

/** Douglas-Peucker: the fewest points that keep the line within `tol` metres (the track winds through stacked layers of a crumpled mesh; the simplified line goes straight through them). */
const simplify = (pts, tol) => {
  const keep = new Uint8Array(pts.length); keep[0] = keep[pts.length - 1] = 1;
  const rec = (i, j) => {
    let worst = -1, wd = tol; const ab = sub(pts[j], pts[i]), l2 = dot(ab, ab) || 1;
    for (let k = i + 1; k < j; k++) { const t = Math.max(0, Math.min(1, dot(sub(pts[k], pts[i]), ab) / l2)), d = len(sub(pts[k], add(pts[i], ab, t))); if (d > wd) { wd = d; worst = k; } }
    if (worst >= 0) { keep[worst] = 1; rec(i, worst); rec(worst, j); }
  };
  rec(0, pts.length - 1); return pts.filter((q, i) => keep[i]);
};
/** The track of a crumpled stretch can wind back on itself (stacked layers): when a point comes within `gap` metres of an earlier one after having travelled further than `3 * gap` from it along the line, the loop between them is cut. */
const cutLoops = (pts, gap) => {
  const out = [];
  for (const q of pts) {
    let cut = -1; let travelled = 0;
    for (let k = out.length - 1; k >= 1; k--) { travelled += len(sub(out[k], out[k - 1])); if (travelled > 3 * gap && travelled < 8 * gap && len(sub(q, out[k - 1])) < gap) cut = k - 1; }
    if (cut >= 0) out.length = cut + 1;
    out.push(q);
  }
  return out;
};
/** Laplacian smoothing of an open polyline, end points fixed. */
const relax = (pts, rounds) => { let P = pts.map(q => [...q]); for (let r = 0; r < rounds; r++) P = P.map((q, i) => i === 0 || i === P.length - 1 ? q : [0, 1, 2].map(k => .25 * P[i - 1][k] + .5 * q[k] + .25 * P[i + 1][k])); return P; };

/** Catmull-Rom through the points, resampled every `step` metres (the end points are kept). */
const splineDense = (pts, step) => {
  const at = i => pts[Math.max(0, Math.min(pts.length - 1, i))], out = [pts[0]];
  for (let k = 0; k < pts.length - 1; k++) {
    const p0 = at(k - 1), p1 = at(k), p2 = at(k + 1), p3 = at(k + 2), n = Math.max(1, Math.ceil(len(sub(p2, p1)) / step));
    for (let i = 1; i <= n; i++) { const t = i / n; out.push([0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t ** 3))); }
  }
  return out;
};

/** One swept tube along the tracked line of the surface points `V`: {positions, indices, line, path} or null when there is no usable line. */
const sweepOne = (V, {sides, rGuess, tol, capScale, radiusPercentile, verts, taper = {}, anchor}) => {
  const line = trackCentreLine(V, {rGuess, radiusPercentile, verts, anchor}); if (line.length < 4) return null;
  const prof = radiusProfile(line, capScale), path = simplify(relax(cutLoops(line.map(q => q.c), .0025), 4), tol);
  if (path.length < 2) return null;
  // the spline through the simplified path, one point per millimetre, so that the position along the tube (0..1) is the arc length and a taper of a given length can be laid on an end
  const dense = splineDense(path, .001), total = dense.reduce((a, q, i) => i ? a + len(sub(q, dense[i - 1])) : 0, 0) || 1;
  const taperAt = (sTip, L) => L > 0 && sTip < L ? Math.sqrt(Math.max(0, 1 - (1 - sTip / L) ** 2)) : 1;   // 0 at the tip, 1 at distance L
  const swept = tube(dense, u => prof(u) * Math.max(.06, taperAt(u * total, taper.start ?? 0)) * Math.max(.06, taperAt((1 - u) * total, taper.end ?? 0)), 0, dense.length - 1, sides);
  return {positions: swept.positions, indices: swept.indices, line, path};
};

/** The vessel as swept tubes: the main line, then up to `maxBranches` branches (off by default: a flat fan of a crumpled mesh, 4 mm wide, passes for a thin tube, so a branch is only taken where asked for; the surface further than 3 mm from every tube so far, at least 150 sample points and 6 mm long), which a mesh of the vessel and its small tributary carries.
 *  Returns {positions, indices, line, paths, branches, coverage} or null; coverage is the share of the source surface points within 2.5 mm of a path vertex. */
export function resweepTube(positions, indices, {sides = 10, rGuess, tol = .0007, maxBranches = 0, capScale = 1.5, radiusPercentile = .15, taper = {}, anchor = null} = {}) {
  const V = surfacePoints(positions, indices), verts = uniqueVertices(positions), main = sweepOne(V, {sides, rGuess, tol, capScale, radiusPercentile, verts, taper, anchor}); if (!main) return null;
  const parts = [main], dense = p => { const out = []; for (let k = 1; k < p.length; k++) { const n = Math.max(1, Math.ceil(len(sub(p[k], p[k - 1])) / .001)); for (let i = 0; i < n; i++) out.push(add(p[k - 1], sub(p[k], p[k - 1]), i / n)); } out.push(p.at(-1)); return out; };
  let covered = parts.flatMap(q => dense(q.path)), branches = 0;
  for (let b = 0; b < maxBranches; b++) {
    const rest = V.filter(v => { let m = Infinity; for (const q of covered) { const d = len(sub(v, q)); if (d < m) m = d; if (m < .003) return false; } return true; });
    if (rest.length < 150) break;
    const br = sweepOne(rest, {sides, rGuess: .0008, tol}); if (!br || len(sub(br.path[0], br.path.at(-1))) < .006) break;
    // a branch is a tube: most of its surface points lie within two radii of its path; a flat fan does not
    const bp = dense(br.path), rb = median(br.line.map(q => q.r)); let fit = 0; for (const v of rest) { let m = Infinity; for (const q of bp) { const d = len(sub(v, q)); if (d < m) m = d; if (m < 2 * rb + .0008) break; } if (m < 2 * rb + .0008) fit++; }
    if (fit / rest.length < .45) break;
    parts.push(br); covered = covered.concat(dense(br.path)); branches++;
  }
  const pos = [], idx = []; for (const q of parts) { const base = pos.length / 3; for (const x of q.positions) pos.push(x); for (const i of q.indices) idx.push(i + base); }
  let near = 0; for (const v of V) { let m = Infinity; for (const q of covered) { const d = len(sub(v, q)); if (d < m) m = d; if (m < .0025) break; } if (m < .0025) near++; }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx), line: main.line, path: main.path, branches, coverage: near / V.length};
}
