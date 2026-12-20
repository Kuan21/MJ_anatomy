// The schematic vagina shared by the uterus detail mode (scripts/organ-atlas/uterus.mjs) and the main female model (scripts/prepare-female.mjs), PP-07.
// A muscular tube flattened from front to back that runs up and back from the vaginal orifice to the collar round the cervix, swept along a gently curved line in the midsagittal plane.
// The upper end starts inside the cervicovaginal junction with the size of the reference collar there, so the two surfaces run on without a step. It is about 24 mm wide in the shaft.
// The lower end is the vaginal orifice and it stops at the plane of the vestibule: VESTIBULE below is the underside of the vestibular bulbs and the clitoral complex of the main model
// (scripts/lib/clitoris-place.mjs, y = 851 mm), so the tube never hangs below the structures that surround the introitus. It passes between the two bulbs, so the lowest part is narrow (the introitus, about 14 mm)
// and widens to the shaft over the next 2 cm above the bulbs; the rim is cut by the vestibule plane itself and flares a little, so it lies on that plane like the edge of an opening and not like the flat end of a pipe.
// The reference vagina mesh (upright, pear shaped, ending behind the vestibule) is not used. Metres, atlas frame (+y up, +z the front of the body).
import {sub, add, mul, len, unit, cross, verticesOf} from './organ-supply.mjs';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** The plane of the vestibule (the underside of the vestibular bulbs of the clitoral complex) and the centre of the vaginal orifice on it: between the two bulbs, behind the urethral orifice. */
export const VESTIBULE = {y: .8515, x: .0025, z: -.0215};

/** The height of the perineal body point and of the base of the perineal body in the female (m): the level of the upper part of the anal canal. It was the height of the lower end of the vagina before the vagina was cut
 *  at the vestibule plane; the perineal body, the perineal muscles that end on it and the anal canal keep their place when the vagina is shortened, so they refer to this height and not to the end of the vagina any more. */
export const PERINEUM_Y = .8353696465492249;

