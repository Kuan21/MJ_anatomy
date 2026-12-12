// Abdominal wall layers package: the layers of the front and sides of the abdominal wall from the skin to the muscles, with their continuations into the thigh and the perineum,
// and the psoas minor on the posterior wall. No external model.
// From the atlas (public/models/atlas.json, BodyParts3D, CC BY 4.0): skin, external oblique, linea alba, psoas major, iliacus, the muscles of the upper thigh and buttock, the bones;
// from the BodyParts3D supplement (public/models/supplement/): internal oblique, transversus abdominis, rectus abdominis, pyramidalis, quadratus lumborum; bony landmarks from the run-test package.
// Built by us (schematic), in the space between the skin and the muscles of the atlas (measured along horizontal rays from a vertical axis):
//   Superficial fascia     the fatty subcutaneous layer of the whole front and sides of the abdomen, from the level of the xiphoid process to the inguinal ligaments and the iliac crests;
//                          below the umbilicus its outer fatty part is Camper's fascia (marked on the same solid);
//   Scarpa's fascia        the membranous inner layer of the superficial fascia below the umbilicus; it crosses the inguinal ligament and ends about 2 cm below it, where it fuses with
//                          the fascia lata, and medially it passes on over the pubis towards the penis and scrotum (not modelled);
//   Deep fascia            a thin investing layer on the external oblique and the front of the rectus sheath, attached below to the inguinal ligament;
//   Fascia lata            the deep fascia of the thigh: a sleeve round the upper thigh and hip, attached above to the inguinal ligament in front, the iliac crest at the side and behind,
//                          and the ischiopubic ramus medially (cut off at mid-thigh);
//   Colles' fascia         the membranous layer of the superficial fascia of the urogenital triangle: a sheet between the ischiopubic rami, from the line joining the ischial tuberosities
//                          to below the pubic symphysis;
//   Psoas minor            a short belly on the front of the psoas major from the bodies of T12 and L1 and the disc between them, and a long flat tendon to the iliopubic eminence.
// Surface markings: the tendinous intersections on the front of the rectus abdominis (three zigzag bands: at the level of the tip of the xiphoid process, at the umbilicus and midway between),
// and the semilunar line on the external oblique along the lateral border of the rectus abdominis, from the costal margin to the pubic tubercle.
import {weld, clipPlane, simplify} from '../lib/organ-mesh.mjs';
import {add, sub, mul, lerp, len, unit, verticesOf, merge} from '../lib/organ-supply.mjs';
import {supplementPart, organPart, labelledVertices} from '../lib/organ-package.mjs';
import {splitByField} from '../lib/organ-parts.mjs';
import {Slicer, rayDistances, smooth2D, cutSlab, sweepFlat} from '../lib/organ-layer.mjs';
import {packTris, rayHits} from '../lib/renal-envelope.mjs';
import {splitPieces} from '../lib/organ-tidy.mjs';

export const id = 'abdominal-wall';
const W = m => weld(m.positions, m.indices, 1e-6);
const clip = (m, ...planes) => { let r = {positions: m.positions, indices: m.indices}; for (const [n, d] of planes) r = clipPlane(r.positions, r.indices, n, d); return r; };
const BELOW = y => [[0, 1, 0], y], ABOVE = y => [[0, -1, 0], -y];
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);
const interp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let k = 0; k + 1 < pts.length; k++) if (x <= pts[k + 1][0]) return pts[k][1] + (pts[k + 1][1] - pts[k][1]) * (x - pts[k][0]) / (pts[k + 1][0] - pts[k][0]); return pts.at(-1)[1]; };
const smoothstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const thin = (m, n, err = .01) => { const nt = m.indices.length / 3; return nt > n ? simplify(m.positions, m.indices, n / nt, err) : m; };
// the thin layers are simplified with a small error (relative to their size, about 0.1 mm), far less than their thickness, so the two faces cannot cross
const thinLayer = (m, n) => thin(m, n, .00025);
const MM = .001;

export const ZONES = {superficial: {upper: 1, camper: 2}, rectus: {intersections: [1, 2, 3]}};
export const LINES = {externalOblique: {semilunar: 1}};

