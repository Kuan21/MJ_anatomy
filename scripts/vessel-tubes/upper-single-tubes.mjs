// Single upper-limb arteries (the palmar arches) whose source mesh the one-vessel re-sweep (scripts/lib/vessel-resweep.mjs) does not cover completely: the palmar arches bend back on themselves. Each is rebuilt as one continuous round tube (16 sides) along the longest run through its own mesh; id and name stay as they are. A mesh whose longest run is
// not about as long as the mesh itself (it is several vessels in one) is left as it is.
// Not rebuilt on purpose: the axillary and brachial arteries. A tube over the axillary -> brachial -> radial chain was built and looked right, but the shoulder poses of `check:motion` open the pair of
// meshes at the joint (2.5-4.3 mm at 180 degrees of flexion; two meshes that share a ring or even identical vertices are paired by the check with neighbouring vertices whose weights differ by ~1.3 % per mm,
// and the axillary free end then looks for another vessel to join). Those two stay the smoothed source meshes; see docs/vessel-junction-repairs.md.
// Lives in scripts/vessel-tubes/ (not scripts/lib/): the paokao step cache hashes the whole of scripts/lib/.
import {leanWorld, sweepChain} from '../lib/leg-artery-tubes.mjs';
import {centrelineOf} from '../lib/leg-centreline.mjs';
import {resweepTube} from '../lib/vessel-resweep.mjs';
import {TriGrid} from '../lib/stability-geom.mjs';
import fs from 'node:fs';

export const UPPER_TUBE_SIDES = 16;
const smoothSeries = (v, passes = 3) => { let a = v.slice(); for (let p = 0; p < passes; p++) a = a.map((x, i) => (a[Math.max(0, i - 1)] + 2 * x + a[Math.min(a.length - 1, i + 1)]) / 4); return a; };
const medianFilter = (v, k = 2) => v.map((_, i) => { const w = v.slice(Math.max(0, i - k), i + k + 1).sort((x, y) => x - y); return w[w.length >> 1]; });
const smoothPoints = (P, passes) => { let Q = P.map(p => p.slice()); for (let k = 0; k < passes; k++) Q = Q.map((p, i) => i === 0 || i === Q.length - 1 ? p : [0, 1, 2].map(a => (Q[i - 1][a] + 2 * p[a] + Q[i + 1][a]) / 4)); return Q; };
/** Radius along `path` from the mesh itself: every vertex belongs to its nearest path point, and the radius there is a low percentile of those vertices' distances (side stubs and neighbouring vessels sit farther out and are left out). */
function radiiFromMesh(path, positions, pct = .2) {
  const bins = path.map(() => []);
  for (let i = 0; i < positions.length; i += 3) { let best = 0, bd = Infinity; for (let k = 0; k < path.length; k++) { const d = (positions[i] - path[k][0]) ** 2 + (positions[i + 1] - path[k][1]) ** 2 + (positions[i + 2] - path[k][2]) ** 2; if (d < bd) { bd = d; best = k; } } if (bd < .006 ** 2) bins[best].push(Math.sqrt(bd)); }
  const r = bins.map(b => b.length >= 3 ? b.sort((x, y) => x - y)[Math.floor(b.length * pct)] : NaN);
  const known = r.map((x, i) => (Number.isFinite(x) ? i : -1)).filter(i => i >= 0); if (!known.length) return r.map(() => .0015);
  return r.map((x, i) => { if (Number.isFinite(x)) return x; let a = -1, b = -1; for (const k of known) { if (k < i) a = k; else if (k > i && b < 0) b = k; } if (a < 0) return r[b]; if (b < 0) return r[a]; return r[a] + (r[b] - r[a]) * (i - a) / (b - a); });
}

