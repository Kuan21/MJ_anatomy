// The perineal body (central tendon of the perineum), for both sexes: an irregular fibromuscular wedge in the midline, between the anal canal behind and the lower end of the vagina (female) or
// the bulb of the penis (male) in front. It is built from the space that the atlas leaves there, not typed in:
//   - at every height the front boundary is the back-most point of the vagina (female) or of the bulb, the urethra and the prostate (male) in the midline, the rear boundary is the front-most
//     point of the rectum and the external anal sphincter, so the body fills the gap and rests against both without sinking into them;
//   - the section is a rounded oblong that is wide at the base (about 2 cm across, under the ends of the perineal muscles) and narrows to a ridge at the top, where the posterior border of the
//     perineal membrane and the deep transverse perineal muscles end (the apex is cut to the height of those ends);
//   - lumps on the section stand where the muscles meet it: the two lateral ones for the superficial transverse perineal muscles, the front one for the bulbospongiosus, the two back-lateral ones
//     where it wraps the front of the external anal sphincter; a gentle ripple on top of that keeps the surface from looking like a turned shape. The left and right sides are mirror images.
// The result is a closed, outward-wound mesh. Everything is in metres, y up, z forwards, x towards the body's left.

/** z of the mesh surface across the width of the body: for every height band (STEP) the smallest and largest z of the sections at the given x planes. Returns {lo: Float64Array, hi: Float64Array} indexed from y0. */
function midlineProfile(meshes, y0, rows, step, planes, zMax = Infinity) {
  const lo = new Float64Array(rows).fill(Infinity), hi = new Float64Array(rows).fill(-Infinity);
  for (const m of meshes) {
    const P = m.positions, I = m.indices;
    for (const xp of planes) for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3, v = [a, b, c], d = v.map(i => P[i] - xp), pts = [];
      if ((d[0] < 0) === (d[1] < 0) && (d[1] < 0) === (d[2] < 0)) continue;
      for (let e = 0; e < 3; e++) { const p = v[e], q = v[(e + 1) % 3], dp = d[e], dq = d[(e + 1) % 3]; if ((dp < 0) !== (dq < 0)) { const s = dp / (dp - dq); pts.push([P[p + 1] + (P[q + 1] - P[p + 1]) * s, P[p + 2] + (P[q + 2] - P[p + 2]) * s]); } }
      if (pts.length !== 2) continue;
      const n = Math.max(1, Math.ceil(Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) / (step / 3)));
      for (let k = 0; k <= n; k++) { const u = k / n, y = pts[0][0] + (pts[1][0] - pts[0][0]) * u, z = pts[0][1] + (pts[1][1] - pts[0][1]) * u, r = Math.round((y - y0) / step); if (r < 0 || r >= rows || z > zMax) continue; lo[r] = Math.min(lo[r], z); hi[r] = Math.max(hi[r], z); }
    }
  }
  return {lo, hi};
}
/** Fills the gaps of a profile with the nearest defined value and smooths it with a moving average of ±`win` rows. */
function fillSmooth(arr, ok, win) {
  const n = arr.length, out = Float64Array.from(arr);
  let first = ok.findIndex(Boolean); if (first < 0) throw new Error('perineal body: empty profile');
  for (let i = 0; i < n; i++) if (!ok[i]) { let best = -1; for (let d = 1; d < n && best < 0; d++) { if (i - d >= 0 && ok[i - d]) best = i - d; else if (i + d < n && ok[i + d]) best = i + d; } out[i] = arr[best]; }
  const sm = new Float64Array(n);
  for (let i = 0; i < n; i++) { let s = 0, k = 0; for (let j = Math.max(0, i - win); j <= Math.min(n - 1, i + win); j++) { s += out[j]; k++; } sm[i] = s / k; }
  return sm;
}
const gauss = (d, s) => Math.exp(-(d * d) / (2 * s * s)), smooth = (a, b, x) => { const u = Math.max(0, Math.min(1, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

/**
 * @param front   atlas meshes that lie in front of the body in the midline ({positions, indices}): vagina | bulb of the penis, urethra, prostate
 * @param rear    atlas meshes that lie behind it: rectum, external anal sphincter
 * @param frontZMax  only points of the front structures behind this z count (the male shaft of the penis, in front of the bulb, must not)
 * @param yBase   height of the base (m);  @param yApex  height of the apex (m)
 * @param anchorFront  0..1: how far the wedge stays against the front structure as it thins (the female: mostly, so that it still rests on the back wall of the vagina where the vagina ends high above the base)
 * @param limits  {rearMax}: the rear boundary is taken from rear points at least this far behind the front boundary (m), to ignore the far wall of the anal canal
 */
export function perinealBody({front, rear, yBase, yApex, frontZMax = Infinity, rings = 44, around = 44, anchorFront = 0}) {
  const STEP = .0005, rows = Math.ceil((yApex - yBase) / STEP) + 1, PLANES = [-.010, -.0075, -.005, -.0025, 0, .0025, .005, .0075, .010];
  // the body must not sink into a neighbour anywhere across its width: its front stays behind the back-most point of the front structures over all planes, its rear in front of the front-most point of the rear ones
  const f = midlineProfile(front, yBase, rows, STEP, PLANES, frontZMax), r = midlineProfile(rear, yBase, rows, STEP, PLANES);
  const zFront = fillSmooth(f.lo, Array.from(f.lo, v => Number.isFinite(v)), 5), zRear = fillSmooth(r.hi, Array.from(r.hi, v => Number.isFinite(v)), 5);
  const rowAt = y => Math.max(0, Math.min(rows - 1, (y - yBase) / STEP)), sample = (a, y) => { const q = rowAt(y), i = Math.min(rows - 2, Math.floor(q)), u = q - i; return a[i] * (1 - u) + a[i + 1] * u; };
  const H = yApex - yBase, N = 2.9, ex = 2 / N;   // superellipse exponent of the section (a rounded oblong, not a box)
  const positions = [], indices = [], ringBase = [];
  for (let i = 0; i < rings; i++) {
    const t = (i + .5) / rings, y = yBase + H * t;
    let zf = sample(zFront, y) - .0001, zr = sample(zRear, y) + .0001;   // it rests on both neighbours (0.1 mm clear)
    if (zf - zr < .005) { const m = (zf + zr) / 2; zf = m + .0025; zr = m - .0025; }
    const taper = 1 - .62 * smooth(.30, 1, t), hd = (zf - zr) / 2 * taper, zc = (zf + zr) / 2 + anchorFront * ((zf - hd) - (zf + zr) / 2);   // the wedge thins towards its apex (anchorFront 0..1: how far it stays against the front structure and thins from behind)
    // width: 22 mm at the base, 9 mm at the apex
    const w0 = .0045 + .0065 * Math.pow(1 - t, 1.25), cap = Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 6)));   // rounded ends
    ringBase.push(positions.length / 3);
    for (let j = 0; j < around; j++) {
      const th = j / around * Math.PI * 2, c = Math.cos(th), s = Math.sin(th), ac = Math.abs(c), as = Math.abs(s);
      // lumps (mm) where the muscles meet the body, symmetric in x
      let lump = 0;
      lump += .0030 * gauss(t - .30, .14) * gauss(ac - 1, .35) * (ac > .5 ? 1 : 0);                    // lateral: superficial transverse perineal muscles
      lump += .0026 * gauss(t - .22, .16) * gauss(s - 1, .45) * (s > 0 ? 1 : 0);                        // front: bulbospongiosus
      lump += .0034 * gauss(t - .18, .15) * gauss(as - .78, .22) * (s < 0 ? 1 : 0) * (ac > .3 ? 1 : 0.4); // back-lateral: front of the external anal sphincter
      lump += .0024 * gauss(t - .82, .12) * gauss(ac - 1, .4) * (ac > .5 ? 1 : 0);                      // upper lateral: deep transverse perineal muscles and the levator ani
      const ripple = .0006 * (Math.cos(3 * th) * Math.cos(t * 9) + .6 * Math.cos(2 * th + 1) * Math.sin(t * 6.5));
      const w = Math.max(.0012, w0 + lump + ripple), dz = hd * (1 + ripple * 40 * .5);
      const px = Math.sign(c) * Math.pow(ac, ex) * w * cap, pz = zc + Math.sign(s) * Math.pow(as, ex) * dz * cap;
      positions.push(px, y, pz);
    }
  }
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < around; j++) {
    const a = ringBase[i] + j, b = ringBase[i] + (j + 1) % around, c = ringBase[i + 1] + j, d = ringBase[i + 1] + (j + 1) % around;
    indices.push(a, c, b, b, c, d);
  }
  for (const [i, bottom] of [[0, true], [rings - 1, false]]) {
    const cen = positions.length / 3, y = positions[ringBase[i] * 3 + 1]; let cx = 0, cz = 0; for (let j = 0; j < around; j++) { cx += positions[(ringBase[i] + j) * 3] / around; cz += positions[(ringBase[i] + j) * 3 + 2] / around; }
    positions.push(cx, y, cz);
    for (let j = 0; j < around; j++) { const a = ringBase[i] + j, b = ringBase[i] + (j + 1) % around; indices.push(...(bottom ? [cen, b, a] : [cen, a, b])); }
  }
  // orientation: a positive signed volume means the triangles face outwards
  let vol = 0; for (let k = 0; k < indices.length; k += 3) { const A = indices.slice(k, k + 3).map(i => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]]); vol += (A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0])) / 6; }
  if (vol < 0) for (let k = 0; k < indices.length; k += 3) { const t = indices[k + 1]; indices[k + 1] = indices[k + 2]; indices[k + 2] = t; }
  const centreZ = y => (sample(zFront, y) + sample(zRear, y)) / 2;   // the middle of the body in front-to-back direction at height y
  return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices), profile: {zFront, zRear, yBase, step: STEP}, centreZ};
}
