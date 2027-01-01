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

/** The four perforating arteries: from the rod of the deep femoral artery (the fourth is the rod's own end) back through adductor magnus to the hamstrings, each ending a little off the femoral shaft.
 *  `femur`: the bone as a mesh (heart-geom meshOf). Returns [{pts, r: [start, end]}] — the schematic step draws them, the stream step builds the atlas's set of perforating arteries along the same courses. */
export function deepFemoralPerforators({sx, dfaPts, veinVerts, femur}) {
  const v = y => { const q = axisAt(veinVerts, y, [sx * .065, y, .026]); return [q[0] + sx * -.005, q[1], q[2] - .005]; };
  const onRod = p => { let best = dfaPts[0], bd = Infinity; for (let i = 0; i < dfaPts.length - 1; i++) for (let k = 0; k <= 24; k++) { const q = lerp(dfaPts[i], dfaPts[i + 1], k / 24), d = len(sub(q, p)); if (d < bd) { bd = d; best = q; } } return best; };
  const onSurface = (p, off) => { const c = closest(femur, p); return add(c.point, c.normal.map(x => x * off)); };
  return [[.790, 0], [.735, 0], [.680, 0], [.628, 1]].map(([y, last]) => {
    const o = last ? dfaPts[dfaPts.length - 1] : onRod(v(y)), t = onSurface([sx * .085, y, -.045], last ? .014 : .010);   // the fourth ends a little farther off the coarse shaft surface (the measured wall stays clear of the bone)
    // each perforating artery reaches the bone side and turns down along the shaft, hugging the femur at the same distance (the straight 8 mm run on in its own direction ended in a needle that stuck out into the thigh: the perforating arteries
    // anastomose in a chain along the linea aspera, so the end is bent into the chain's direction), and keeps its width
    const d = sub(t, o), dl = len(d) || 1, dn = d.map(x => x / dl), R = .012, TURN = 80, STEPS = 6, ctr = add(t, [0, -R, 0]);
    // a bend of 12 mm radius through 80° (six steps of 13°, about 6 tube widths of radius) turns the vessel from its way in to the way down, then it runs 14 mm on down the shaft along the tangent of the bend
    // (bends of 3 mm and 6 mm radius still read as an elbow next to a 2 mm wide tube)
    const A = deg => { const th = deg * Math.PI / 180; return add(ctr, add(dn.map(x => x * R * Math.sin(th)), [0, R * Math.cos(th), 0])); }, tr = TURN * Math.PI / 180;
    const T = unit(add(dn.map(x => x * Math.cos(tr)), [0, -Math.sin(tr), 0])), end = A(TURN), bend = Array.from({length: STEPS}, (_, k) => A(TURN * (k + 1) / STEPS));
    return {pts: [o, lerp(o, t, .6), t, ...bend.slice(0, -1), end, add(end, T.map(x => x * .007)), add(end, T.map(x => x * .014))], r: [last ? .0013 : .0011, last ? .0010 : .0009]};
  });
}