/** junction: {positions, indices} of the reference cervicovaginal junction in the atlas frame. Returns {positions, indices, axis (unit, orifice -> vault), lengthMm, startHalfSizes: [a, b] in m, rimY}. */
export function vaginaTube(junction, {vestibule = VESTIBULE} = {}) {
  const N = 34, sides = 28, WALL = .0014;
  const Jv = verticesOf({positions: junction.positions, indices: junction.indices}), yLow = Math.min(...Jv.map(p => p[1])), band = Jv.filter(p => Math.abs(p[1] - (yLow + .0098)) < .0008);
  const lo = k => Math.min(...band.map(p => p[k])), hi = k => Math.max(...band.map(p => p[k]));
  const P0 = [(lo(0) + hi(0)) / 2, yLow + .0098, (lo(2) + hi(2)) / 2], A0 = (hi(0) - lo(0)) / 2, B0 = (hi(2) - lo(2)) / 2;   // the vagina starts inside the collar, a little under the size of the collar there (about 13 and 7 mm half sizes)
  const dirEnd = unit([0, -1, .34]), dir0 = unit([0, -1, .55]), yCut = vestibule.y;
  const P3 = [vestibule.x, yCut, vestibule.z], P3e = add(P3, mul(dirEnd, .01));   // the swept path runs 1 cm past the plane; the tube is cut off at the plane
  const P1 = add(P0, mul(dir0, .016)), P2 = sub(P3e, mul(dirEnd, .016));
  const bez = f => { const u = 1 - f, w = [u * u * u, 3 * u * u * f, 3 * u * f * f, f * f * f]; return [0, 1, 2].map(k => w[0] * P0[k] + w[1] * P1[k] + w[2] * P2[k] + w[3] * P3e[k]); };
  const smooth = f => { const t = Math.min(1, Math.max(0, f)); return t * t * (3 - 2 * t); };
  // half width and half thickness along the path (f = 0 at the collar, 1 at the end of the swept path): the vault follows the collar (about 31 x 14 mm where the collar ends), then the tube settles to an even 24 x 10 mm
  const profile = (knots, f) => { for (let q = 0; q + 1 < knots.length; q++) if (f <= knots[q + 1][0]) { const [f0, v0] = knots[q], [f1, v1] = knots[q + 1]; return v0 + (v1 - v0) * smooth((f - f0) / (f1 - f0)); } return knots[knots.length - 1][1]; };
  const WK = [[0, A0 * .97], [.14, .0153], [.32, .0124], [1, .012]], BK = [[0, B0 * .97], [.14, .0070], [.32, .0050], [1, .0048]];
  // the introitus: between the bulbs of the vestibule the opening is narrow (7 mm half width, 3.4 mm half thickness at the neck), it widens smoothly from 1 cm above the plane to the shaft at 3 cm, and the rim flares by 2 mm
  const heightOf = c => (c[1] - yCut) * 1000;   // mm above the vestibule plane
  const neck = (h, narrow, wide, flare) => { const base = narrow + (wide - narrow) * smooth((h - 10) / 20); return base + flare * (1 - smooth(h / 7)); };
  const halfW = (f, c) => Math.min(profile(WK, f), neck(heightOf(c), .0070, .0160, .0020)), halfT = (f, c) => Math.min(profile(BK, f), neck(heightOf(c), .0034, .0080, .0012));
  const df = .002;
  const frame = f => { const t = unit(sub(bez(Math.min(1, f + df)), bez(Math.max(0, f - df)))), l = unit(sub([1, 0, 0], mul(t, dot([1, 0, 0], t)))); return {t, l, nn: cross(t, l)}; };
  const surface = (f, th, inner) => { const c = bez(f), {l, nn} = frame(f), a = halfW(f, c) - (inner ? WALL : 0), b = halfT(f, c) - (inner ? WALL : 0); return add(c, add(mul(l, a * Math.cos(th)), mul(nn, b * Math.sin(th)))); };
  // every longitudinal line is cut where it meets the plane of the vestibule (bisection), and its rings are spread over the part above the plane
  const cutAt = (th, inner) => { let a = 0, b = 1; if (surface(1, th, inner)[1] > yCut) return 1; for (let i = 0; i < 40; i++) { const m = (a + b) / 2; if (surface(m, th, inner)[1] > yCut) a = m; else b = m; } return (a + b) / 2; };
  const outer = [], inner = [], I = [], cuts = [];
  for (let q = 0; q < sides; q++) cuts.push([cutAt(2 * Math.PI * q / sides, false), cutAt(2 * Math.PI * q / sides, true)]);
  for (let k = 0; k < N; k++) for (let q = 0; q < sides; q++) { const th = 2 * Math.PI * q / sides, u = k / (N - 1);
    const po = surface(u * cuts[q][0], th, false), pi = surface(u * cuts[q][1], th, true); if (k === N - 1) { po[1] = yCut; pi[1] = yCut; }
    outer.push(...po); inner.push(...pi); }
  const nOut = outer.length / 3, P = [...outer, ...inner];
  for (let i = 0; i + 1 < N; i++) for (let q = 0; q < sides; q++) {
    const a = i * sides + q, b = i * sides + (q + 1) % sides, c = (i + 1) * sides + q, d = (i + 1) * sides + (q + 1) % sides;
    I.push(a, c, b, b, c, d); I.push(nOut + a, nOut + b, nOut + c, nOut + b, nOut + d, nOut + c);   // outer surface faces out, inner surface faces the lumen
  }
  for (const i of [0, N - 1]) for (let q = 0; q < sides; q++) {   // the rims join the two surfaces
    const a = i * sides + q, b = i * sides + (q + 1) % sides; if (i === 0) I.push(a, nOut + a, b, b, nOut + a, nOut + b); else I.push(a, b, nOut + a, b, nOut + b, nOut + a);
  }
  return {positions: Float32Array.from(P), indices: Uint32Array.from(I), axis: unit(sub(P0, P3)), lengthMm: len(sub(P0, P3)) * 1000, startHalfSizes: [A0, B0], rimY: yCut};
}
