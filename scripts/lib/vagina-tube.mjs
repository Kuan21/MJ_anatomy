// The schematic vagina shared by the uterus detail mode (scripts/organ-atlas/uterus.mjs) and the main female model (scripts/prepare-female.mjs), PP-07.
// A muscular tube flattened from front to back, about as wide all the way down (a little wider at the vault), that runs up and back from the vaginal orifice to the collar round the cervix.
// It is swept along a gently curved line in the midsagittal plane. The upper end starts inside the cervicovaginal junction with the size of the reference collar there, so the two surfaces run on without a step;
// the lower end is open (a hollow tube with a thin wall, the rim is the vaginal orifice at the back of the vestibule). The reference vagina mesh (upright, pear shaped, ending behind the vestibule) is not used.
// The angle between this axis and the axis of the uterus comes to about 95 degrees (an anteverted uterus). Metres, atlas frame (+y up, +z the front of the body).
import {sub, add, mul, len, unit, cross, verticesOf} from './organ-supply.mjs';
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** junction: {positions, indices} of the reference cervicovaginal junction in the atlas frame. Returns {positions, indices, axis (unit, orifice -> vault), lengthMm, startHalfSizes: [a, b] in m}. */
export function vaginaTube(junction) {
  const N = 34, sides = 28, WALL = .0014;
  const Jv = verticesOf({positions: junction.positions, indices: junction.indices}), yLow = Math.min(...Jv.map(p => p[1])), band = Jv.filter(p => Math.abs(p[1] - (yLow + .0098)) < .0008);
  const lo = k => Math.min(...band.map(p => p[k])), hi = k => Math.max(...band.map(p => p[k]));
  const P0 = [(lo(0) + hi(0)) / 2, yLow + .0098, (lo(2) + hi(2)) / 2], A0 = (hi(0) - lo(0)) / 2, B0 = (hi(2) - lo(2)) / 2;   // the vagina starts inside the collar, a little under the size of the collar there (about 13 and 7 mm half sizes)
  const P3 = [0, .838, -.006], dirEnd = unit([0, -.83, .55]), dir0 = unit([0, -1, .62]);   // the vaginal orifice, at the back of the vestibule
  const P1 = add(P0, mul(dir0, .014)), P2 = sub(P3, mul(dirEnd, .014));
  const bez = f => { const u = 1 - f, w = [u * u * u, 3 * u * u * f, 3 * u * f * f, f * f * f]; return [0, 1, 2].map(k => w[0] * P0[k] + w[1] * P1[k] + w[2] * P2[k] + w[3] * P3[k]); };
  const vc = [], va = [], vb = [], smooth = f => f * f * (3 - 2 * f);
  // half width and half thickness along the path (f = 0 at the collar, 1 at the orifice): the vault follows the collar (about 31 x 14 mm where the collar ends), then the tube settles to an even 24 x 10 mm
  const profile = (knots, f) => { for (let q = 0; q + 1 < knots.length; q++) if (f <= knots[q + 1][0]) { const [f0, v0] = knots[q], [f1, v1] = knots[q + 1]; return v0 + (v1 - v0) * smooth((f - f0) / (f1 - f0)); } return knots[knots.length - 1][1]; };
  const WK = [[0, A0 * .97], [.14, .0153], [.32, .0124], [1, .012]], BK = [[0, B0 * .97], [.14, .0070], [.32, .0050], [1, .0048]];
  for (let k = 0; k < N; k++) { const f = k / (N - 1); vc.push(bez(f)); va.push(profile(WK, f)); vb.push(profile(BK, f)); }
  const outer = [], inner = [], I = [];
  vc.forEach((c, i) => {
    const t = unit(sub(vc[Math.min(i + 1, N - 1)], vc[Math.max(i - 1, 0)])), l = unit(sub([1, 0, 0], mul(t, dot([1, 0, 0], t)))), nn = cross(t, l);
    for (let q = 0; q < sides; q++) { const th = 2 * Math.PI * q / sides;
      outer.push(...add(c, add(mul(l, va[i] * Math.cos(th)), mul(nn, vb[i] * Math.sin(th))))); inner.push(...add(c, add(mul(l, (va[i] - WALL) * Math.cos(th)), mul(nn, (vb[i] - WALL) * Math.sin(th))))); }
  });
  const nOut = outer.length / 3, P = [...outer, ...inner];
  for (let i = 0; i + 1 < N; i++) for (let q = 0; q < sides; q++) {
    const a = i * sides + q, b = i * sides + (q + 1) % sides, c = (i + 1) * sides + q, d = (i + 1) * sides + (q + 1) % sides;
    I.push(a, c, b, b, c, d); I.push(nOut + a, nOut + b, nOut + c, nOut + b, nOut + d, nOut + c);   // outer surface faces out, inner surface faces the lumen
  }
  for (const i of [0, N - 1]) for (let q = 0; q < sides; q++) {   // the rims join the two surfaces
    const a = i * sides + q, b = i * sides + (q + 1) % sides; if (i === 0) I.push(a, nOut + a, b, b, nOut + a, nOut + b); else I.push(a, b, nOut + a, b, nOut + b, nOut + a);
  }
  return {positions: Float32Array.from(P), indices: Uint32Array.from(I), axis: unit(sub(P0, P3)), lengthMm: len(sub(P0, P3)) * 1000, startHalfSizes: [A0, B0]};
}
