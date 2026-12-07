// Abdominal regions package: the nine regions, the horizontal planes and vertical lines that divide them, the umbilicus and McBurney's point, marked on the skin of the
// front of the trunk, with the abdominal organs and the skeleton behind for orientation. No external model.
// Skin, bones (BodyParts3D, CC BY 4.0) from the atlas (public/models/atlas.json); bony landmarks (jugular notch, pubic symphysis, costal margins, anterior superior iliac spines,
// tubercles of the iliac crests) from the run-test package; organs from the committed organ detail packages (public/models/organ/).
// The levels follow the usual surface definitions:
//   transpyloric plane    halfway between the jugular notch and the upper border of the pubic symphysis (about L1);
//   subcostal plane       through the lowest points of the costal margin (the tenth costal cartilages, about L3); the model has no eighth to tenth costal cartilages,
//                         so the level is taken at the body of the third lumbar vertebra;
//   transumbilical plane  through the umbilicus, at the disc between L3 and L4;
//   transtubercular plane through the tubercles of the iliac crests (about L5);
//   interspinous plane    through the anterior superior iliac spines;
//   midclavicular lines   from the middle of each clavicle down to the midinguinal point (halfway between the anterior superior iliac spine and the pubic symphysis).
// The nine regions lie between the costal margins above and the inguinal ligaments below, divided by the midclavicular lines and the subcostal and transtubercular planes.
import {weld, clipPlane, loopSubdivide, simplify} from '../lib/organ-mesh.mjs';
import {add, sub, mul, len, unit, cross, verticesOf, merge} from '../lib/organ-supply.mjs';
import {organPart} from '../lib/organ-package.mjs';
import {splitPieces} from '../lib/organ-tidy.mjs';

export const id = 'abdominal-regions';
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);
const W = m => weld(m.positions, m.indices, 1e-6);
const clip = (m, ...planes) => { let r = {positions: m.positions, indices: m.indices}; for (const [n, d] of planes) r = clipPlane(r.positions, r.indices, n, d); return r; };
const plain = m => ({positions: m.positions, indices: m.indices});
/** Cuts every triangle that the zero set of f(p) crosses, keeping both sides (new vertices on shared edges are shared), so a boundary follows f = 0 exactly instead of the triangle edges. */
function splitField(m, f) {
  const P = Array.from(m.positions), I = m.indices, val = [], edge = new Map(), out = [];
  for (let v = 0; v < P.length / 3; v++) val.push(f([P[v * 3], P[v * 3 + 1], P[v * 3 + 2]]));
  const cut = (a, b) => { const key = a < b ? `${a}_${b}` : `${b}_${a}`; if (edge.has(key)) return edge.get(key); const t = val[a] / (val[a] - val[b]), i = P.length / 3;
    for (let k = 0; k < 3; k++) P.push(P[a * 3 + k] + (P[b * 3 + k] - P[a * 3 + k]) * t); val.push(0); edge.set(key, i); return i; };
  for (let t = 0; t < I.length; t += 3) {
    const tri = [I[t], I[t + 1], I[t + 2]], neg = tri.map(v => val[v] < 0), k = neg.filter(Boolean).length;
    const lone = k === 1 ? neg.indexOf(true) : k === 2 ? neg.indexOf(false) : -1;
    if (lone < 0 || tri.some(v => val[v] === 0)) { out.push(...tri); continue; }
    const a = tri[lone], b = tri[(lone + 1) % 3], c = tri[(lone + 2) % 3], ab = cut(a, b), ca = cut(c, a);
    out.push(a, ab, ca, ab, b, c, ab, c, ca);
  }
  return {positions: Float32Array.from(P), indices: Uint32Array.from(out)};
}

/** Region (zone) numbers on the skin. */
export const ZONES = ['Right hypochondriac region', 'Epigastric region', 'Left hypochondriac region', 'Right lumbar region', 'Umbilical region', 'Left lumbar region',
  'Right inguinal region', 'Hypogastric region', 'Left inguinal region'];
/** Line numbers on the skin. */
export const LINES = ['Transpyloric plane', 'Subcostal plane', 'Transumbilical plane', 'Transtubercular plane', 'Interspinous plane', 'Midclavicular line', 'Median plane', 'Umbilicus', "McBurney's point"];