export function build({atlasPart, paokaoPart, writer}) {
  const A = sid => W(atlasPart(sid)), S = name => W(supplementPart(name)), mid = name => centroid(verticesOf(paokaoPart(name)));
  const meshes = new Map(), stats = {};
  const SIDES = [['Right', '', -1], ['Left', 'M', 1]];

  // ---- landmarks
  const xiph = verticesOf(atlasPart('FJ3153')), xiphTip = xiph.reduce((b, p) => p[1] < b[1] ? p : b);
  const asis = mid('Right anterior superior iliac spine'), tub = mid('Right pubic tubercle'), crest = mid('Right tubercle of iliac crest'), sym = mid('Pubic symphysis');
  const emin = {Right: mid('Right iliopubic eminence')}; emin.Left = [-emin.Right[0], emin.Right[1], emin.Right[2]];
  try { emin.Left = mid('Left iliopubic eminence'); } catch { /* mirrored */ }
  const ischT = mid('Right ischial tuberosity');
  // the umbilicus from the abdominal regions package (the small patch drawn round it on the skin)
  const umb = centroid(labelledVertices(organPart('abdominal-regions', 'Skin'), 'line', v => v === 8)), yU = umb[1];
  stats.umbilicus = umb.map(v => +v.toFixed(3));

  // ---- context meshes
  const skinAll = A('FJ2810');
  { // the outer sheet of the skin of the trunk and upper thighs, without the arms
    let sk = clip(skinAll, BELOW(1.265), ABOVE(.62), [[1, 0, 0], .26], [[-1, 0, 0], .26]);
    { // the arms hang beside the trunk: above the hips they are cut off at 16.8 cm from the midline, which leaves the forearms and hands as separate pieces (dropped below)
      const arm = p => Math.min(Math.abs(p[0]) - .168, p[1] - .96), nt0 = sk.indices.length / 3;
      const cut = splitByField({...W(sk), zone: new Uint8Array(nt0), line: new Uint8Array(nt0)}, arm), P = cut.positions, I = cut.indices, keep = [];
      for (let t = 0; t < I.length; t += 3) { const c = centroid([0, 1, 2].map(k => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]])); if (arm(c) <= 0) keep.push(I[t], I[t + 1], I[t + 2]); }
      sk = {positions: P, indices: Uint32Array.from(keep)}; }
    const pieces = splitPieces(W(sk)).sort((a, b) => b.indices.length - a.indices.length).slice(0, 2);
    const outward = q => { let s = 0; const Q = q.positions, J = q.indices; for (let t = 0; t < J.length; t += 3) { const v = [0, 1, 2].map(k => [Q[J[t + k] * 3], Q[J[t + k] * 3 + 1], Q[J[t + k] * 3 + 2]]), c = centroid(v);
      const n = [(v[1][1] - v[0][1]) * (v[2][2] - v[0][2]) - (v[1][2] - v[0][2]) * (v[2][1] - v[0][1]), 0, (v[1][0] - v[0][0]) * (v[2][1] - v[0][1]) - (v[1][1] - v[0][1]) * (v[2][0] - v[0][0])]; s += n[0] * c[0] + n[2] * c[2]; } return s; };
    meshes.set('Skin', pieces.sort((a, b) => outward(b) - outward(a))[0]);
  }
  const mus = {};
  for (const [side, m] of SIDES) {
    mus[side] = {
      // cut at the top of the skin (the muscles of the atlas run on up the chest, past the cut edge of the skin)
      eo: clip(A('FJ1452' + m), BELOW(1.262)), io: clip(S(`${side} internal oblique`), BELOW(1.262)), ta: clip(S(`${side} transversus abdominis`), BELOW(1.262)), ra: clip(S(`${side} rectus abdominis`), BELOW(1.262)),
      py: S(`${side} pyramidalis`), ql: S(`${side} quadratus lumborum`),
      psoas: A('FJ1431' + m), iliacus: A('FJ1422' + m),
      thigh: ['FJ1434', 'FJ1438', 'FJ1433', 'FJ1402', 'FJ1427', 'FJ1421', 'FJ1401', 'FJ1403', 'FJ1442', 'FJ1443', 'FJ1441', 'FJ1418', 'FJ1419', 'FJ1420', 'FJ1423'].map(s => A(s + m)),
    };
  }
  const linea = clip(A('FJ1448'), BELOW(1.262));
  const boneIds = ['FJ3152', 'FJ3288', 'FJ3393', 'FJ3153', 'FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3165', 'FJ3168', 'FJ3212', 'FJ3214', 'FJ3215', 'FJ3216', 'FJ3217', 'FJ3330', 'FJ3331', 'FJ3332', 'FJ3225', 'FJ3226', 'FJ3227']
    .filter(s => { try { atlasPart(s); return true; } catch { return false; } });
  const femurIds = ['FJ3365', 'FJ3259'].filter(s => { try { atlasPart(s); return true; } catch { return false; } });
  const bones = boneIds.map(A), femurs = femurIds.map(s => clip(A(s), ABOVE(.6)));
  const hipR = A('FJ3152');

  // ---- the layers of the front and sides of the abdomen: rays from a vertical axis at z = ZC, angle th from straight forwards (positive towards the left)
  const ZC = 0, TH = 95 * Math.PI / 180, NC = 131, Y0 = .846, Y1 = 1.262, NR = Math.round((Y1 - Y0) / .0032) + 1;
  const thOf = p => Math.atan2(p[0], p[2] - ZC);
  const thT = Math.abs(thOf(tub)), thA = Math.abs(thOf(asis)), thC = Math.abs(thOf(crest));
  // lower border of the superficial and deep fasciae: the pubic crest, the inguinal ligament (pubic tubercle to anterior superior iliac spine), then the iliac crest
  const lowerAbd = th => interp([[0, tub[1] + .003], [thT, tub[1] + .002], [thA, asis[1]], [thC, crest[1]], [TH, crest[1] + .012]], Math.abs(th));
  // lower border of Scarpa's fascia: over the pubis down towards the penis and scrotum, about 2 cm below the inguinal ligament (where it fuses with the fascia lata), the iliac crest laterally
  const lowerScarpa = th => interp([[0, .853], [thT * .8, .853], [thT + .25 * (thA - thT), lowerAbd(thT + .25 * (thA - thT)) - .02], [thA, asis[1] - .02], [thC, crest[1]], [TH, crest[1] + .012]], Math.abs(th));
  const skinS = new Slicer(skinAll), wallM = [...SIDES.flatMap(([s]) => [mus[s].eo, mus[s].ra, mus[s].py, mus[s].io, mus[s].ta, ...mus[s].thigh, mus[s].psoas, mus[s].iliacus]), linea, ...bones,
    ...['FJ3140', 'FJ3617', 'FJ3618'].map(A)].map(m => new Slicer(m));
  const rays = (slicers, y, o, dir) => slicers.flatMap(s => rayDistances(s.seg(y), o[0], o[1], dir[0], dir[1]));
  const poke = [];
  const grid = (R, C, axisOf, dirOf, yOf, muscles, maxX = 1) => {
    const inner = new Float64Array(R * C).fill(NaN), outer = new Float64Array(R * C).fill(NaN), musc = new Float64Array(R * C).fill(NaN);
    for (let i = 0; i < R; i++) { const y = yOf(i), sk = skinS.seg(y), ms = muscles.map(s => s.seg(y));
      for (let j = 0; j < C; j++) { const o = axisOf(i), d = dirOf(j), h = rayDistances(sk, o[0], o[1], d[0], d[1]); if (h.length < 2 || Math.abs(o[0] + d[0] * h[0]) > maxX) continue;
        // the atlas skin is mostly two sheets about 2 mm apart; where it is a single sheet (the next hit is far beyond), that sheet is the outer face
        if (h[1] - h[0] > .006) { inner[i * C + j] = h[0] - .002; outer[i * C + j] = h[0]; } else { inner[i * C + j] = h[0]; outer[i * C + j] = h[1]; }
        const all = ms.flatMap(sg => rayDistances(sg, o[0], o[1], d[0], d[1])); if (all.some(s => s > outer[i * C + j] - .0026 && s < outer[i * C + j] + .004)) poke.push([+(o[0] + d[0] * h[0]).toFixed(3), +y.toFixed(3)]);
        // where a muscle of the atlas reaches into the thickness of the skin, the layers are lifted into the skin too (they then lie between the muscle and the outer face of the skin)
        const o2 = outer[i * C + j], m = all.filter(s => s < o2 - .0003); if (m.length) musc[i * C + j] = Math.min(Math.max(...m), o2 - .0026); } }
    return {inner, outer, musc};
  };
  const yRow = i => Y0 + (Y1 - Y0) * i / (NR - 1), thCol = j => -TH + 2 * TH * j / (NC - 1);
  const W0 = grid(NR, NC, () => [0, ZC], j => [Math.sin(thCol(j)), Math.cos(thCol(j))], yRow, wallM, .166);
  stats.raysWithMuscleNearSkin = poke.length;
  // smooth the surfaces: the muscle surface first takes the largest value of each 3 x 3 neighbourhood, so bumps of the muscles do not poke through the thin deep layers
  const maxFilter = (F, R, C, k = 1) => F.map((v, n) => { const i = Math.floor(n / C), j = n % C; let m = v; for (let a = -k; a <= k; a++) for (let b = -k; b <= k; b++) { const q = F[(i + a) * C + j + b]; if (i + a >= 0 && i + a < R && j + b >= 0 && j + b < C && q > m) m = q; } return m; });
  const minFilter = (F, k) => maxFilter(F.map(v => -v), NR, NC, k).map(v => -v), rawO = smooth2D(W0.outer, NR, NC, 0), rawI = smooth2D(W0.inner, NR, NC, 0);
  // the skin limits are kept at or below the skin itself: the smallest value round each point, lightly smoothed, never above the raw value
  const skI = smooth2D(minFilter(rawI, 2), NR, NC, 2).map((v, n) => Math.min(v, rawI[n])), skO = smooth2D(minFilter(rawO, 2), NR, NC, 2).map((v, n) => Math.min(v, rawO[n])), raw = smooth2D(W0.musc, NR, NC, 0), mu = smooth2D(maxFilter(raw, NR, NC, 3), NR, NC, 4).map((v, n) => Math.max(v, raw[n] + .0001));
  const pt = (i, j, r) => { const th = thCol(j); return [Math.sin(th) * r, yRow(i), ZC + Math.cos(th) * r]; };
  const lay = {deep0: [], deep1: [], sup0: [], sup1: [], sc0: [], sc1: []}, field = {top: [], lowA: [], lowS: [], side: [], umb: []};
  for (let i = 0; i < NR; i++) for (let j = 0; j < NC; j++) {
    const n = i * NC + j, th = thCol(j), y = yRow(i), m = Math.min(mu[n], skO[n] - .00165);
    // the space between the muscles and the outer face of the skin: deep fascia on the muscles, then the superficial fascia up to the skin
    const T = Math.max(skI[n] - .0002, Math.min(skO[n] - .00045, m + .0026)), s0 = m + .00065, avail = Math.max(0, T - s0);
    // below the umbilicus the superficial fascia splits: a membranous inner layer (Scarpa's) under the fatty outer part (Camper's); towards its lower border Scarpa's layer comes down onto the deep fascia
    const below = smoothstep(yU + .012, yU - .012, y), fuse = smoothstep(lowerScarpa(th) + .016, lowerScarpa(th) + .002, y) * smoothstep(thT, thT + .06, Math.abs(th));
    // the deep fascia keeps to the muscles; each layer is kept at least 0.2 mm outside the one under it (in the few places where a muscle of the atlas comes within about 1.5 mm
    // of the outer face of the skin, the outer layers are pushed out into the thickness of the skin)
    const md = Math.min(mu[n], skO[n] - .001), d1 = md + .00045; lay.deep0.push(md + .0002); lay.deep1.push(d1);
    const sc0 = Math.max(s0 + .18 * avail * (1 - fuse), d1 + .0002), sc1 = sc0 + Math.max(.0003, Math.min(.0005, avail * .25)), cin = Math.max(d1 + .0002, s0 + (Math.max(sc1 + .0002, Math.min(sc1 + .0002, T - .0003)) - s0) * below);
    lay.sc0.push(sc0); lay.sc1.push(sc1);
    lay.sup0.push(cin); lay.sup1.push(Math.max(T, cin + .0003, (sc1 + .0005) * below));
    field.top.push(Math.max(y - (xiphTip[1] + .012), Math.abs(Math.sin(th) * skI[n]) - .162)); field.side.push(Math.abs(th) - (TH - .01)); field.lowA.push(lowerAbd(th) - .0015 - y); field.lowS.push(lowerScarpa(th) - y); field.umb.push(y - (yU + .004));
  }
  const G = (a, b) => Array.from({length: NR}, (_, i) => Array.from({length: NC}, (_, j) => pt(i, j, a[i * NC + j]))), dims = {R: NR, C: NC};
  const supf = cutSlab(dims, G(lay.sup1), G(lay.sup0), [field.top, field.side, field.lowA], [field.umb.map(v => v + .004)], f => f[3] < 0 ? ZONES.superficial.camper : ZONES.superficial.upper);
  const scarpa = cutSlab(dims, G(lay.sc1), G(lay.sc0), [field.umb, field.side, field.lowS]);
  const deep = cutSlab(dims, G(lay.deep1), G(lay.deep0), [field.top, field.side, field.lowA]);
  stats.layerGapMm = {median: +(1000 * [...lay.sup1].map((v, n) => v - lay.deep0[n]).sort((a, b) => a - b)[Math.floor(lay.sup1.length / 2)]).toFixed(1)};

  // ---- fascia lata: a sleeve round each upper thigh, rays from a vertical axis through the middle of the thigh
  const fasciaLata = {};
  for (const [side, , sx] of SIDES) {
    const sk = skinS.seg(.72).filter(s => Math.sign(s[0] + s[2]) === sx), c = [sk.reduce((s, q) => s + q[0] + q[2], 0) / (2 * sk.length), sk.reduce((s, q) => s + q[1] + q[3], 0) / (2 * sk.length)];
    const legM = [...mus[side].thigh, mus[side].psoas, mus[side].iliacus, ...femurs, ...bones.slice(0, 2)].map(m => new Slicer(m));
    const LY0 = .64, LY1 = 1.03, LR = Math.round((LY1 - LY0) / .004) + 1, LC = 104, ly = i => LY0 + (LY1 - LY0) * i / (LR - 1), lth = j => 2 * Math.PI * j / LC; // lth from forwards, towards the lateral side
    const dirOf = j => [Math.sin(lth(j)) * sx, Math.cos(lth(j))], L0 = grid(LR, LC, () => c, dirOf, ly, legM);
    const rawLO = smooth2D(L0.outer, LR, LC, 0, true), si = smooth2D(L0.inner, LR, LC, 4, true), so = smooth2D(rawLO, LR, LC, 2, true).map((v, n) => Math.min(v, rawLO[n])), lm = smooth2D(L0.musc, LR, LC, 6, true);
    const r0 = [], r1 = [], fTop = [], fBot = [];
    // upper attachment: inguinal ligament in front, iliac crest at the side and behind, ischiopubic ramus medially
    const ingY = x => interp([[Math.abs(tub[0]), tub[1] - .002], [Math.abs(asis[0]), asis[1] - .002]], Math.abs(x));
    for (let i = 0; i < LR; i++) for (let j = 0; j < LC; j++) {
      const n = i * LC + j, m = Math.min(lm[n], so[n] - .0016), a = lth(j), p = [c[0] + dirOf(j)[0] * m, ly(i), c[1] + dirOf(j)[1] * m];
      r0.push(m + .0002); r1.push(m + .0006);
      const deg = ((a * 180 / Math.PI) + 360) % 360, top = interp([[0, ingY(p[0])], [60, ingY(p[0])], [95, crest[1] - .004], [150, crest[1] - .03], [200, .9], [250, .846], [300, ingY(p[0]) - .004], [360, ingY(p[0])]], deg);
      fTop.push(ly(i) - top); fBot.push(LY0 + .004 - ly(i));
    }
    const GL = r => Array.from({length: LR}, (_, i) => Array.from({length: LC}, (_, j) => { const d = dirOf(j); return [c[0] + d[0] * r[i * LC + j], ly(i), c[1] + d[1] * r[i * LC + j]]; }));
    fasciaLata[side] = cutSlab({R: LR, C: LC, wrap: true}, GL(r1), GL(r0), [fTop, fBot]);
  }

  // ---- Colles' fascia: a sheet in the urogenital triangle between the ischiopubic rami, below the (unmodelled) superficial perineal pouch
  const colles = (() => {
    const hipV = verticesOf(hipR).filter(p => p[1] < .88), skinT = packTris(skinAll, [0, .82, -.02], .09);
    const Z0 = ischT[2] + .004, Z1 = sym[2] - .004, NZ = 28, NX = 25, rows = [], zAt = i => Z0 + (Z1 - Z0) * i / (NZ - 1);
    // the medial edge of the ischiopubic ramus and its lower border, per row, smoothed along the ramus
    let XS = [], YB = [];
    for (let i = 0; i < NZ; i++) { const z = zAt(i), near0 = hipV.filter(p => Math.abs(p[2] - z) < .003), near = near0.length ? near0 : hipV.filter(p => Math.abs(p[2] - z) < .008), edge = near.reduce((b, p) => p[0] > b[0] ? p : b, near[0]);
      XS.push(Math.abs(edge[0]) - .0006); YB.push(Math.min(...near.filter(p => p[0] > edge[0] - .006).map(p => p[1]))); }
    for (let p = 0; p < 6; p++) { const sm = a => a.map((v, k) => (a[Math.max(0, k - 1)] + 2 * v + a[Math.min(a.length - 1, k + 1)]) / 4); XS = sm(XS); YB = sm(YB); }
    for (let i = 0; i < NZ; i++) {
      const z = zAt(i), X = XS[i], yb = YB[i], row = [];
      for (let j = 0; j < NX; j++) {
        const u = -1 + 2 * j / (NX - 1), x = u * X, sag = .006 * (1 - u * u) * (.35 + .65 * smoothstep(0, .25, i / (NZ - 1)));
        let y = yb + .002 - sag;
        const h = rayHits(skinT, [x, yb, z], [0, -1, 0]).sort((a, b) => a - b); if (h.length) y = Math.max(y, yb - h[0] + .0015);
        row.push([x, y, z]);
      }
      rows.push(row);
    }
    // a light smoothing across the sheet, keeping the edges on the rami
    for (let p = 0; p < 3; p++) for (let i = 1; i + 1 < NZ; i++) for (let j = 1; j + 1 < NX; j++) rows[i][j] = mul(add(add(rows[i - 1][j], rows[i + 1][j]), add(rows[i][j - 1], rows[i][j + 1])), .25);
    const out = rows.map(r => r.map(q => add(q, [0, -.0003, 0]))), inn = rows.map(r => r.map(q => add(q, [0, .0003, 0])));
    const R = NZ, C = NX, none = new Array(R * C).fill(-1);
    return cutSlab({R, C}, out, inn, [none]);
  })();

  // ---- psoas minor: a short belly on the front of the psoas major and a long flat tendon to the iliopubic eminence
  const psoasMinor = {};
  for (const [side, m, sx] of SIDES) {
    const ps = verticesOf(mus[side].psoas), disc = verticesOf(atlasPart('FJ3212')), hip = verticesOf(A(sx < 0 ? 'FJ3152' : 'FJ3288'));
    const origin = disc.reduce((b, p) => (p[0] * sx * .7 + p[2] * .7) > (b[0] * sx * .7 + b[2] * .7) ? p : b), em = emin[side];
    const ins = hip.reduce((b, p) => len(sub(p, em)) < len(sub(b, em)) ? p : b);
    // the path runs down the front of the medial part of the psoas major (a ray from the front at 30 % of the width of the muscle from its medial edge), then to the bone
    const psS = new Slicer(mus[side].psoas), N = 26, path = [], face = [], w = [], t = [];
    for (let k = 0; k < N; k++) {
      const s = k / (N - 1), y = origin[1] + (ins[1] + .012 - origin[1]) * Math.min(1, s / .92);
      const wi = s < .4 ? interp([[0, .006], [.08, .011], [.25, .012], [.4, .007]], s) : interp([[.4, .006], [.85, .005], [1, .008]], s);
      const ti = s < .4 ? interp([[0, .003], [.1, .0042], [.3, .0038], [.4, .002]], s) : .0011;
      let p = null;
      if (s === 0) p = add(origin, [-sx * .002, 0, .002]);
      else if (s === 1) p = add(ins, [0, .0008, .0008]);
      else { const sg = psS.seg(y); if (sg.length) { const xs = sg.flatMap(q => [q[0], q[2]]), med = sx < 0 ? Math.max(...xs) : Math.min(...xs), lat = sx < 0 ? Math.min(...xs) : Math.max(...xs), xt = med + (lat - med) * .3;
        const d = rayDistances(sg, xt, .3, 0, -1); if (d.length) p = [xt, y, .3 - d[0] + ti / 2 + .0003]; } }
      if (!p) p = lerp(origin, ins, s);
      path.push(p); face.push([0, 0, 1]); w.push(wi); t.push(ti);
    }
    for (let pass = 0; pass < 3; pass++) for (let k = 1; k + 1 < N; k++) path[k] = mul(add(add(path[k - 1], path[k + 1]), mul(path[k], 2)), .25);
    psoasMinor[side] = sweepFlat(path, w, t, face, 14);
    stats[`${side.toLowerCase()}PsoasMinor`] = {origin: origin.map(v => +v.toFixed(3)), insertion: ins.map(v => +v.toFixed(3))};
  }

  // ---- surface markings: tendinous intersections on the front of the rectus abdominis; the semilunar line on the external oblique along the lateral border of the rectus
  const levels = [xiphTip[1] - .004, (xiphTip[1] - .004 + yU) / 2, yU], HB = .0032, zig = x => .0018 * Math.sin(x * 2 * Math.PI / .022);
  const marked = {};
  for (const [side, , sx] of SIDES) {
    const ra0 = thin(mus[side].ra, 8000, .002); let ra = {...ra0, zone: new Uint8Array(ra0.indices.length / 3), line: new Uint8Array(ra0.indices.length / 3)};
    for (const y0 of levels) for (const e of [-HB, HB]) ra = splitByField(ra, p => p[1] - (y0 + e + zig(p[0])));
    const nOf = (m, t) => { const v = [0, 1, 2].map(k => [m.positions[m.indices[t * 3 + k] * 3], m.positions[m.indices[t * 3 + k] * 3 + 1], m.positions[m.indices[t * 3 + k] * 3 + 2]]);
      const e1 = sub(v[1], v[0]), e2 = sub(v[2], v[0]); return {c: centroid(v), n: unit([e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]])}; };
    for (let t = 0; t < ra.indices.length / 3; t++) { const {c, n} = nOf(ra, t); if (n[2] < .25) continue; levels.forEach((y0, k) => { if (Math.abs(c[1] - y0 - zig(c[0])) < HB) ra.zone[t] = ZONES.rectus.intersections[k]; }); }
    // the lateral border of the rectus, per 3 mm of height, smoothed
    const rv = verticesOf(mus[side].ra), ylo = Math.min(...rv.map(p => p[1])), yhi = Math.max(...rv.map(p => p[1])), border = [];
    for (let y = ylo + .002; y < yhi - .002; y += .003) { const s = rv.filter(p => Math.abs(p[1] - y) < .002); if (s.length) border.push([y, sx < 0 ? Math.min(...s.map(p => p[0])) : Math.max(...s.map(p => p[0]))]); }
    let bx = border.map(b => b[1]); for (let p = 0; p < 4; p++) bx = bx.map((v, k) => (bx[Math.max(0, k - 1)] + 2 * v + bx[Math.min(bx.length - 1, k + 1)]) / 4);
    const xLat = y => interp(border.map((b, k) => [b[0], bx[k]]), y), HL = .0011, yTop = Math.min(yhi - .012, xiphTip[1] - .01), yBot = tub[1] + .004;
    const eo0 = thin(mus[side].eo, 14000, .002); let eo = {...eo0, zone: new Uint8Array(eo0.indices.length / 3), line: new Uint8Array(eo0.indices.length / 3)};
    for (const e of [-HL, HL]) eo = splitByField(eo, p => p[0] - xLat(p[1]) - e);
    for (const y of [yTop, yBot]) eo = splitByField(eo, p => p[1] - y);
    for (let t = 0; t < eo.indices.length / 3; t++) { const {c, n} = nOf(eo, t); if (n[2] > .3 && c[1] < yTop && c[1] > yBot && Math.abs(c[0] - xLat(c[1])) < HL) eo.line[t] = LINES.externalOblique.semilunar; }
    marked[side] = {ra, eo};
  }

  // ---- muscles of the atlas that reach the skin: in a few places (the flank, the side of the hip and thigh) a muscle of the atlas comes out through the skin. Each vertex is
  // kept at least 1.8 mm inside the first skin surface met on a horizontal ray from an axis inside the body (the trunk below the waist, each thigh lower down) through it.
  const sliceAxis = (y, sx) => { const sg = skinS.seg(y).filter(([x1, , x2]) => (sx ? Math.sign(x1 + x2) === sx : true) && Math.abs(x1 + x2) / 2 < .168);
    const L = sg.reduce((s, [x1, z1, x2, z2]) => s + Math.hypot(x2 - x1, z2 - z1), 0), c = [0, 0];
    for (const [x1, z1, x2, z2] of sg) { const l = Math.hypot(x2 - x1, z2 - z1); c[0] += (x1 + x2) / 2 * l; c[1] += (z1 + z2) / 2 * l; }
    return L > 0 ? [c[0] / L, c[1] / L] : null; };
  let pushed = 0;
  const inside = m => { const P = Float32Array.from(m.positions), cache = new Map();
    for (let v = 0; v < P.length; v += 3) { const y = P[v + 1], sx = y < .95 ? Math.sign(P[v]) || 1 : 0, key = Math.round(y / .004) + ':' + sx;
      if (!cache.has(key)) cache.set(key, sliceAxis(y, sx)); const ax = cache.get(key); if (!ax) continue;
      const dx = P[v] - ax[0], dz = P[v + 2] - ax[1], d = Math.hypot(dx, dz); if (d < .01) continue;
      const h = rayDistances(skinS.seg(y), ax[0], ax[1], dx / d, dz / d)[0]; if (h === undefined || h < .02 || d <= h - .0018) continue;
      const r = h - .0018; P[v] = ax[0] + dx / d * r; P[v + 2] = ax[1] + dz / d * r; pushed++; }
    return {...m, positions: P}; };
  for (const [side] of SIDES) { const M = mus[side]; for (const k of ['io', 'py', 'thigh']) M[k] = k === 'thigh' ? M[k].map(inside) : inside(M[k]); marked[side].eo = inside(marked[side].eo); marked[side].ra = inside(marked[side].ra); }
  stats.verticesPushedInsideSkin = pushed;

  // ---- write
  const put = (key, m, zone, line) => { const p = writer.addMesh(key, m.positions, m.indices); if (zone) p.triZone = writer.addBytes(zone); if (line) p.triLine = writer.addBytes(line); };
  put('Skin', meshes.get('Skin'));
  put('Superficial fascia of abdomen', supf, supf.zone);
  put("Scarpa's fascia", thinLayer(scarpa, 10000));
  put("Colles' fascia", colles);
  put('Deep fascia of abdomen', thinLayer(deep, 20000));
  for (const [side] of SIDES) {
    put(`${side} fascia lata`, thinLayer(fasciaLata[side], 16000));
    put(`${side} external oblique`, marked[side].eo, null, marked[side].eo.line);
    put(`${side} rectus abdominis`, marked[side].ra, marked[side].ra.zone);
    put(`${side} internal oblique`, thin(mus[side].io, 8000)); put(`${side} transversus abdominis`, thin(mus[side].ta, 8000)); put(`${side} pyramidalis`, thin(mus[side].py, 2500, .002));
    put(`${side} psoas major`, thin(mus[side].psoas, 8000)); put(`${side} psoas minor`, psoasMinor[side]); put(`${side} quadratus lumborum`, thin(mus[side].ql, 6000)); put(`${side} iliacus`, thin(mus[side].iliacus, 6000));
    put(`${side} thigh and gluteal muscles`, thin(merge(mus[side].thigh.map(m => clip(m, ABOVE(.62)))), 12000));
  }
  put('Linea alba', linea);
  { const sk = merge([...bones, ...femurs]); put('Skeleton', thin(sk, 22000)); }
  const count = (z, v) => z.reduce((s, x) => s + (x === v), 0);
  stats.triangles = {superficial: supf.indices.length / 3, camper: count(supf.zone, 2), scarpa: scarpa.indices.length / 3, deep: deep.indices.length / 3, colles: colles.indices.length / 3,
    fasciaLata: [fasciaLata.Right.indices.length / 3, fasciaLata.Left.indices.length / 3],
    intersections: [1, 2, 3].map(v => count(marked.Right.ra.zone, v) + count(marked.Left.ra.zone, v)), semilunar: [count(marked.Right.eo.line, 1), count(marked.Left.eo.line, 1)]};
  return {stats};
}
