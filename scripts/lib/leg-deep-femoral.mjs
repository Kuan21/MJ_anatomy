// Centreline of the deep femoral artery (the thigh's main muscular artery): from the femoral artery 3–5 cm below the inguinal ligament, back and lateral behind the femoral vessels, beside the deep femoral vein.
// One function for both users: the stream step (scripts/lib/leg-artery-tubes.mjs, which hangs the circumflex branches on it) and the schematic-vessel step (scripts/paokao-structures/lower-limb.mjs, which draws the artery itself),
// so the branches start exactly on the tube that is drawn.
import {closest, meshOf} from './heart-geom.mjs';
const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], len = a => Math.hypot(a[0], a[1], a[2]), unit = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

/** Centre of a tube-like mesh in the horizontal slab at height y (several branches: the one nearest to `near`); same rule as the util used by the schematic step. */
function axisAt(verts, y, near, half = .002) {
  let slab = [], h = half; for (; h < .02 && !slab.length; h *= 1.6) slab = verts.filter(v => Math.abs(v[1] - y) < h);
  if (!slab.length) throw new Error(`deep femoral artery: nothing near y=${y}`);
  const seed = slab.reduce((a, v) => len(sub(v, near)) < len(sub(a, near)) ? v : a, slab[0]);
  const near6 = slab.filter(v => Math.hypot(v[0] - seed[0], v[2] - seed[2]) < .006);
  return [0, 1, 2].map(a => near6.reduce((s, v) => s + v[a], 0) / near6.length);
}

const YS = [.850, .812, .775, .738, .700, .662, .625];
/** sx: -1 right, +1 left; femoralVerts/veinVerts: [[x,y,z]]; femoralPath: the centreline of the femoral tube. */
export function deepFemoralPath({sx, femoralVerts, femoralPath, veinVerts}) {
  const f = y => axisAt(femoralVerts, y, [sx * .05, y, .035]), v = y => axisAt(veinVerts, y, [sx * .065, y, .026]);
  const p0 = f(.855), start = femoralPath?.length ? femoralPath.reduce((a, q) => len(sub(q, p0)) < len(sub(a, p0)) ? q : a, femoralPath[0]) : p0;
  let pts = [start, ...YS.slice(1).map(y => { const q = v(y); return [q[0] + sx * -.005, q[1], q[2] - .005]; })];
  // the vein's course steps 10 mm backwards between the 4th and 5th waypoint: three passes of smoothing give a curve with no kink for the surface to pinch at
  for (let k = 0; k < 3; k++) { const q = pts.map(p => p.slice()); for (let i = 1; i < q.length - 1; i++) for (let a = 0; a < 3; a++) q[i][a] = pts[i][a] * .5 + (pts[i - 1][a] + pts[i + 1][a]) * .25; pts = q; }
  return pts;
}
export const DEEP_FEMORAL_RADIUS = [.0019, .0013];

/** The four perforating arteries: from the rod of the deep femoral artery (the fourth is the rod's own end) back through adductor magnus to the linea aspera, the ridge down the back of the femoral shaft, where each one runs
 *  on along the bone towards the next one below it (the perforating arteries anastomose in a chain along the linea aspera). Each one has its own length and its own slope, so the four do not look alike.
 *  `femur`: the bone as a mesh (heart-geom meshOf). Returns [{pts, r: [start, end]}] — the schematic step draws them, the stream step builds the atlas's set of perforating arteries along the same courses. */
