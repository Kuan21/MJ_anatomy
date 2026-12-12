// Diaphragm detail package: the diaphragm of the atlas (BodyParts3D, CC BY 4.0) with its parts marked on its surface, the openings through it, the arcuate ligaments and the
// phrenico-oesophageal ligament, and the oesophagus, stomach, aorta, inferior vena cava, psoas major muscles and the lower thoracic and upper lumbar skeleton for orientation.
// Surface zones of the diaphragm (one per triangle; the borders are cut into the surface so they are smooth curves):
//   1 central tendon   a three-leafed (trefoil) area on the top of the dome, a little in front of the middle: one leaflet forwards, one to each side and backwards;
//   2 sternal part     the slips from the back of the xiphoid process, the front of the dome within 16 mm of the midline;
//   3 costal part      the rest of the front and sides, from the inner surfaces of the lower six costal cartilages and ribs;
//   4 right crus, 5 left crus   the two tendinous legs on the front of the upper lumbar vertebrae (the right longer, to L3; the left to L2) and the fibres that rise from them
//                      into the back of the dome; the right crus also forms both margins of the oesophageal hiatus;
//   6 the other lumbar fibres   from the medial and lateral arcuate ligaments, between the crura and the costal part.
//   The lumbar part is 4 + 5 + 6.
// Lines (strips on the surface): 1 margin of the oesophageal hiatus (the wall of the tunnel the oesophagus passes through and a 3–5 mm lip round it, at about T10),
//   2 margin of the vena caval hiatus (in the central tendon, at about T8).
// The openings are found in the atlas mesh itself (it has a tunnel round the oesophagus and one round the inferior vena cava); the parts are placed after the usual descriptions and
// their borders are schematic. The arcuate ligaments are bands with thickness built along the lower edge of the diaphragm: the median one arches over the front of the aorta between
// the crura (at T12), each medial one from the side of the body of L1 over the psoas major to the tip of the transverse process of L1, each lateral one from that tip to the
// twelfth rib. The phrenico-oesophageal ligament is a thin cuff from the lower surface of the diaphragm round the oesophageal hiatus to the wall of the oesophagus just above the
// stomach. All of these are schematic (示意).
import {weld, clipPlane, simplify} from '../lib/organ-mesh.mjs';
import {add, sub, mul, len, unit, cross, verticesOf, merge, lerp} from '../lib/organ-supply.mjs';
import {band, splitByField} from '../lib/organ-parts.mjs';
import {slab} from '../lib/organ-sheet.mjs';

