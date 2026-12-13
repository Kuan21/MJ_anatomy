// Oesophagus detail package: the oesophagus of the atlas (BodyParts3D, CC BY 4.0), smoothed, with its three constrictions, the lower oesophageal sphincter and the
// oesophagogastric junction marked on its surface; the inferior pharyngeal constrictor with its lowest part (the cricopharyngeus) marked; and the cricoid and thyroid cartilages,
// trachea, main bronchi, aorta, left atrium, diaphragm, stomach and the vertebrae from C5 to L1 for orientation.
// Surface zones of the oesophagus (one per triangle; each border is a plane across the tube, square to its axis, cut into the surface so it is a smooth ring):
//   1 cervical constriction       its first 15 mm or so, from the lower border of the cricoid cartilage (level of C6), where the cricopharyngeus closes it;
//   2 thoracic (broncho-aortic) constriction   the stretch where the arch of the aorta lies against its left side and the left main bronchus crosses in front of it (T4–T5);
//                                 the atlas puts these two contacts 10 mm apart, so they are one band;
//   3 diaphragmatic constriction  where it passes through the oesophageal hiatus (T10): 10 mm either side of the middle of the opening.
// Lines (strips on the surface): 1 lower oesophageal sphincter, the last 30 mm above the junction with the stomach (it straddles the hiatus);
//   2 oesophagogastric junction, a 3 mm ring where the oesophagus meets the stomach (the Z-line is on the lining inside, at about this level).
// Inferior pharyngeal constrictor zones: 2 cricopharyngeus, its lowest band of fibres (below the plane 10 mm above the lower edge of the muscle), which arises from the
// sides of the arch of the cricoid cartilage and runs horizontally round the back; 1 the rest (thyropharyngeal part).
// The contacts and the junction are found in the atlas meshes (the nearest approach of the aorta and the left main bronchus, the oesophageal hiatus of the diaphragm, and
// the line where the oesophagus enters the stomach); the lengths of the bands follow the usual descriptions and are schematic (示意).
import {weld, clipPlane, simplify, loopSubdivide} from '../lib/organ-mesh.mjs';
import {add, sub, mul, len, unit, verticesOf, merge, insideMesh} from '../lib/organ-supply.mjs';
import {splitByField} from '../lib/organ-parts.mjs';

export const id = 'esophagus';
const W = m => weld(m.positions, m.indices, 1e-6);
const clip = (m, ...planes) => { let r = {positions: m.positions, indices: m.indices}; for (const [n, d] of planes) r = clipPlane(r.positions, r.indices, n, d); return r; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const mm = p => p.map(v => v * 1000);

// ---- landmarks found in the atlas (mm, y up)
const CERVICAL_END = 15;                // length of the cervical constriction below the upper end of the oesophagus, along its axis
const AORTO_BRONCHIAL = [1392, 1352];   // levels between which the arch of the aorta (1370–1390, on the left) and the left main bronchus (1355–1375, in front) touch it
const HIATUS = [11, 1226, 0];           // middle of the oesophageal hiatus of the diaphragm
const HIATUS_HALF = 10, LES_LEN = 30, Z_HALF = 1.5, CRICO_BAND = 10;

/** Centre line of a tube that runs mostly up and down: centroids of horizontal slices, top to bottom, smoothed, with the arc length from the top. */
function axisOf(V, step = 3) {
  const ys = V.map(p => p[1]), lo = Math.min(...ys), hi = Math.max(...ys), pts = [];
  for (let y = hi - step / 2; y > lo; y -= step) { const s = V.filter(p => Math.abs(p[1] - y) < step / 2); if (s.length > 4) pts.push([0, 1, 2].map(k => s.reduce((a, p) => a + p[k], 0) / s.length)); }
  for (let pass = 0; pass < 3; pass++) for (let i = 1; i + 1 < pts.length; i++) pts[i] = mul(add(add(pts[i - 1], pts[i + 1]), mul(pts[i], 2)), .25);
  const s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + len(sub(pts[i], pts[i - 1])));
  const tangent = i => unit(sub(pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]));   // points up the tube
  const at = arc => { let i = s.findIndex(v => v >= arc); if (i < 0) i = pts.length - 1; return {c: pts[i], n: tangent(i), s: s[i]}; };
  const nearest = q => { let b = 0; for (let i = 1; i < pts.length; i++) if (len(sub(pts[i], q)) < len(sub(pts[b], q))) b = i; return {c: pts[b], n: tangent(b), s: s[b]}; };
  const atY = y => { let b = 0; for (let i = 1; i < pts.length; i++) if (Math.abs(pts[i][1] - y) < Math.abs(pts[b][1] - y)) b = i; return {c: pts[b], n: tangent(b), s: s[b]}; };
  return {pts, at, nearest, atY};
}
/** Signed distance of p from the plane through a.c square to a.n (positive up the tube). */
const side = (a, p) => dot(sub(p, a.c), a.n);