export function deepFemoralPerforators({sx, dfaPts, veinVerts, femur}) {
  const v = y => { const q = axisAt(veinVerts, y, [sx * .065, y, .026]); return [q[0] + sx * -.005, q[1], q[2] - .005]; };
  const onRod = p => { let best = dfaPts[0], bd = Infinity; for (let i = 0; i < dfaPts.length - 1; i++) for (let k = 0; k <= 24; k++) { const q = lerp(dfaPts[i], dfaPts[i + 1], k / 24), d = len(sub(q, p)); if (d < bd) { bd = d; best = q; } } return best; };
  // the linea aspera: in every 4 mm slab of the shaft the vertices farthest back (the mean of those within 3 mm of the most posterior one), smoothed along the shaft, on the side of the bone this thigh is on
  const P = femur.positions, ridgeRaw = [];
  for (let y = .56; y <= .86; y += .004) {
    let zmin = Infinity; const slab = [];
    for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < .004 && sx * P[i] > 0) { slab.push([P[i], P[i + 1], P[i + 2]]); zmin = Math.min(zmin, P[i + 2]); }
    const near = slab.filter(q => q[2] < zmin + .003); if (!near.length) continue;
    ridgeRaw.push([0, 1, 2].map(a => near.reduce((s, q) => s + q[a], 0) / near.length));
  }
  // the shaft is nearly straight: the ridge is smoothed hard along the shaft so that the noise of the coarse surface does not make the arteries wander
  let ridge = ridgeRaw; for (let k = 0; k < 30; k++) ridge = ridge.map((q, i) => i === 0 || i === ridge.length - 1 ? q : [0, 1, 2].map(a => (ridge[i - 1][a] + 2 * q[a] + ridge[i + 1][a]) / 4));
  const ridgeAt = y => { let i = 1; while (i < ridge.length - 1 && ridge[i][1] < y) i++; const a = ridge[i - 1], b = ridge[i], t = Math.min(1, Math.max(0, (y - a[1]) / ((b[1] - a[1]) || 1e-9))); return lerp(a, b, t); };
  const hug = (y, off) => { const c = closest(femur, ridgeAt(y)); return add(c.point, c.normal.map(x => x * off)); };
  const chaikin = (pts, passes) => { let q = pts; for (let k = 0; k < passes; k++) { const n = [q[0]]; for (let i = 0; i < q.length - 1; i++) { n.push(lerp(q[i], q[i + 1], .25), lerp(q[i], q[i + 1], .75)); } n.push(q[q.length - 1]); q = n; } return q; };
  // the turn from the way in to the way down the bone is a quadratic bend with 18 mm legs (no elbow): P1 -> (corner t) -> P2
  const bend = (P1, T, P2, n = 9) => Array.from({length: n}, (_, i) => { const u = (i + 1) / (n + 1), a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return [0, 1, 2].map(k => a * P1[k] + b * T[k] + c * P2[k]); });
  // level on the rod, how far below it the artery meets the bone, how far it runs on down the bone, clearance from the bone surface
  const SPEC = [{y: .790, drop: .026, run: .030, off: .0065}, {y: .735, drop: .034, run: .040, off: .0070}, {y: .680, drop: .030, run: .034, off: .0065}, {y: .628, drop: .022, run: .024, off: .0075}];
  return SPEC.map(({y, drop, run, off}, k) => {
    const last = k === 3, o = last ? dfaPts[dfaPts.length - 1] : onRod(v(y)), yb = y - drop, t = hug(yb, off);
    const dIn = unit(sub(t, o)), lIn = Math.min(.022, .5 * len(sub(t, o))), lOut = .014;
    const P1 = sub(t, dIn.map(x => x * lIn)), P2 = hug(yb - lOut, off);
    const along = [.4, .7, 1].map(f => hug(yb - lOut - (run - lOut) * f, off));
    let pts = chaikin([o, lerp(o, P1, .5), P1, ...bend(P1, t, P2), P2, ...along], 1);
    // the straight runs between the control points can cut through the bone (the way in comes round the shaft from the front, the coarse surface has long facets): the course is cut into 3 mm steps and every step that is nearer
    // the surface than the tube's wall plus 2 mm (or inside) is put back to that distance along the facet normal, then the course is smoothed with its ends kept
    let need = (last ? .0013 : .0011) + .0034; const dense = [];
    for (let i = 0; i < pts.length - 1; i++) { const n = Math.max(1, Math.ceil(len(sub(pts[i + 1], pts[i])) / .003)); for (let j = 0; j < n; j++) dense.push(lerp(pts[i], pts[i + 1], j / n)); }
    dense.push(pts[pts.length - 1]); pts = dense;
    // the facet normals of the coarse surface jump from facet to facet: the push is worked out per point, smoothed along the course, and then applied, so the course bends instead of kinking
    const push = (want, sharp) => {
      let dl = pts.map((q, i) => { if (i < 3 || i === pts.length - 1) return [0, 0, 0]; const c = closest(femur, q), d = sub(q, c.point), sd = d[0] * c.normal[0] + d[1] * c.normal[1] + d[2] * c.normal[2]; return sd < want ? c.normal.map(x => x * (want - sd)) : [0, 0, 0]; });
      for (let k = 0; k < sharp; k++) dl = dl.map((q, i) => i === 0 || i === dl.length - 1 ? q : [0, 1, 2].map(a => (dl[i - 1][a] + 2 * q[a] + dl[i + 1][a]) / 4));
      pts = pts.map((q, i) => add(q, dl[i]));
    };
    const sm = n => { for (let pass = 0; pass < n; pass++) pts = pts.map((q, i) => i < 3 || i === pts.length - 1 ? q : [0, 1, 2].map(a => (pts[i - 1][a] + 2 * q[a] + pts[i + 1][a]) / 4)); };
    for (let round = 0; round < 10; round++) { push(need, 6); sm(2); }
    need = (last ? .0013 : .0011) + .0016;
    for (let round = 0; round < 6; round++) { push(need, 6); sm(2); }
    return {pts, r: [last ? .0013 : .0011, last ? .0008 : .0006]};
  });
}