export const id = 'diaphragm';
const W = m => weld(m.positions, m.indices, 1e-6);
const clip = (m, ...planes) => { let r = {positions: m.positions, indices: m.indices}; for (const [n, d] of planes) r = clipPlane(r.positions, r.indices, n, d); return r; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mm = p => p.map(v => v * 1000), M = (x, y, z) => [x / 1000, y / 1000, z / 1000];

// ---- the openings (mm): a point on the axis and its direction
const OESO = {c: [11, 1226, 0], n: unit([.2, -.8, .55]), r: 9.5, half: 18};
const CAVAL = {c: [-16, 1260, 15], n: [0, -1, 0], r: 14.5, half: 10};
const axial = (o, p) => { const d = sub(p, o.c), s = dot(d, o.n); return {s, r: len(sub(d, mul(o.n, s)))}; };

// ---- the parts (mm)
const T0 = [-4, 22];                                      // centre of the central tendon, plan view (x, z)
const angDiff = (a, b) => { let d = a - b; while (d > 180) d -= 360; while (d < -180) d += 360; return d; };
const bump = (th, c, s) => Math.exp(-((angDiff(th, c) / s) ** 2) / 2);
/** Reach of the central tendon from T0 by direction (degrees from straight forwards, + towards the left): one leaflet forwards, one to each side and back. */
const tendonR = th => 14 + 34 * bump(th, 0, 30) + 62 * bump(th, -118, 26) + 52 * bump(th, 118, 26);
const TENDON_FLOOR = 1228, CRUS_TOP = 1180;
/** Where the lumbar part meets the costal part: the line from T0 to where the lateral arcuate ligament reaches the twelfth rib (about 62 mm from the midline, 67 mm behind). */
const lumbarEdge = sx => { const b = [sx * 62 - T0[0], -67 - T0[1]], l = Math.hypot(...b); return p => ((p[0] - T0[0]) * b[1] - (p[2] - T0[1]) * b[0]) / l * sx; };
const lumbarR = lumbarEdge(-1), lumbarL = lumbarEdge(1);
/** x of the border between the right and left crus: between the two legs below, to the left of the oesophageal hiatus beside it (the right crus surrounds it), near the midline above it. */
const crusSplit = y => y < 1150 ? 3 : y < 1175 ? 3 + 17 * (y - 1150) / 25 : y < 1240 ? 20 : y < 1255 ? 20 - 14 * (y - 1240) / 15 : 6;
const nearOeso = p => { const a = axial(OESO, p); return a.r < 24 && Math.abs(a.s) < 26; };

/** Zone of a point of the diaphragm (mm). */
export function zoneOf(p) {
  const [x, y, z] = p, dx = x - T0[0], dz = z - T0[1], th = Math.atan2(dx, dz) * 180 / Math.PI;
  if (y > TENDON_FLOOR && Math.hypot(dx, dz) < tendonR(th)) return 1;
  const lumbar = x < T0[0] ? lumbarR(p) > 0 : lumbarL(p) > 0, nh = nearOeso(p);
  // the junction of the crura over the aorta and below the hiatus, close to the middle of the plan, is crus whatever its direction from the tendon
  const junction = y < 1235 && Math.abs(x - 4) < 30 && z < 18;
  if (lumbar || (y < CRUS_TOP && Math.abs(x) < 40 && z > -45) || nh || junction) {
    if (junction) return x < crusSplit(y) ? 4 : 5;
    if (nh || (Math.abs(x - 4) < 34 && z > -48)) return x < crusSplit(y) ? 4 : 5;
    return 6;
  }
  if (Math.abs(x) < 16 && z > 55) return 2;
  return 3;
}
/** Line of a point of the diaphragm (mm): 1 oesophageal hiatus, 2 vena caval hiatus, 0 none. */
export function lineOf(p) {
  for (const [k, o] of [[1, OESO], [2, CAVAL]]) { const a = axial(o, p); if (a.r < o.r && Math.abs(a.s) < o.half) return k; }
  return 0;
}
/** The level sets along which the surface is cut, so every border above is a smooth curve on it. */
const FIELDS = [
  p => p[1] - TENDON_FLOOR, p => { const dx = p[0] - T0[0], dz = p[2] - T0[1]; return Math.hypot(dx, dz) - tendonR(Math.atan2(dx, dz) * 180 / Math.PI); },
  lumbarR, lumbarL, p => p[0] - T0[0], p => p[1] - CRUS_TOP, p => p[0] - 40, p => p[0] + 40, p => p[2] + 45, p => p[0] - 38, p => p[0] + 30, p => p[2] + 48,
  p => p[1] - 1235, p => p[0] - 34, p => p[0] + 26, p => p[2] - 18,
  p => p[0] - crusSplit(p[1]), p => p[0] - 16, p => p[0] + 16, p => p[2] - 55,
  p => axial(OESO, p).r - 24, p => axial(OESO, p).s - 26, p => axial(OESO, p).s + 26,
  ...[OESO, CAVAL].flatMap(o => [p => axial(o, p).r - o.r, p => axial(o, p).s - o.half, p => axial(o, p).s + o.half]),
];

/** First hit of the ray o + t d (t > 0) with a mesh, or null. */
function rayHit(m, o, d) {
  const P = m.positions, I = m.indices; let best = Infinity;
  for (let t = 0; t < I.length; t += 3) {
    const a = [P[I[t] * 3], P[I[t] * 3 + 1], P[I[t] * 3 + 2]], b = [P[I[t + 1] * 3], P[I[t + 1] * 3 + 1], P[I[t + 1] * 3 + 2]], c = [P[I[t + 2] * 3], P[I[t + 2] * 3 + 1], P[I[t + 2] * 3 + 2]];
    const e1 = sub(b, a), e2 = sub(c, a), h = cross(d, e2), det = dot(e1, h); if (Math.abs(det) < 1e-12) continue;
    const f = 1 / det, s = sub(o, a), u = f * dot(s, h); if (u < 0 || u > 1) continue; const q = cross(s, e1), v = f * dot(d, q); if (v < 0 || u + v > 1) continue;
    const tt = f * dot(e2, q); if (tt > 1e-6 && tt < best) best = tt;
  }
  return best < Infinity ? add(o, mul(d, best)) : null;
}
/** Nearest point of a point list to p. */
const nearestOf = (V, p) => V.reduce((b, q) => len(sub(q, p)) < len(sub(b, p)) ? q : b);
/** Moves each inner point of a path away from a set of points until it is `clear` from all of them, pushing along `dir`. */
const pushClear = (path, V, clear, dir) => path.map((p, i) => { if (i === 0 || i === path.length - 1) return p; let q = p; for (let k = 0; k < 40 && V.some(v => len(sub(v, q)) < clear); k++) q = add(q, mul(dir, .0005)); return q; });

export function build({atlasPart, writer}) {
  const A = sid => W(atlasPart(sid)), meshes = new Map();

  // ---- the diaphragm, cut along the borders and labelled
  let dia = A('FJ3131');
  let cut = {positions: dia.positions, indices: dia.indices, zone: new Uint8Array(dia.indices.length / 3), line: new Uint8Array(dia.indices.length / 3)};
  for (const f of FIELDS) cut = splitByField(cut, p => f(mm(p)));
  const nt = cut.indices.length / 3, zone = new Uint8Array(nt), line = new Uint8Array(nt), P = cut.positions, I = cut.indices;
  for (let t = 0; t < nt; t++) { const c = [0, 1, 2].map(k => (P[I[t * 3] * 3 + k] + P[I[t * 3 + 1] * 3 + k] + P[I[t * 3 + 2] * 3 + k]) / 3 * 1000); zone[t] = zoneOf(c); line[t] = lineOf(c); }
  dia = {positions: cut.positions, indices: cut.indices};
  const diaV = verticesOf(dia);

  // ---- context
  const thin = (m, n) => { const k = m.indices.length / 3; return k > n ? simplify(m.positions, m.indices, n / k, .02) : m; };
  const oeso = clip(A('FJ2563'), [[0, 1, 0], 1.33]);
  const aorta = merge([clip(A('FJ1931'), [[0, 1, 0], 1.33]), clip(A('FJ1932'), [[0, -1, 0], -1.03])]);
  const ivc = merge([clip(A('FJ3659'), [[0, -1, 0], -1.03]), clip(A('FJ3441'), [[0, 1, 0], 1.29])]);
  const psoas = merge([clip(A('FJ1431'), [[0, -1, 0], -.98]), clip(A('FJ1431M'), [[0, -1, 0], -.98])]);
  meshes.set('Esophagus', oeso); meshes.set('Stomach', thin(A('FJ2564'), 6000)); meshes.set('Aorta', aorta); meshes.set('Inferior vena cava', ivc); meshes.set('Psoas major', thin(psoas, 8000));
  const BONES = ['FJ3174', 'FJ3175', 'FJ3154', 'FJ3155', 'FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3234', 'FJ3235', 'FJ3236', 'FJ3225', 'FJ3226', 'FJ3227', 'FJ3346', 'FJ3347', 'FJ3348',
    'FJ3330', 'FJ3331', 'FJ3332', 'FJ3255', 'FJ3345', 'FJ3153', 'FJ3178'];
  { const sk = merge(BONES.map(A)), k = sk.indices.length / 3; meshes.set('Skeleton', simplify(sk.positions, sk.indices, Math.min(1, 24000 / k), .01)); }

  // ---- arcuate ligaments (bands 5 mm wide, 2 mm thick) along the lower edge of the diaphragm
  const bodyV = id => verticesOf(atlasPart(id)), aortaV = verticesOf(aorta), psoasV = verticesOf(psoas), L1 = bodyV('FJ3157');
  // median: along the underside of the arch of the diaphragm between the crura, in front of the aorta; the points are the lowest diaphragm vertices above the gap for the aorta
  const arch = [];
  for (let x = -13; x <= 17; x += 3) { const v = diaV.filter(p => Math.abs(p[0] * 1000 - x) < 1.5 && p[2] > -.03 && p[2] < .02 && p[1] > 1.135 && p[1] < 1.2); if (v.length) arch.push(add(v.reduce((b, p) => p[1] < b[1] ? p : b), [0, .0012, 0])); }
  const median = pushClear(arch, aortaV, .0022, [0, 0, 1]);
  meshes.set('Median arcuate ligament', band(median, .005, .0025, {face: [0, 0, 1], per: 6}));
  const medial = [], lateral = [], report = {median: median.length};
  for (const sx of [-1, 1]) {
    // tip of the transverse process of L1 and the side of its body; the twelfth rib where the lateral arcuate ligament reaches it (about 58 mm from the midline, its lower border)
    const tip = L1.reduce((b, p) => sx * p[0] > sx * b[0] ? p : b), bodySide = L1.filter(p => p[2] > -.025 && Math.abs(p[1] - 1.128) < .012).reduce((b, p) => sx * p[0] > sx * b[0] ? p : b);
    const rib = bodyV(sx < 0 ? 'FJ3332' : 'FJ3227').filter(p => Math.abs(Math.abs(p[0]) - .058) < .004), ribLow = rib.reduce((b, p) => p[1] < b[1] ? p : b);
    const tipFront = add(tip, [0, 0, .003]);
    // medial: from the side of the body of L1, forwards over the psoas major, to the front of the tip of the transverse process
    const m0 = add(bodySide, [sx * .001, 0, 0]), mMid = lerp(m0, tipFront, .5);
    const med = pushClear([m0, lerp(m0, mMid, .5), mMid, lerp(mMid, tipFront, .5), tipFront], psoasV, .0025, [0, 0, 1]);
    // lateral: from the tip of the transverse process to the lower border of the twelfth rib, touching the lower edge of the diaphragm on the way
    const mid = lerp(tipFront, ribLow, .5), edge = nearestOf(diaV.filter(p => p[2] < -.02 && sx * p[0] > .03 && sx * p[0] < .07 && p[1] < 1.15), mid);
    const lat = [tipFront, lerp(tipFront, edge, .5), lerp(mid, edge, .6), lerp(edge, ribLow, .5), add(ribLow, [0, .001, 0])];
    medial.push(band(med, .005, .002, {face: [0, 0, 1], per: 6})); lateral.push(band(lat, .005, .002, {face: [0, 0, 1], per: 6}));
    report[sx < 0 ? 'right' : 'left'] = {tip: mm(tip).map(Math.round), body: mm(bodySide).map(Math.round), rib: mm(ribLow).map(Math.round), edge: mm(edge).map(Math.round)};
  }
  meshes.set('Medial arcuate ligament', merge(medial)); meshes.set('Lateral arcuate ligament', merge(lateral));

  // ---- phrenico-oesophageal ligament: a cuff 0.8 mm thick from the lower surface of the diaphragm round the hiatus to the oesophagus just above the stomach
  { const n = OESO.n, c = M(...OESO.c), e1 = unit(cross(n, [0, 0, 1])), e2 = unit(cross(n, e1)), ring = 32, low = add(c, mul(n, .022)), G = [[], [], [], []];
    const lip = diaV.filter(p => { const a = axial(OESO, mm(p)); return a.s > 0 && a.s < 22 && a.r < 18; });
    for (let k = 0; k <= ring; k++) {
      const a = 2 * Math.PI * k / ring, out = add(mul(e1, Math.cos(a)), mul(e2, Math.sin(a)));
      // on the oesophagus: the surface point in this direction at 22 mm below the hiatus centre (0.6 mm outside it)
      const wall = rayHit(oeso, add(low, mul(out, .012)), mul(out, -1)) ?? add(low, mul(out, .006)), w = add(wall, mul(out, .0006));
      // on the diaphragm: the surface point nearest to the place 10 mm below the hiatus centre and 11 mm out from the axis (the lower lip of the hiatus), 0.6 mm off it
      const target = add(add(c, mul(n, .010)), mul(out, .011)), hit = nearestOf(lip, target), h = add(hit, mul(unit(sub(w, hit)), .0006));
      G[0].push(w); G[1].push(lerp(w, h, .35)); G[2].push(lerp(w, h, .7)); G[3].push(h);
    }
    // the cuff bulges a little outwards between its two ends
    for (let k = 0; k <= ring; k++) for (const [r, f] of [[1, .0015], [2, .0012]]) { const out = unit(sub(G[r][k], add(c, mul(n, dot(sub(G[r][k], c), n))))); G[r][k] = add(G[r][k], mul(out, f)); }
    meshes.set('Phrenico-esophageal ligament', slab(G, .0008));
  }

  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  { const p = writer.addMesh('Diaphragm', dia.positions, dia.indices); p.triZone = writer.addBytes(zone); p.triLine = writer.addBytes(line); }
  const counts = a => { const c = {}; for (const v of a) if (v) c[v] = (c[v] || 0) + 1; return c; };
  return {stats: {zones: counts(zone), lines: counts(line), triangles: nt, ...report}};
}