// A thin vessel that lies on a bone must not be flattened against it (projecting the tube's vertices onto the bone surface turned the dorsal carpal, collateral and recurrent branches into flat ribbons): the whole centre line is lifted
// off the bone instead, to the tube radius plus 0.4 mm, and smoothed, so the tube stays a round tube that rests on the bone.
const LIMB_BONE = /^(?:(?:Left|Right) (?:humerus|radius|ulna|scapula|clavicle|scaphoid|lunate|triquetral|pisiform|trapezium|trapezoid|capitate|hamate|(?:first|second|third|fourth|fifth) metacarpal bone)|(?:Proximal|Middle|Distal) phalanx of (?:left|right) (?:thumb|index finger|middle finger|ring finger|little finger))$/;
function limbBoneGrid(w) {
  const grid = new TriGrid(.008);
  for (const e of w.entries) { if (e.system !== 'skeletal' || !LIMB_BONE.test(e.name)) continue; const g = e.load(); grid.add(e.id, Float32Array.from(g.positions), Uint32Array.from(g.indices)); }
  return grid;
}
function liftOffBone(path, rad, grid) {
  let P = path.map(p => p.slice());
  for (let round = 0; round < 3; round++) {
    for (let i = 0; i < P.length; i++) {
      const h = grid.nearest(P[i][0], P[i][1], P[i][2], .012); if (!h) continue;
      const need = rad[i] + .0004, sd = (P[i][0] - h.qx) * h.nx + (P[i][1] - h.qy) * h.ny + (P[i][2] - h.qz) * h.nz;
      if (sd < need) { P[i][0] += h.nx * (need - sd); P[i][1] += h.ny * (need - sd); P[i][2] += h.nz * (need - sd); }
    }
    P = smoothPoints(P, 2);
  }
  // final pass: no point is left inside the clearance (the smoothing may have moved one back)
  for (let i = 0; i < P.length; i++) {
    const h = grid.nearest(P[i][0], P[i][1], P[i][2], .012); if (!h) continue;
    const need = rad[i] + .0003, sd = (P[i][0] - h.qx) * h.nx + (P[i][1] - h.qy) * h.ny + (P[i][2] - h.qz) * h.nz;
    if (sd < need) { P[i][0] += h.nx * (need - sd); P[i][1] += h.ny * (need - sd); P[i][2] += h.nz * (need - sd); }
  }
  return P;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// the radial arteries are drawn a little wider than the swept radius measures: the radialis indicis branch and the dorsal carpal branches meet the trunk wall, and a thinner trunk would leave them a gap
const MEET = [['FJ2231', 'FJ2236'], ['FJ2283', 'FJ2288']], MEET_RADIUS = .0007;
const RADIUS_SCALE = {FJ2294: 1.1, FJ2242: 1.1, FJ2296: 1.15, FJ2244: 1.15};
// the radial arteries turn sharply at the wrist, where the radialis indicis and the dorsal carpal branches meet them: their course is followed more closely (a finer step, fewer smoothing passes) than the long straight vessels'
const FINE = {FJ2294: {step: .0015, passes: 2}, FJ2242: {step: .0015, passes: 2}, FJ2296: {step: .0015, passes: 2}, FJ2244: {step: .0015, passes: 2}};
// the ulnar artery goes on into the superficial palmar arch: its tube is carried on along the arch's own course up to the arch's end (the source meshes overlap over that stretch; leaving the tube short would open a gap at the arch's end)
// the radial arteries end in a blunt tip at the first metacarpal: the rounded cap of the new tube would otherwise stop short of where the branch that meets it ends, so the tube is carried on by about the radius of the cap
const DOME_EXTRA = {FJ2294: .0016, FJ2242: .0016, FJ2296: .0016, FJ2244: .0016, FJ2214: .0016, FJ2266: .0016};   // the anterior interosseous arteries end in a rounded tip that would otherwise stop 0.6 mm short of the end piece (a loose bead at close range)
// run: how far the tube is carried on, in metres along the arch's stub: to about 2 mm past the arch mesh's first end ring (the two arch meshes have it at different distances from the ulnar end: 14 and 22 mm); further, the tube's end would face the arch's far end instead
const CONTINUES_INTO = {FJ2310: {arch: 'Right superficial palmar arterial arch', run: .018}, FJ2258: {arch: 'Left superficial palmar arterial arch', run: .024}};
const SINGLES = [];
// The anterior circumflex humeral veins: the source mesh doubles back on itself (its centre line is 89 mm long in a 50 mm box, with a stub that ends in the air), so no single sweep follows it. The vein is the artery's companion:
// it is drawn along the centre line of the anterior circumflex humeral artery, 3.5 mm off it on the side away from the humerus, and starts on the wall of the axillary vein (the way the posterior circumflex humeral vein is drawn).
const FOLLOW = {FJ2213: 'FJ2212', FJ2265: 'FJ2264'};
// The cephalic veins carry the stumps of their tributaries (a fifth of their vertices lie more than 4 mm from the main stem); the tube follows the main stem and the tributaries keep their own meshes.
// The median antebrachial veins (FJ2234, FJ2286) carry short tributary stumps that stand out of the wall next to the posterior interosseous artery (8 % of their vertices): they were on the list but skipped by the 2 % rule, and the stumps read as blue spikes on the forearm.
const FAR_LIMIT = {FJ2220: .25, FJ2272: .25, FJ2234: .12, FJ2286: .12};
function followTube(w, e, artId, bones) {
  const art = w.entries.find(x => x.id === artId && x.system === 'arterial'); if (!art) return null;
  const ag = art.load(), vg = e.load(), side = e.name.split(' ')[0];
  let rings; try { rings = centrelineOf({positions: Float32Array.from(ag.positions), indices: Uint32Array.from(ag.indices)}); } catch { return null; }
  if (rings.length < 6) return null;
  let path = smoothPoints(rings.map(r => r.c), 4);
  // start at the end nearer the axillary vein, on its wall
  const wall = []; for (const x of w.entries) if (x.system === 'venous' && x.name === `${side} axillary vein`) { const g = x.load(); for (let i = 0; i < g.positions.length; i += 3) wall.push([g.positions[i], g.positions[i + 1], g.positions[i + 2]]); }
  if (!wall.length) return null;
  const near = p => wall.reduce((a, q) => dist(q, p) < dist(a, p) ? q : a, wall[0]);
  if (dist(near(path[0]), path[0]) > dist(near(path.at(-1)), path.at(-1))) path = path.slice().reverse();
  // away from the humerus: the outward normal of the nearest bone surface, smoothed along the course
  let nrm = path.map(p => { const h = bones.nearest(p[0], p[1], p[2], .03); return h ? [h.nx, h.ny, h.nz] : null; });
  let last = nrm.find(Boolean) ?? [0, 0, 1]; nrm = nrm.map(n => (last = n ?? last));
  for (let k = 0; k < 4; k++) nrm = nrm.map((n, i) => { const a = nrm[Math.max(0, i - 1)], b = nrm[Math.min(nrm.length - 1, i + 1)], v = [0, 1, 2].map(c => (a[c] + 2 * n[c] + b[c]) / 4), l = Math.hypot(...v) || 1; return v.map(x => x / l); });
  // the offset grows from nothing over the first 20 % of the course: the tube starts where the artery does, in the armpit, where the skin weights change quickly
  path = path.map((p, i) => { const f = Math.min(1, i / Math.max(1, .2 * (path.length - 1))); return [0, 1, 2].map(c => p[c] + nrm[i][c] * .0035 * f); });
  let vr; try { vr = centrelineOf({positions: Float32Array.from(vg.positions), indices: Uint32Array.from(vg.indices)}).map(r => r.r).filter(r => r > .0006).sort((a, b) => a - b); } catch { vr = []; }
  const r0 = Math.min(.0017, Math.max(.0010, vr.length ? vr[vr.length >> 1] : .0013));
  const rad = path.map((_, i) => r0 * (1 - .4 * Math.max(0, (i / (path.length - 1) - .7) / .3)));
  return {path, rad};
}

/** @returns Map partId -> {positions, indices, path, name, side, leg: false} */
export function buildUpperSingleTubes() {
  const w = leanWorld(), bones = limbBoneGrid(w), out = new Map(), pending = new Map(), ids = [...JSON.parse(fs.readFileSync(new URL('./upper-artery-ids.json', import.meta.url), 'utf8')), ...JSON.parse(fs.readFileSync(new URL('./upper-vein-ids.json', import.meta.url), 'utf8'))];
  // the vessels the one-vessel re-sweep covers completely: its course and radius, swept again as one continuous 16-sided tube that ends in a rounded tip (the same way as the leg arteries)
  for (const id of ids) {
    const e = w.entries.find(x => x.id === id && (x.system === 'arterial' || x.system === 'venous')); if (!e) continue;
    if (FOLLOW[id]) { const f = followTube(w, e, FOLLOW[id], bones); if (f) pending.set(id, {...f, e}); continue; }
    const g = e.load(), geo = {positions: Float32Array.from(g.positions), indices: Uint32Array.from(g.indices)}, sw = resweepTube(geo.positions, geo.indices, {sides: 16});
    if (!sw) continue;
    // the one-vessel re-sweep must follow the whole mesh: nearly every vertex within 4 mm of its centre line (a vessel with a long stub or a branch fan is left as it is)
    { let farN = 0; const P = geo.positions; for (let q = 0; q < P.length; q += 3) { let m = Infinity; for (const l of sw.line) { const d = Math.hypot(P[q] - l.c[0], P[q + 1] - l.c[1], P[q + 2] - l.c[2]); if (d < m) m = d; if (m < .004) break; } if (m >= .004) farN++; } if (farN > (FAR_LIMIT[id] ?? .02) * (P.length / 3)) continue; }
    const fine = FINE[id] ?? {step: .003, passes: 4}, keep = [0]; let acc = 0; for (let i = 1; i < sw.line.length; i++) { acc += dist(sw.line[i].c, sw.line[i - 1].c); if (acc >= fine.step || i === sw.line.length - 1) { keep.push(i); acc = 0; } }
    let path = smoothPoints(keep.map(i => sw.line[i].c), fine.passes), rad = smoothSeries(medianFilter(keep.map(i => sw.line[i].r * (RADIUS_SCALE[id] ?? 1)), 2), 6);
    if (DOME_EXTRA[id]) {
      const atFirst = path[0][1] < path.at(-1)[1], end = atFirst ? path[0] : path.at(-1), prev = atFirst ? path[2] : path.at(-3), dir = [0, 1, 2].map(a => end[a] - prev[a]), dl = Math.hypot(...dir) || 1, tip = [0, 1, 2].map(a => end[a] + dir[a] / dl * DOME_EXTRA[id]);
      path = atFirst ? [tip, ...path] : [...path, tip]; rad = atFirst ? [rad[0], ...rad] : [...rad, rad.at(-1)];
    }
    if (CONTINUES_INTO[id]) {
      // beyond its end the ulnar mesh is followed by the first stretch of the arch mesh (a stub 15 to 20 mm long that carries on in the same direction): the tube is carried on through that stub, one point per 2 mm slice at the centre of the arch's
      // vertices that lie within 5 mm of the line the ulnar was heading along
      const arch = w.find(CONTINUES_INTO[id].arch).filter(x => x.system === 'arterial')[0], ag = arch?.load();
      if (ag) {
        const P = ag.positions;
        const atFirst = path[0][1] < path.at(-1)[1], end = atFirst ? path[0] : path.at(-1), prev = atFirst ? path[Math.min(4, path.length - 1)] : path[Math.max(0, path.length - 5)];
        let d = [0, 1, 2].map(a => end[a] - prev[a]); { const l = Math.hypot(...d) || 1; d = d.map(x => x / l); }
        // tracking: from the end of the tube, step 2 mm along the current direction and move to the centre of the arch's vertices within 2.5 mm of that point (the stub bends, and its mesh has a 6 mm hole where it is only a few long triangles, so a
        // missed step is tried again at 4 mm); stop at 18 mm or when nothing is found
        const ext = []; let c = end, run = 0, miss = 0;
        while (run < CONTINUES_INTO[id].run && miss < 6) {
          const step = (miss + 1) * .002, q = [0, 1, 2].map(a => c[a] + d[a] * step); let n = 0; const sum = [0, 0, 0];
          for (let k = 0; k < P.length; k += 3) if (Math.hypot(P[k] - q[0], P[k + 1] - q[1], P[k + 2] - q[2]) < .003 + miss * .0007) { n++; sum[0] += P[k]; sum[1] += P[k + 1]; sum[2] += P[k + 2]; }
          if (n < 2) { miss++; continue; }
          const nc = sum.map(x => x / n), v = [0, 1, 2].map(a => nc[a] - c[a]), vl = Math.hypot(...v); if (vl < .0008) { miss++; continue; }
          d = d.map((x, a) => .5 * x + .5 * v[a] / vl); { const l = Math.hypot(...d) || 1; d = d.map(x => x / l); }
          ext.push(nc); c = nc; run += vl; miss = 0;
        }
        if (ext.length >= 2) {
          const r0 = atFirst ? rad[0] : rad.at(-1), taperTo = Math.min(r0, .0009), acc = [0]; ext.forEach((q, k) => acc.push(acc[k] + dist(q, k ? ext[k - 1] : end))); const rr = ext.map((_, k) => { const t = Math.max(0, Math.min(1, (acc[k + 1] - .004) / Math.max(.001, acc.at(-1) - .004))); return r0 + (taperTo - r0) * t; });
          path = smoothPoints(atFirst ? [...ext.slice().reverse(), ...path] : [...path, ...ext], 2); rad = atFirst ? [...rr.slice().reverse(), ...rad] : [...rad, ...rr];
        }
      }
    }
    pending.set(id, {path, rad, e});
  }
  // vessels whose source meshes touch end to end (the dorsal carpal arch is the radial and ulnar dorsal carpal branches meeting): each tube is carried on to the other's end point with a radius that is not allowed to fall away, so the two overlap and the arch stays closed
  for (const [a, b] of MEET) {
    const A = pending.get(a), B = pending.get(b); if (!A || !B) continue;
    let best = Infinity, ia = 0, ib = 0;
    for (const i of [0, A.path.length - 1]) for (const j of [0, B.path.length - 1]) { const d = dist(A.path[i], B.path[j]); if (d < best) { best = d; ia = i; ib = j; } }
    if (best > .006) continue;
    const join = (X, ix, other) => { const r = Math.max(X.rad[ix], MEET_RADIUS); if (ix === 0) { X.path = [other.slice(), ...X.path]; X.rad = [r, ...X.rad]; } else { X.path = [...X.path, other.slice()]; X.rad = [...X.rad, r]; } };
    const pa = A.path[ia].slice(), pb = B.path[ib].slice(), mid = [0, 1, 2].map(k => (pa[k] + pb[k]) / 2);
    join(A, ia, mid); join(B, ib, mid);
    for (const X of [A, B]) { const n = X.rad.length, i0 = X.path[0] === mid || dist(X.path[0], mid) < 1e-9 ? 0 : n - 1; for (let k = 0; k < 4; k++) { const i = i0 === 0 ? k : n - 1 - k; X.rad[i] = Math.max(X.rad[i], MEET_RADIUS * (1 - k * .2)); } }
  }
  for (const [id, { path: p0, rad, e }] of pending) {
    const path = liftOffBone(p0, rad, bones);
    const [one] = sweepChain([{path, rad}], {sides: UPPER_TUBE_SIDES, per: 2});
    out.set(id, {positions: one.positions, indices: one.indices, path: one.path, name: e.name, side: e.name.split(' ')[0], leg: false});
  }
  for (const name of SINGLES) {
    const list = w.find(name).filter(e => e.system === 'arterial'); if (list.length !== 1) continue;
    const e = list[0], g = e.load(), geo = {positions: Float32Array.from(g.positions), indices: Uint32Array.from(g.indices)};
    let rings; try { rings = centrelineOf(geo); } catch { continue; }
    if (rings.length < 6) continue;
    const bb = [0, 1, 2].map(a => { let lo = Infinity, hi = -Infinity; for (let i = a; i < geo.positions.length; i += 3) { lo = Math.min(lo, geo.positions[i]); hi = Math.max(hi, geo.positions[i]); } return hi - lo; }), diag = Math.hypot(...bb);
    let run = 0; for (let i = 1; i < rings.length; i++) run += dist(rings[i].c, rings[i - 1].c);
    if (process.env.UPPER_TUBE_LOG) console.log(`${name}: run ${(run * 1000).toFixed(0)} mm, mesh diagonal ${(diag * 1000).toFixed(0)} mm`);
    if (run < .8 * diag || run > 1.8 * diag) continue;
    const path = smoothPoints(rings.map(r => r.c), 4), rad = smoothSeries(medianFilter(radiiFromMesh(path, geo.positions), 3), 8);
    const [one] = sweepChain([{path, rad}], {sides: UPPER_TUBE_SIDES, per: 2});
    out.set(e.id, {positions: one.positions, indices: one.indices, path: one.path, name: e.name, side: name.split(' ')[0], leg: false});
  }
  return out;
}