/** Keeps the triangles for which keep(t) is true and closes the one open end this leaves with a fan round its centre. */
function endAtJunction(m, zone, line, keep) {
  const idx = [], z = [], l = [], count = new Map();
  for (let t = 0; t < m.indices.length / 3; t++) if (keep(t)) { const tri = [m.indices[t * 3], m.indices[t * 3 + 1], m.indices[t * 3 + 2]]; idx.push(...tri); z.push(zone[t]); l.push(line[t]);
    for (let k = 0; k < 3; k++) { const a = tri[k], b = tri[(k + 1) % 3], key = a < b ? `${a}_${b}` : `${b}_${a}`; count.set(key, (count.get(key) || 0) + 1); } }
  const open = []; for (let t = 0; t < idx.length; t += 3) for (let k = 0; k < 3; k++) { const a = idx[t + k], b = idx[t + (k + 1) % 3]; if (count.get(a < b ? `${a}_${b}` : `${b}_${a}`) === 1) open.push([a, b]); }
  const pos = Array.from(m.positions), c = [0, 0, 0]; for (const [a] of open) for (let k = 0; k < 3; k++) c[k] += pos[a * 3 + k] / open.length;
  const ci = pos.length / 3; pos.push(...c);
  for (const [a, b] of open) { idx.push(b, a, ci); z.push(0); l.push(0); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx), zone: Uint8Array.from(z), line: Uint8Array.from(l), open: open.length};
}