export function build({atlasPart, paokaoPart, writer}) {
  const meshes = new Map(), A = sid => W(atlasPart(sid)), pv = name => verticesOf(paokaoPart(name)), mid = name => centroid(pv(name));
  const boundsY = sid => { const v = verticesOf(atlasPart(sid)); return [Math.min(...v.map(p => p[1])), Math.max(...v.map(p => p[1]))]; };

  // ---- levels
  const jug = mid('Jugular notch'), sym = pv('Pubic symphysis'), symTop = Math.max(...sym.map(p => p[1]));
  const asisR = mid('Right anterior superior iliac spine'), asisL = mid('Left anterior superior iliac spine'), tubR = mid('Right tubercle of iliac crest'), tubL = mid('Left tubercle of iliac crest');
  const l3 = boundsY('FJ3162'), disc34 = boundsY('FJ3215');
  const Y = {transpyloric: (jug[1] + symTop) / 2, subcostal: (l3[0] + l3[1]) / 2, umbilical: (disc34[0] + disc34[1]) / 2, tubercular: (tubR[1] + tubL[1]) / 2, spinous: (asisR[1] + asisL[1]) / 2};
  const clavR = centroid(verticesOf(atlasPart('FJ3362'))), clavL = centroid(verticesOf(atlasPart('FJ3237')));
  const symC = centroid(sym), mipR = mul(add(asisR, symC), .5), mipL = mul(add(asisL, symC), .5);
  /** x of the midclavicular line of a side (sx -1 right, +1 left) at height y. */
  const mcl = (sx, y) => { const [c, m] = sx < 0 ? [clavR, mipR] : [clavL, mipL], t = (y - m[1]) / (c[1] - m[1]); return m[0] + (c[0] - m[0]) * t; };

  // costal margin (upper limit of the regions): the margin landmark down to the front end of the tenth rib, then level to the side
  const marginPts = [...pv('Right costal margin'), ...pv('Left costal margin')], xiph = verticesOf(atlasPart('FJ3153')), xiphTip = xiph.reduce((b, p) => p[1] < b[1] ? p : b);
  const tip = sid => verticesOf(atlasPart(sid)).reduce((b, p) => p[2] > b[2] ? p : b), tipR = tip('FJ3330'), tipL = tip('FJ3225');
  const margin = x => {
    const sx = Math.sign(x) || 1, t = sx < 0 ? tipR : tipL, ax = Math.abs(x);
    if (ax >= Math.abs(t[0])) return t[1];
    const s = marginPts.filter(p => Math.sign(p[0]) === sx && Math.abs(Math.abs(p[0]) - ax) < .006);
    const m = s.length ? Math.min(...s.map(p => p[1])) : null, lastX = Math.max(...marginPts.filter(p => Math.sign(p[0]) === sx).map(p => Math.abs(p[0])));
    if (ax <= .012) return xiphTip[1];
    if (m !== null && ax <= lastX) return m;
    const lastY = Math.min(...marginPts.filter(p => Math.sign(p[0]) === sx && Math.abs(p[0]) > lastX - .008).map(p => p[1]));
    return lastY + (t[1] - lastY) * (ax - lastX) / (Math.abs(t[0]) - lastX);
  };
  // the landmark samples are uneven: tabulate the margin every 4 mm and smooth it (moving average), then read it by linear interpolation
  const marginRaw = margin, MX0 = tipR[0] - .01, MSTEP = .004, MN = Math.ceil((tipL[0] + .01 - MX0) / MSTEP);
  let mtab = Array.from({length: MN + 1}, (_, i) => marginRaw(MX0 + i * MSTEP));
  for (let pass = 0; pass < 6; pass++) mtab = mtab.map((v, i) => { const lo = Math.max(0, i - 2), hi = Math.min(MN, i + 2); let s = 0; for (let j = lo; j <= hi; j++) s += mtab[j]; return s / (hi - lo + 1); });
  const marginSmooth = x => { const f = Math.max(0, Math.min(MN, (x - MX0) / MSTEP)), i = Math.min(MN - 1, Math.floor(f)), t = f - i; return mtab[i] * (1 - t) + mtab[i + 1] * t; };
  // lower limit: the inguinal ligaments (anterior superior iliac spine to pubic tubercle) and the upper border of the pubic symphysis between the tubercles
  const tubercR = mid('Right pubic tubercle'), tubercL = mid('Left pubic tubercle');
  const lower = x => { const ax = Math.abs(x), [a, t] = x < 0 ? [asisR, tubercR] : [asisL, tubercL]; if (ax <= Math.abs(t[0])) return symTop; const u = (ax - Math.abs(t[0])) / (Math.abs(a[0]) - Math.abs(t[0])); return t[1] + (a[1] - t[1]) * Math.min(1, u); };

  // ---- the skin of the front of the trunk, refined so the lines can be drawn on it
  let skin = clip(A('FJ2810'), [[0, 1, 0], 1.30], [[0, -1, 0], -.82], [[0, 0, -1], .03], [[1, 0, 0], .2], [[-1, 0, 0], .2]);
  { // the atlas skin has an outer and an inner sheet: keep the one whose normals face outwards, then cut the arms off (they hang more than 16.8 cm from the midline)
    const outward = q => { let s = 0; const Q = q.positions, J = q.indices; for (let t = 0; t < J.length; t += 3) { const v = [0, 1, 2].map(k => [Q[J[t + k] * 3], Q[J[t + k] * 3 + 1], Q[J[t + k] * 3 + 2]]), n = cross(sub(v[1], v[0]), sub(v[2], v[0])), c = centroid(v); s += n[0] * c[0] + n[2] * c[2]; } return s; };
    const outer = splitPieces(W(skin)).sort((a, b) => b.indices.length - a.indices.length).slice(0, 2).sort((a, b) => outward(b) - outward(a))[0];
    skin = splitPieces(W(clip(outer, [[1, 0, 0], .168], [[-1, 0, 0], .168]))).sort((a, b) => b.indices.length - a.indices.length)[0]; }
  skin = loopSubdivide(skin.positions, skin.indices, 2);
  let P = skin.positions, I = skin.indices, nt = I.length / 3, zone = new Uint8Array(nt), line = new Uint8Array(nt);
  const vtx = v => [P[v * 3], P[v * 3 + 1], P[v * 3 + 2]];
  /** The point of the skin in front of (x, y). */
  const onSkin = (x, y) => { let best = null; for (let t = 0; t < nt; t++) { const c = centroid([0, 1, 2].map(k => vtx(I[t * 3 + k]))); if (Math.abs(c[0] - x) < .006 && Math.abs(c[1] - y) < .006 && (!best || c[2] > best[2])) best = c; } return best; };
  // the umbilicus: the dimple of the skin on the midline (the lowest point of the front surface between 3 cm above and 5 cm below the disc between L3 and L4); the transumbilical plane goes through it
  { let best = null; for (let v = 0; v < P.length / 3; v++) { const q = vtx(v); if (Math.abs(q[0]) < .004 && q[1] > Y.umbilical - .05 && q[1] < Y.umbilical + .03) { const yb = Math.round(q[1] / .004);
      if (!best || (q[2] < best.z && Math.abs(q[1] - Y.umbilical) < .05)) { const row = []; for (let w = 0; w < P.length / 3; w++) { const r = vtx(w); if (Math.abs(r[0]) < .004 && Math.round(r[1] / .004) === yb) row.push(r[2]); } const z = Math.max(...row); if (!best || z < best.z) best = {y: q[1], z}; } } }
    if (best) Y.umbilical = best.y; }
  const at = (x, y) => { const q = onSkin(x, y); return q && [x, y, q[2]]; }, umb = at(0, Y.umbilical), mcb = (() => { const p = add(asisR, mul(sub([0, Y.umbilical, 0], asisR), 1 / 3)); return at(p[0], p[1]); })();
  // cut the skin along the region borders, both edges of every line and round the two points, so all of them are smooth curves on the surface
  const HW = .0011, R_UMB = .007, R_MCB = .0045, LEVELS = [Y.transpyloric, Y.subcostal, Y.umbilical, Y.tubercular, Y.spinous];
  const cuts = [p => p[1] - marginSmooth(p[0]), p => p[1] - lower(p[0]), p => p[0] - mcl(-1, p[1]), p => p[0] - mcl(1, p[1]), p => p[1] - Y.subcostal, p => p[1] - Y.tubercular];
  for (const y of LEVELS) cuts.push(p => p[1] - y - HW, p => p[1] - y + HW);
  for (const sx of [-1, 1]) cuts.push(p => p[0] - mcl(sx, p[1]) - HW, p => p[0] - mcl(sx, p[1]) + HW);
  cuts.push(p => p[0] - HW, p => p[0] + HW);
  // the two points: four cuts through the centre first, so the small discs are drawn with enough vertices to be round
  for (const q of [umb, mcb].filter(Boolean)) for (const [u, v] of [[1, 0], [0, 1], [1, 1], [1, -1]]) cuts.push(p => (p[0] - q[0]) * u + (p[1] - q[1]) * v);
  if (umb) cuts.push(p => Math.hypot(p[0] - umb[0], p[1] - umb[1]) - R_UMB);
  if (mcb) cuts.push(p => Math.hypot(p[0] - mcb[0], p[1] - mcb[1]) - R_MCB);
  let cutSkin = {positions: P, indices: I};
  for (const f of cuts) cutSkin = splitField(cutSkin, f);
  P = cutSkin.positions; I = cutSkin.indices; nt = I.length / 3; zone = new Uint8Array(nt); line = new Uint8Array(nt);
  const inArea = c => c[1] <= marginSmooth(c[0]) && c[1] >= lower(c[0]);
  for (let t = 0; t < nt; t++) {
    const a = vtx(I[t * 3]), b = vtx(I[t * 3 + 1]), c3 = vtx(I[t * 3 + 2]), c = centroid([a, b, c3]), n = unit(cross(sub(b, a), sub(c3, a)));
    const front = n[2] > .2, lateral = Math.abs(c[0]) < .17;
    if (front && inArea(c)) { const col = c[0] < mcl(-1, c[1]) ? 0 : c[0] > mcl(1, c[1]) ? 2 : 1, row = c[1] > Y.subcostal ? 0 : c[1] > Y.tubercular ? 1 : 2; zone[t] = 1 + row * 3 + col; }
    if (!front || !lateral) continue;
    if (umb && Math.hypot(c[0] - umb[0], c[1] - umb[1]) < R_UMB) { line[t] = 8; continue; }
    if (mcb && Math.hypot(c[0] - mcb[0], c[1] - mcb[1]) < R_MCB) { line[t] = 9; continue; }
    // a line is the strip of the cut skin within HW of it
    const k = LEVELS.findIndex(y => Math.abs(c[1] - y) < HW);
    if (k >= 0 && c[1] >= lower(c[0]) - .02 && c[1] <= marginSmooth(c[0]) + .06) { line[t] = k + 1; continue; }
    if (c[1] < 1.29 && c[1] > Math.min(lower(c[0]), Y.spinous) - .01 && (Math.abs(c[0] - mcl(-1, c[1])) < HW || Math.abs(c[0] - mcl(1, c[1])) < HW)) { line[t] = 6; continue; }
    if (Math.abs(c[0]) < HW && c[1] > symTop && c[1] < 1.29) line[t] = 7;
  }

  // ---- context: organs (from the organ packages) and the skeleton (atlas)
  const fromPkg = [['Liver', 'liver-gallbladder', 'Liver'], ['Gallbladder', 'liver-gallbladder', 'Gallbladder'], ['Stomach', 'stomach', 'Stomach'], ['Spleen', 'stomach', 'Spleen'],
    ['Pancreas', 'stomach', 'Pancreas'], ['Duodenum', 'stomach', 'Duodenum'], ['Colon', 'intestines', 'Colon'], ['Jejunum', 'intestines', 'Jejunum'], ['Ileum', 'intestines', 'Ileum'],
    ['Appendix', 'intestines', 'Appendix'], ['Rectum', 'intestines', 'Rectum'], ['Kidneys', 'kidney', ['Left kidney', 'Right kidney']], ['Urinary bladder', null, 'FJ3149']];
  // organs are context only: thinned to about 6000 triangles each
  const thin = m => { const nt = m.indices.length / 3; return nt > 6000 ? simplify(m.positions, m.indices, 6000 / nt, .02) : m; };
  for (const [key, organ, there] of fromPkg) meshes.set(key, thin(organ ? (Array.isArray(there) ? merge(there.map(k => W(plain(organPart(organ, k))))) : W(plain(organPart(organ, there)))) : A(there)));
  const bones = ['FJ3152', 'FJ3288', 'FJ3153', 'FJ3178', 'FJ3290', 'FJ3362', 'FJ3237', ...['FJ3330', 'FJ3331', 'FJ3348', 'FJ3225', 'FJ3226', 'FJ3236'],
    'FJ3343', 'FJ3345', 'FJ3254', 'FJ3255', 'FJ3341', 'FJ3251', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3168'].filter(sid => { try { atlasPart(sid); return true; } catch { return false; } });
  { const sk = merge(bones.map(A)), nt = sk.indices.length / 3; meshes.set('Skeleton', simplify(sk.positions, sk.indices, Math.min(1, 16000 / nt), .01)); }
  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  { const p = writer.addMesh('Skin', P, I); p.triZone = writer.addBytes(zone); p.triLine = writer.addBytes(line); }
  const counts = a => { const c = {}; for (const v of a) if (v) c[v] = (c[v] || 0) + 1; return c; };
  const f3 = v => +v.toFixed(3);
  return {stats: {levels: Object.fromEntries(Object.entries(Y).map(([k, v]) => [k, f3(v)])), mcl: [f3(mcl(-1, Y.umbilical)), f3(mcl(1, Y.umbilical))], zones: counts(zone), lines: counts(line), umbilicus: umb?.map(f3), mcburney: mcb?.map(f3)}};
}
