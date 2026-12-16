// Left and right deep artery of the clitoris (female only), a schematic model built on the meshes that are already there (every point is measured, none is typed in).
// The artery starts where the internal pudendal artery of its side ends (the end the atlas gives that artery in the deep perineal pouch, 2.5 cm from the middle line), crosses the 1.5 cm
// to the back end of the crus of the clitoris, enters the crus and runs inside it along its middle line to about three quarters of its length (it ends before the body of the clitoris).
// Inside the crus every slice of the path is moved off the middle line towards the surface of the crus (at most 60 % of the way) only as far as needed to keep clear of the female hip
// bone, which the crus lies against; the stretch from the internal pudendal artery is pushed off the bone in the same way, so nothing enters the bone.
import {sub, add, mul, unit, lerp} from '../lib/paokao-util.mjs';
import {catMesh} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
const KEEP = .0004;           // centre line of the artery stays at least this far outside the hip bones (walls then go at most 0.5 mm into the coarse bone mesh; the stability check counts walls deeper than 2 mm)
export const R_START = .0009, R_END = .0005;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// Centripetal Catmull-Rom through the key points, resampled to n control points at equal arc length.
function smoothPts(K, n) {
  const d = (a, b) => Math.sqrt(dist(a, b)), ext = [add(K[0], sub(K[0], K[1])), ...K, add(K[K.length - 1], sub(K[K.length - 1], K[K.length - 2]))], dense = [];
  for (let s = 1; s < ext.length - 2; s++) {
    const [p0, p1, p2, p3] = [ext[s - 1], ext[s], ext[s + 1], ext[s + 2]], t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < 24; k++) {
      const t = t1 + (t2 - t1) * k / 24, L = (a, b, ta, tb) => a.map((x, i) => (tb - t) / (tb - ta) * x + (t - ta) / (tb - ta) * b[i]);
      const A1 = L(p0, p1, 0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      dense.push(L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2));
    }
  }
  dense.push(K[K.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + dist(dense[i], dense[i - 1]));
  return Array.from({length: n}, (_, j) => {
    const target = cum[cum.length - 1] * j / (n - 1); let i = 1; while (i < cum.length - 1 && cum[i] < target) i++;
    return lerp(dense[i - 1], dense[i], (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
  });
}

const CARD = {
  origin: ['Internal pudendal artery, in the deep perineal pouch (it divides into the artery to the bulb of the vestibule, the deep artery and the dorsal artery of the clitoris)', '內陰動脈，在會陰深袋內（分成前庭球動脈、陰蒂深動脈與陰蒂背動脈）'],
  course: ['Pierces the perineal membrane close to the pubic arch and enters the crus of the clitoris, then runs forwards inside it along its axis; it ends in the cavernous tissue before the crura join to form the body', '穿過會陰膜，在恥骨弓附近進入陰蒂腳，並沿其中軸在腳內向前行，在兩腳會合成陰蒂體之前終止於海綿體組織'],
  supply: ['The cavernous (erectile) tissue of the crus and body of the clitoris, whose spaces fill with blood in arousal', '陰蒂腳與陰蒂體的海綿體（勃起）組織，性興奮時其腔隙充血'],
};

export default function clitoralArtery(U, prior) {
  const out = [], find = (name, sex) => prior.find(q => q.name === name && (!sex || q.sex === sex));
  for (const S of SIDES) {
    const ipa = find(`${S.w} internal pudendal artery`), crus = find(`${S.w} crus of clitoris`, 'female');
    if (!ipa) throw new Error(`deep artery of clitoris: no ${S.w} internal pudendal artery`);
    if (!crus) throw new Error(`deep artery of clitoris: no ${S.w} crus of clitoris`);
    const ipaPts = ipa.tubes[0].pts, join = ipaPts[ipaPts.length - 1], inDir = unit(sub(join, ipaPts[ipaPts.length - 3]));
    const CP = catMesh(crus.geometry).positions; let zlo = 9, zhi = -9; for (let i = 2; i < CP.length; i += 3) { zlo = Math.min(zlo, CP[i]); zhi = Math.max(zhi, CP[i]); }
    const bones = [`${S.w} hip bone @female`, `${S.w} hip bone @male`];
    // signed distance to a hip bone: negative inside it (the nearest face's outward normal decides); `near` is the smaller of the two bones, `away` the direction out of the nearest bone
    const signed = (b, q) => { const c = U.onSurface(b, q, 0), o = U.onSurface(b, q, .004), n = unit(sub(o, c)), d = U.dist(b, q), side = (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] + (q[2] - c[2]) * n[2]; return {d: side < 0 ? -d : d, n}; };
    const near = q => Math.min(...bones.map(b => signed(b, q).d));
    const away = q => bones.map(b => signed(b, q)).reduce((m, x) => x.d < m.d ? x : m).n;
    // inside the crus: slices from its back end to 72 % of its length; each point is the middle of the slice, moved towards the surface only as far as the bone clearance needs
    const z0 = zlo, z1 = zlo + (zhi - zlo) * .72, N = 14, route = [];
    for (let k = 0; k < N; k++) {
      const a = z0 + (z1 - z0) * k / N, b = z0 + (z1 - z0) * (k + 1) / N, vs = []; for (let i = 0; i < CP.length; i += 3) if (CP[i + 2] >= a && CP[i + 2] < b) vs.push([CP[i], CP[i + 1], CP[i + 2]]);
      if (vs.length < 4) continue; const c = vs.reduce((t, v) => [t[0] + v[0] / vs.length, t[1] + v[1] / vs.length, t[2] + v[2] / vs.length], [0, 0, 0]);
      let best = c, bestScore = -9;
      // among the places that keep clear of the bone the one deepest in the crus wins (depth: distance to the nearest surface vertex, counted up to 2 mm), so the tube is not drawn against the crus surface
      const depth = q => { let m = 9; for (let i = 0; i < CP.length; i += 3) m = Math.min(m, Math.hypot(CP[i] - q[0], CP[i + 1] - q[1], CP[i + 2] - q[2])); return Math.min(m, .002) / .002; };
      for (const v of vs) for (const t of [0, .15, .3, .45, .6]) {
        const q = add(c, mul(sub(v, c), t)), d = near(q), score = (d >= KEEP ? 1 : d / KEEP) * 3 + depth(q);
        if (score > bestScore) { bestScore = score; best = q; }
      }
      route.push(best);
    }
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < route.length - 1; i++) route[i] = mul(add(add(route[i - 1], mul(route[i], 2)), route[i + 1]), .25);
    // the stretch from the end of the internal pudendal artery to the back end of the crus: a smooth curve that leaves along the direction the artery arrives in, then pushed off the bone
    const gap = dist(join, route[0]), lead = add(join, mul(inDir, gap * .35)), mid = lerp(lead, route[0], .5);
    const link = smoothPts([join, lead, mid, route[0], route[1]], 12).slice(0, -1);
    const pts = smoothPts([...link, ...route.slice(1)], 26);
    // every point that is nearer the bone than KEEP is moved off it along the direction away from the nearest bone face (a few passes, the path smoothed between them, the join stays put)
    for (let pass = 0; pass < 30; pass++) {
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i], d = near(p); if (d >= KEEP) continue;
        pts[i] = add(p, mul(away(p), KEEP - d + .0002));
      }
      for (let i = 1; i < pts.length - 1; i++) pts[i] = mul(add(add(pts[i - 1], mul(pts[i], 2)), pts[i + 1]), .25);
    }
    for (let again = 0; again < 12; again++) for (let i = 1; i < pts.length; i++) { const p = pts[i], d = near(p); if (d < KEEP - .0002) pts[i] = add(p, mul(away(p), KEEP - d + .0002)); }
    pts[0] = join;
    out.push({name: `${S.w} deep artery of clitoris`, zh: `${S.zh}陰蒂深動脈`, system: 'arterial', kind: 'artery', parent: `${S.w} internal pudendal artery`, sex: 'female',
      tubes: [{pts, r: [R_START, R_END], samples: 70}], card: CARD, refs: []});
  }
  return out;
}