export function build({atlasPart, writer}) {
  const A = sid => W(atlasPart(sid)), meshes = new Map(), report = {};

  // ---- the oesophagus: the atlas mesh is coarse (296 triangles), so it is smoothed by subdivision
  const raw = A('FJ2563'), eso0 = loopSubdivide(raw.positions, raw.indices, 3), V = verticesOf(eso0).map(mm), axis = axisOf(V);
  const stomach = A('FJ2564');
  // the junction with the stomach: the plane that best fits the line where the oesophagus surface crosses the stomach surface
  const inside = V.map(p => insideMesh(stomach, p.map(v => v / 1000))), cross = [];
  for (let t = 0; t < eso0.indices.length; t += 3) for (let k = 0; k < 3; k++) { const a = eso0.indices[t + k], b = eso0.indices[t + (k + 1) % 3]; if (inside[a] !== inside[b]) cross.push(mul(add(V[a], V[b]), .5)); }
  const gC = mul(cross.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / cross.length), cov = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
  for (const p of cross) { const d = sub(p, gC); for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) cov[i][j] += d[i] * d[j]; }
  // smallest principal direction = normal of the fitted plane (inverse power iteration via shifted power iteration)
  const tr = cov[0][0] + cov[1][1] + cov[2][2]; let nrm = [0, 1, 0];
  for (let k = 0; k < 80; k++) nrm = unit([0, 1, 2].map(i => tr * nrm[i] - (cov[i][0] * nrm[0] + cov[i][1] * nrm[1] + cov[i][2] * nrm[2])));
  const junctionAxis = axis.nearest(gC); if (dot(nrm, junctionAxis.n) < 0) nrm = mul(nrm, -1);
  const EGJ = {c: gC, n: nrm};
  const top = axis.at(0), cervEnd = axis.at(CERVICAL_END), abUp = axis.atY(AORTO_BRONCHIAL[0]), abLow = axis.atY(AORTO_BRONCHIAL[1]), hia = axis.nearest(HIATUS);
  const lesTop = axis.at(junctionAxis.s - LES_LEN);
  report.landmarks = {top: top.c.map(Math.round), cervicalEnd: cervEnd.c.map(Math.round), hiatus: hia.c.map(Math.round), junction: gC.map(Math.round), junctionNormal: nrm.map(v => +v.toFixed(2)),
    abdominalLength: Math.round(junctionAxis.s - hia.s), crossings: cross.length};

  const zoneOf = p => {
    if (side(cervEnd, p) > 0 && p[1] > cervEnd.c[1] - 20) return 1;
    if (side(abUp, p) < 0 && side(abLow, p) > 0 && Math.abs(p[1] - (abUp.c[1] + abLow.c[1]) / 2) < 40) return 2;
    if (Math.abs(side(hia, p)) < HIATUS_HALF && len(sub(p, hia.c)) < 30) return 3;
    return 0;
  };
  const lineOf = p => {
    const g = side(EGJ, p);
    if (Math.abs(g) < Z_HALF && len(sub(p, gC)) < 25) return 2;
    if (g >= Z_HALF && side(lesTop, p) < 0 && len(sub(p, gC)) < LES_LEN + 20) return 1;
    return 0;
  };
  const FIELDS = [p => side(cervEnd, p), p => side(abUp, p), p => side(abLow, p), p => side(hia, p) - HIATUS_HALF, p => side(hia, p) + HIATUS_HALF,
    p => side(EGJ, p) - Z_HALF, p => side(EGJ, p) + Z_HALF, p => side(lesTop, p)];
  let cut = {positions: eso0.positions, indices: eso0.indices, zone: new Uint8Array(eso0.indices.length / 3), line: new Uint8Array(eso0.indices.length / 3)};
  for (const f of FIELDS) cut = splitByField(cut, p => f(mm(p)));
  const nt = cut.indices.length / 3, zone = new Uint8Array(nt), line = new Uint8Array(nt);
  for (let t = 0; t < nt; t++) { const c = [0, 1, 2].map(k => (cut.positions[cut.indices[t * 3] * 3 + k] + cut.positions[cut.indices[t * 3 + 1] * 3 + k] + cut.positions[cut.indices[t * 3 + 2] * 3 + k]) / 3 * 1000); zone[t] = zoneOf(c); line[t] = lineOf(c); }
  // the atlas oesophagus runs on about 10 mm inside the stomach; it is cut off just below the junction and the cut is closed (the cap lies inside the stomach)
  const eso = endAtJunction(cut, zone, line, t => { const c = [0, 1, 2].map(k => (cut.positions[cut.indices[t * 3] * 3 + k] + cut.positions[cut.indices[t * 3 + 1] * 3 + k] + cut.positions[cut.indices[t * 3 + 2] * 3 + k]) / 3 * 1000); return side(EGJ, c) > -Z_HALF || len(sub(c, gC)) > 40; });

  // ---- inferior pharyngeal constrictor (both halves), its lowest band marked as the cricopharyngeus
  const ipc = merge([A('FJ2740'), A('FJ2752')]), ipcLow = Math.min(...verticesOf(ipc).map(p => p[1] * 1000)), cricoTop = ipcLow + CRICO_BAND;
  let ic = {positions: ipc.positions, indices: ipc.indices, zone: new Uint8Array(ipc.indices.length / 3), line: new Uint8Array(ipc.indices.length / 3)};
  ic = splitByField(ic, p => p[1] * 1000 - cricoTop);
  const nti = ic.indices.length / 3, izone = new Uint8Array(nti);
  for (let t = 0; t < nti; t++) { const y = (ic.positions[ic.indices[t * 3] * 3 + 1] + ic.positions[ic.indices[t * 3 + 1] * 3 + 1] + ic.positions[ic.indices[t * 3 + 2] * 3 + 1]) / 3 * 1000; izone[t] = y < cricoTop ? 2 : 1; }
  report.cricopharyngeus = {lowEdge: Math.round(ipcLow), top: Math.round(cricoTop)};

  // ---- context
  const thin = (m, n) => { const k = m.indices.length / 3; return k > n ? simplify(m.positions, m.indices, n / k, .02) : m; };
  meshes.set('Cricoid cartilage', A('FJ2440'));
  meshes.set('Thyroid cartilage', A('FJ2808'));
  meshes.set('Trachea', A('FJ2541'));
  meshes.set('Main bronchi', merge([A('FJ2450'), A('FJ2539')]));
  meshes.set('Aorta', merge([A('FJ3413'), A('FJ3411'), A('FJ1931'), clip(A('FJ1932'), [[0, -1, 0], -1.15])]));
  meshes.set('Left atrium', thin(A('FJ2438'), 3000));
  meshes.set('Diaphragm', thin(A('FJ3131'), 12000));
  meshes.set('Stomach', thin(stomach, 6000));
  const BONES = ['FJ3167', 'FJ3170', 'FJ3172', 'FJ3158', 'FJ3160', 'FJ3163', 'FJ3166', 'FJ3169', 'FJ3171', 'FJ3173', 'FJ3174', 'FJ3175', 'FJ3154', 'FJ3155', 'FJ3156', 'FJ3157'];
  { const sk = merge(BONES.map(A)), k = sk.indices.length / 3; meshes.set('Vertebrae', simplify(sk.positions, sk.indices, Math.min(1, 20000 / k), .01)); }

  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  { const p = writer.addMesh('Inferior pharyngeal constrictor', ic.positions, ic.indices); p.triZone = writer.addBytes(izone); }
  { const p = writer.addMesh('Esophagus', eso.positions, eso.indices); p.triZone = writer.addBytes(eso.zone); p.triLine = writer.addBytes(eso.line); }
  const counts = a => { const c = {}; for (const v of a) if (v) c[v] = (c[v] || 0) + 1; return c; };
  return {stats: {zones: counts(eso.zone), lines: counts(eso.line), pharynx: counts(izone), triangles: eso.indices.length / 3, ...report}};
}
