// Liver, gallbladder and biliary tract detail package. No external model: the BodyParts3D liver segments, gallbladder, bile ducts and hepatic vessels (public/models/atlas.json, CC BY 4.0,
// already in the repository). The liver is the atlas segments put together into one surface (each kept as it is, subdivided once), so its lobes and landmarks are surface labels:
//   Liver  zone = lobe × 10 + surface: lobe 1 right (segments IV upper part, V–VIII and the posterior piece the atlas calls IX), 2 left (II, III), 3 quadrate (the part of IV on the
//          visceral surface below the porta hepatis), 4 caudate (I); surface 1 diaphragmatic, 2 visceral;
//          line 1 porta hepatis, 2 bare area, 3 coronary ligament (the border of the bare area), 4 right triangular ligament, 5 left triangular ligament,
//          6 attachment of the falciform ligament (the border between IV and II/III on the diaphragmatic surface).
//          The zone byte also carries the Couinaud segment: 1 + index of (lobe × 10 + surface) in [11, 12, 21, 22, 31, 32, 41, 42] × 9 + (atlas segment − 1).
//   Gallbladder zone 1 fundus, 2 body, 3 neck — along its long axis from the cystic duct.
// Built by us (schematic): round ligament of the liver and ligamentum venosum (cords in their fissures), cystic artery and cystic vein, hepatic plexus, the celiac trunk redrawn
// along its centre line with the first centimetre of the left gastric and splenic arteries.
import {weld, loopSubdivide, graphOf, dijkstra, clipPlane, vertexNormals, smoothPolyline, simplify} from '../lib/organ-mesh.mjs';
import {patchBody, taubin} from '../lib/organ-space.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, nearest, merge, tubeThrough, centreline, insideMesh} from '../lib/organ-supply.mjs';
import {tidy} from '../lib/organ-tidy.mjs';
import {smoothLabels, triangleLabels, band, onSurface, marchOnSurface} from '../lib/organ-parts.mjs';

export const id = 'liver-gallbladder';
const D = (a, b) => len(sub(a, b));
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);

/** Liver segment meshes of the atlas and their segment number (the atlas has two pieces for VIII and a posterior piece it names IX). */
const SEGMENTS = [['FJ2816', 1], ['FJ2818', 2], ['FJ2819', 3], ['FJ2820', 4], ['FJ2821', 5], ['FJ2822', 6], ['FJ2409', 7], ['FJ2823', 8], ['FJ2824', 8], ['FJ1858', 9]];
/** Couinaud segment of the atlas pieces whose atlas number does not match their position: the atlas pieces FJ2409 and FJ2822 are the same low, posterior region (one is a duplicate of the other,
 *  both are segment VI), and FJ2823 and FJ1858 are the same high, posterior region (segment VII), so that the segment colouring has no overlapping patches and follows where each piece lies. */
const COUINAUD = {FJ2409: 6, FJ2823: 7, FJ1858: 7, FJ2824: 8};
/** Atlas pieces merged into one structure: key -> ids (duplicate pieces of the atlas are left out). */
const MERGED = {
  'Right hepatic artery': ['FJ3117', 'FJ1924', 'FJ1916', 'FJ3075', 'FJ3076', 'FJ3114', 'FJ3115', 'FJ3116'],
  'Left hepatic artery': ['FJ3095', 'FJ1874', 'FJ3077', 'FJ3091', 'FJ3092', 'FJ3093', 'FJ3106', 'FJ3107'],
  'Right branch of portal vein': ['FJ3122', 'FJ2405', 'FJ3073', 'FJ3074', 'FJ3111', 'FJ3112', 'FJ3113', 'FJ1914'],
  'Left branch of portal vein': ['FJ3102', 'FJ2404', 'FJ3124', 'FJ3125', 'FJ3126', 'FJ3127', 'FJ3128'],
  'Right hepatic vein': ['FJ2416', 'FJ3118', 'FJ3119', 'FJ3120', 'FJ3121'],
  'Middle hepatic vein': ['FJ2414', 'FJ1867', 'FJ3083', 'FJ3084', 'FJ3085', 'FJ3086'],
  'Left hepatic vein': ['FJ2415', 'FJ3097', 'FJ3098', 'FJ3099', 'FJ3100', 'FJ3101'],
  'Intrahepatic bile ducts': ['FJ1883', 'FJ3071', 'FJ3072', 'FJ3088', 'FJ3089', 'FJ3090', 'FJ3094', 'FJ3103', 'FJ3104', 'FJ3105', 'FJ3108', 'FJ3109', 'FJ3110'],
};
/** Single atlas parts: [key, id, keep y >= lo, keep y <= hi]. */
const COPIED = [
  ['Abdominal aorta', 'FJ1932', 1.12, 1.205], ['Celiac trunk', 'FJ3421'], ['Common hepatic artery', 'FJ3078'], ['Hepatic artery proper', 'FJ3081'], ['Gastroduodenal artery', 'FJ3432'],
  ['Hepatic portal vein', 'FJ3082'], ['Right hepatic duct', 'FJ3123'], ['Left hepatic duct', 'FJ3096'], ['Cystic duct', 'FJ3080'],
  ['Stomach', 'FJ2564'], ['Duodenum', 'FJ2573'], ['Right kidney', 'FJ3147'], ['Diaphragm', 'FJ3131', 1.12],
];
const CONTEXT = ['Stomach', 'Duodenum', 'Right kidney', 'Diaphragm', 'Cystic duct', 'Common hepatic duct', 'Bile duct', 'Right hepatic duct', 'Left hepatic duct', 'Intrahepatic bile ducts'];

export function build({atlasPart, paokaoPart, writer}) {
  const meshes = new Map(), W = (m) => weld(m.positions, m.indices, 1e-6);
  for (const [key, sid, lo, hi] of COPIED) {
    let m = atlasPart(sid);
    if (lo !== undefined) m = clipPlane(m.positions, m.indices, [0, -1, 0], -lo);
    if (hi !== undefined) m = clipPlane(m.positions, m.indices, [0, 1, 0], hi);
    meshes.set(key, W(m));
  }
  for (const [key, ids] of Object.entries(MERGED)) meshes.set(key, W(merge(ids.map(atlasPart))));
  // the inferior vena cava behind the liver: the atlas has it in two pieces
  { const a = atlasPart('FJ3441'), b = clipPlane(...Object.values(atlasPart('FJ3659')), [0, -1, 0], -1.12); meshes.set('Inferior vena cava', W(merge([a, b]))); }
  // the atlas "common hepatic duct" runs on down to the duodenum: below the junction of the cystic duct it is the bile duct
  { const chd = atlasPart('FJ3079'), cyst = verticesOf(meshes.get('Cystic duct')); let joinY = 0, bj = Infinity;
    for (const p of verticesOf(W(chd))) { const d = D(p, nearest(cyst, p)); if (d < bj) { bj = d; joinY = p[1]; } }
    meshes.set('Common hepatic duct', W(clipPlane(chd.positions, chd.indices, [0, -1, 0], -joinY))); meshes.set('Bile duct', W(clipPlane(chd.positions, chd.indices, [0, 1, 0], joinY))); }
  for (const [key, sid] of [['Right celiac ganglion', 'Right celiac ganglion'], ['Left celiac ganglion', 'Left celiac ganglion']]) meshes.set(key, W(paokaoPart(sid)));
  const V = key => verticesOf(meshes.get(key));
  // the celiac trunk: the atlas piece ends in a flat cut where the left gastric and splenic arteries leave it (those belong to the stomach and spleen modes). It is redrawn as a
  // tube along its centre line from inside the aorta to where the common hepatic artery leaves, and then tapers off towards the splenic artery instead of ending flat.
  { const ct = verticesOf(meshes.get('Celiac trunk')), cha = centreline(verticesOf(meshes.get('Common hepatic artery')), 8), ao = verticesOf(meshes.get('Abdominal aorta'));
    let cl = centreline(ct, 8); if (cl[0][2] > cl.at(-1)[2]) cl = cl.reverse();
    const chaStart = D(cha[0], cl.at(-1)) < D(cha.at(-1), cl.at(-1)) ? cha[0] : cha.at(-1), mid = cl.slice(2, 6), r = mid.reduce((s, c) => s + Math.min(...ct.map(p => D(p, c))), 0) / mid.length;
    const radius = Math.min(.0036, Math.max(.0025, ct.reduce((s, p) => s + D(p, nearest(cl, p)), 0) / ct.length)), aoC = centroid(ao.filter(p => Math.abs(p[1] - cl[0][1]) < .004));
    const start = lerp(aoC, cl[0], .5), end = add(chaStart, [0, 0, .001]), body = smoothPolyline([start, ...cl.slice(1, -1), end], 1, 2);
    // the end: the trunk divides here; the beginnings of the splenic artery (to the left, a little down) and of the left gastric artery (up and to the left) are drawn for
    // about a centimetre, narrowing to a third, so the trunk ends in its division and not in a cut
    const dir = unit(sub(end, body.at(-2))), pieces = [tubeThrough(body, radius, radius, 6, 14)], n = 5;
    const stub = (to, length, r0, r1) => { const pts = [end]; for (let k = 1; k <= n; k++) { const t = k / n; pts.push(add(end, add(mul(dir, .003 * Math.sin(t * Math.PI / 2)), mul(unit(to), length * t)))); }
      for (let k = 0; k < n; k++) pieces.push(tubeThrough([pts[k], pts[k + 1]], r0 + (r1 - r0) * (k / n) ** 1.2, r0 + (r1 - r0) * ((k + 1) / n) ** 1.2, 3, 14)); };
    stub([1, -.15, .1], .011, radius * .85, radius * .35);
    stub([.45, 1, -.05], .009, radius * .6, radius * .3);
    meshes.set('Celiac trunk', merge(pieces));
    if (process.env.LIVER_DEBUG) console.log('celiac', {radius, r, start, end}); }

  // ---- the liver: segments subdivided once and put together; each vertex keeps its segment
  const segMeshes = new Map(), pos = [], idx = [], seg = [], cou = [];
  for (const [sid, n] of SEGMENTS) {
    const s = loopSubdivide(...Object.values(W(atlasPart(sid))), 1), base = pos.length / 3; segMeshes.set(sid, s);
    pos.push(...s.positions); for (const i of s.indices) idx.push(i + base); for (let v = 0; v < s.positions.length / 3; v++) { seg.push(n); cou.push(COUINAUD[sid] ?? n); }
  }
  const liver = {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)}, nv = seg.length, adj = graphOf(liver.positions, liver.indices), LN = vertexNormals(liver.positions, liver.indices);
  const P = v => [liver.positions[v * 3], liver.positions[v * 3 + 1], liver.positions[v * 3 + 2]], N = v => [LN[v * 3], LN[v * 3 + 1], LN[v * 3 + 2]];
  const LV = Array.from({length: nv}, (_, v) => P(v)), LNs = Array.from({length: nv}, (_, v) => N(v));
  // porta hepatis: where the portal vein divides (the top of its trunk)
  const portal = V('Hepatic portal vein'), pTop = Math.max(...portal.map(p => p[1])), porta = centroid(portal.filter(p => p[1] > pTop - .004));
  const visceral = v => LNs[v][1] < -.25 || (LNs[v][2] < -.2 && LV[v][1] < porta[1] + .01);
  const zone = new Uint8Array(nv);
  for (let v = 0; v < nv; v++) {
    const s = seg[v];
    zone[v] = s === 2 || s === 3 ? 2 : s === 1 ? 4 : s === 4 && visceral(v) && LV[v][1] < porta[1] + .002 && LV[v][2] > porta[2] - .004 ? 3 : 1;
  }
  smoothLabels(adj, zone, 3);
  // near-boundary helper: vertices of segment set A that lie within r of a vertex of segment set B
  const segPts = set => LV.filter((_, v) => set.includes(seg[v]));
  const nearSet = (v, pts, r) => { const p = LV[v]; for (const q of pts) if (Math.abs(q[0] - p[0]) < r && Math.abs(q[1] - p[1]) < r && D(p, q) < r) return true; return false; };
  const line = new Uint8Array(nv);
  // bare area: the back of the right lobe around the inferior vena cava, between the upper and lower layers of the coronary ligament, with no peritoneum on it. It is one smooth
  // region drawn on the surface seen from behind and a little above (the liver segments are separate surfaces, so a label grown over the mesh would stop at their seams): its
  // broad end takes in the groove for the vena cava, it narrows to the right to the right triangular ligament. Only the outer surface is marked (a depth test from that view).
  const ivc = V('Inferior vena cava'), ivcAt = y => centroid(ivc.filter(p => Math.abs(p[1] - y) < .006).concat([nearest(ivc, [0, y, 0])]));
  const bare = new Uint8Array(nv), view = unit([0, .35, -.94]), vUp = unit(cross(view, [1, 0, 0])), PX = .0015;
  const uv = p => [p[0], p[0] * vUp[0] + p[1] * vUp[1] + p[2] * vUp[2], -(p[0] * view[0] + p[1] * view[1] + p[2] * view[2])];
  // depth buffer of the liver triangles seen from that direction (1 mm cells); a vertex is on the outer surface when it is within 2 mm of the nearest surface in its cell
  const Q = LV.map(uv), PXi = 1 / PX, depth = new Map(), I = liver.indices;
  for (let t = 0; t < I.length; t += 3) {
    const a = Q[I[t]], b = Q[I[t + 1]], c = Q[I[t + 2]], x0 = Math.floor(Math.min(a[0], b[0], c[0]) * PXi), x1 = Math.ceil(Math.max(a[0], b[0], c[0]) * PXi), y0 = Math.floor(Math.min(a[1], b[1], c[1]) * PXi), y1 = Math.ceil(Math.max(a[1], b[1], c[1]) * PXi);
    const den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-14) continue;
    for (let i = x0; i <= x1; i++) for (let j = y0; j <= y1; j++) { const x = i * PX, y = j * PX, l1 = ((b[1] - c[1]) * (x - c[0]) + (c[0] - b[0]) * (y - c[1])) / den, l2 = ((c[1] - a[1]) * (x - c[0]) + (a[0] - c[0]) * (y - c[1])) / den, l3 = 1 - l1 - l2;
      if (l1 < -.02 || l2 < -.02 || l3 < -.02) continue; const z = l1 * a[2] + l2 * b[2] + l3 * c[2], k = i * 100000 + j; if (!(depth.get(k) <= z)) depth.set(k, z); }
  }
  const seen = v => { const k = Math.round(Q[v][0] * PXi) * 100000 + Math.round(Q[v][1] * PXi), z = depth.get(k); return z === undefined || Q[v][2] < z + .002; };
  const ivcTop = Math.max(...LV.filter((_, v) => seg[v] !== 2 && seg[v] !== 3).map(p => p[1])), yLo = porta[1] + .012, yHi = ivcTop - .006;
  const cI = ivcAt((yLo + yHi) / 2), ivcR = .011, xL = cI[0] + ivcR * .6, xI = cI[0], xA = cI[0] - .085, yA = yLo + .45 * (yHi - yLo);
  // the outline in (x, y): from the right apex the two layers open out (rounded) to the vena cava, then close round it in a half-ellipse
  const shape = (x, y) => {
    if (x < xA || x > xL) return -1;
    const top = x <= xI ? yA + (yHi - yA) * Math.pow((x - xA) / (xI - xA), .55) : yA + (yHi - yA) * Math.sqrt(Math.max(0, 1 - ((x - xI) / (xL - xI)) ** 2)) * .35 + (yHi - yA) * .65 * Math.sqrt(Math.max(0, 1 - ((x - xI) / (xL - xI)) ** 2));
    const bot = x <= xI ? yA - (yA - yLo) * Math.pow((x - xA) / (xI - xA), .7) : yA - (yA - yLo) * Math.sqrt(Math.max(0, 1 - ((x - xI) / (xL - xI)) ** 2));
    return Math.min(top - y, y - bot);
  };
  const ivcC = new Map(), ivcK = p => { const k = Math.round(p[1] * 500); if (!ivcC.has(k)) ivcC.set(k, ivcAt(k / 500)); return ivcC.get(k); }, localX = p => p[0] - ivcK(p)[0] + cI[0];
  // only behind the front of the vena cava: the upper surface in front of it is covered by peritoneum (the falciform ligament and the upper layer of the coronary ligament)
  for (let v = 0; v < nv; v++) if (shape(localX(LV[v]), LV[v][1]) >= 0 && LV[v][2] < ivcK(LV[v])[2] + .008 && ((seen(v) && LNs[v][2] < .3) || D(LV[v], nearest(ivc, LV[v])) < .01)) bare[v] = 1;
  // the groove for the vena cava: its walls hide part of it from the view, but all of it is in the bare area
  // close small holes (grow 4 rings over the outer surface, shrink back, keep what was marked): the result is one region without gaps
  { const ok = v => (seen(v) && LNs[v][2] < .3) || D(LV[v], nearest(ivc, LV[v])) < .016, grown = bare.slice();
    for (let k = 0; k < 4; k++) { const nx = grown.slice(); for (let v = 0; v < nv; v++) if (!grown[v] && ok(v)) for (const [u] of adj[v]) if (grown[u]) { nx[v] = 1; break; } grown.set(nx); }
    const shr = grown.slice(); for (let k = 0; k < 4; k++) { const nx = shr.slice(); for (let v = 0; v < nv; v++) if (shr[v]) for (const [u] of adj[v]) if (!shr[u]) { nx[v] = 0; break; } shr.set(nx); }
    for (let v = 0; v < nv; v++) if (shr[v]) bare[v] = 1; }
  // the coronary ligament runs along the border of the bare area (2.5 mm band, measured across the outline); its right end is the right triangular ligament
  const inset = (x, y) => { let d = Infinity; for (let a = 0; a < 16; a++) { const t = a * Math.PI / 8; for (const r of [.001, .0018, .0025]) if (shape(x + r * Math.cos(t), y + r * Math.sin(t)) < 0) d = Math.min(d, r); } return d; };
  for (let v = 0; v < nv; v++) if (bare[v]) { const x = localX(LV[v]); line[v] = inset(x, LV[v][1]) <= .0025 ? (x < xA + .012 ? 4 : 3) : 2; }
  if (process.env.LIVER_DEBUG) console.log('bare', {yLo, yHi, xA, xI, xL, n: bare.reduce((a, b) => a + b, 0)});
  // left triangular ligament: the back of the tip of the left lobe
  const leftTip = LV.filter((_, v) => seg[v] === 2).reduce((b, p) => p[0] > b[0] ? p : b);
  for (let v = 0; v < nv; v++) if (seg[v] === 2 && D(LV[v], leftTip) < .016 && LNs[v][2] < .1 && LNs[v][1] > -.2) line[v] = 5;
  // falciform ligament attachment: the border between segment IV and segments II/III on the diaphragmatic (front and upper) surface
  const s23 = segPts([2, 3]);
  for (let v = 0; v < nv; v++) if (seg[v] === 4 && !line[v] && (LNs[v][2] > .25 || LNs[v][1] > .35) && nearSet(v, s23, .0022)) line[v] = 6;
  // porta hepatis
  for (let v = 0; v < nv; v++) if (D(LV[v], porta) < .014 && visceral(v) && !line[v]) line[v] = 1;
  // surfaces: each zone value carries the lobe and the surface (lobe × 10 + 1 diaphragmatic, + 2 visceral), so the lobes and the two surfaces are both markings of the same triangles
  for (let v = 0; v < nv; v++) zone[v] = zone[v] * 10 + (zone[v] === 3 || visceral(v) ? 2 : 1);
  // the Couinaud segments share the same triangles: the label is the lobe-and-surface code (index 0..7 in LOBE_SURFACE) times 9 plus the atlas segment (1..9), plus 1 (see app/organ/organs/liver-gallbladder.ts)
  { const LOBE_SURFACE = [11, 12, 21, 22, 31, 32, 41, 42]; for (let v = 0; v < nv; v++) zone[v] = 1 + LOBE_SURFACE.indexOf(zone[v]) * 9 + (cou[v] - 1); }
  const {tz, tl} = triangleLabels(liver.indices, zone, line, 6), lp = writer.addMesh('Liver', liver.positions, liver.indices, {});
  lp.triZone = writer.addBytes(tz); lp.triLine = writer.addBytes(tl);
  const count = (a, k) => a.reduce((n, x) => n + (x === k), 0);

  // ---- cords in the fissures of the visceral surface: round ligament (between III and IV, from the inferior border to the left portal vein) and ligamentum venosum (between I and II)
  const fissure = (a, b, r = .0025, face = visceral) => { const pb = segPts(b), out = []; for (let v = 0; v < nv; v++) if (a.includes(seg[v]) && face(v) && nearSet(v, pb, r)) out.push(v); return out; };
  const cord = (vs, radius, lift) => {
    const pts = vs.map(v => LV[v]), c = centroid(pts), dir = unit(sub(pts.reduce((b, p) => D(p, c) > D(b, c) ? p : b), c)), proj = p => (p[0] - c[0]) * dir[0] + (p[1] - c[1]) * dir[1] + (p[2] - c[2]) * dir[2];
    const lo = Math.min(...pts.map(proj)), hi = Math.max(...pts.map(proj)), bins = 10, line = [];
    for (let k = 0; k < bins; k++) { const sel = vs.filter(v => { const t = (proj(LV[v]) - lo) / (hi - lo); return t >= k / bins && t <= (k + 1) / bins; }); if (sel.length) line.push(add(centroid(sel.map(v => LV[v])), mul(unit(centroid(sel.map(v => LNs[v]))), lift))); }
    return band(smoothPolyline(line, 2, 3), radius * 2, radius * 2, {sides: 12, taper: .7});
  };
  const roundV = fissure([3], [4]), venosumV = fissure([1], [2, 3], .003, v => LNs[v][2] < 0 || LNs[v][1] < 0);  // the fissure for the ligamentum venosum is on the back of the liver, between the caudate lobe and the left lobe
  if (process.env.LIVER_DEBUG) { const all = (a, b, r) => { const pb = segPts(b); return LV.filter((p, v) => a.includes(seg[v]) && nearSet(v, pb, r)); }; for (const [a, b] of [[[3], [4]], [[1], [2, 3]], [[1], [2]], [[1], [4]]]) { const pts = all(a, b, .003); console.log(a, b, pts.length, pts.length && centroid(pts).map(x => (x * 1e3).toFixed(0)).join(','), 'visceral', a.length && LV.filter((p, v) => a.includes(seg[v]) && nearSet(v, segPts(b), .003) && visceral(v)).length); } console.log('porta', porta.map(x => (x * 1e3).toFixed(0)).join(',')); }
  meshes.set('Round ligament of liver', cord(roundV, .0016, .0018));
  meshes.set('Ligamentum venosum', cord(venosumV, .0011, .0012));

  // ---- gallbladder: fundus, body and neck along its axis from the cystic duct
  const gb = loopSubdivide(...Object.values(W(atlasPart('FJ2817'))), 1), gbn = gb.positions.length / 3, GV = verticesOf(gb), GN0 = vertexNormals(gb.positions, gb.indices), GN = GV.map((_, i) => [GN0[i * 3], GN0[i * 3 + 1], GN0[i * 3 + 2]]);
  const cyst = V('Cystic duct'), neckPt = GV.reduce((b, p) => D(p, nearest(cyst, p)) < D(b, nearest(cyst, b)) ? p : b), fundusPt = GV.reduce((b, p) => D(p, neckPt) > D(b, neckPt) ? p : b);
  const axis = unit(sub(fundusPt, neckPt)), L = D(fundusPt, neckPt), gz = new Uint8Array(gbn);
  for (let v = 0; v < gbn; v++) { const t = ((GV[v][0] - neckPt[0]) * axis[0] + (GV[v][1] - neckPt[1]) * axis[1] + (GV[v][2] - neckPt[2]) * axis[2]) / L; gz[v] = t < .3 ? 3 : t > .72 ? 1 : 2; }
  smoothLabels(graphOf(gb.positions, gb.indices), gz, 3);
  { const {tz: gtz} = triangleLabels(gb.indices, gz, null), gp = writer.addMesh('Gallbladder', gb.positions, gb.indices, {}); gp.triZone = writer.addBytes(gtz); }

  // ---- cystic artery: from the right hepatic artery in the cystohepatic triangle to the neck, where it divides into a superficial branch (free, peritoneal surface) and a
  // deep branch (the surface against the liver); both run on the wall towards the fundus. Cystic vein: from the neck to the right branch of the portal vein.
  const rha = V('Right hepatic artery'), neckOut = onSurface(GV, GN, neckPt, .0008), a0 = nearest(rha, neckPt);
  const toFundus = axis, liverSide = n => { const q = nearest(LV, add(neckPt, mul(n, .01))); return D(q, neckPt) < .02; };
  const sup = marchOnSurface(GV, GN, neckOut, toFundus, 5, .005, .0007, n => n[1] < 0), deep = marchOnSurface(GV, GN, neckOut, toFundus, 5, .005, .0007, n => n[1] >= 0);
  meshes.set('Cystic artery', merge([tubeThrough([a0, add(lerp(a0, neckOut, .5), [0, -.002, .002]), neckOut], .0007, .0006, 8, 8), tubeThrough([neckOut, ...sup], .0006, .0003, 6, 8), tubeThrough([neckOut, ...deep], .0006, .0003, 6, 8)]));
  const rpv = V('Right branch of portal vein'), v0 = onSurface(GV, GN, lerp(neckPt, fundusPt, .15), .0008, n => n[1] >= 0), v1 = nearest(rpv, v0);
  meshes.set('Cystic vein', tubeThrough([v0, add(lerp(v0, v1, .5), [0, .002, -.001]), v1], .0006, .0007, 8, 8));

  // ---- hepatic plexus: strands along the common hepatic artery and the hepatic artery proper, from the right celiac ganglion
  const gR = centroid(V('Right celiac ganglion')), along = key => { const cl = centreline(V(key), 10); return D(cl[0], gR) < D(cl.at(-1), gR) ? cl : cl.reverse(); };
  const path = [...along('Common hepatic artery'), ...along('Hepatic artery proper')].map(p => add(p, [0, .0016, .0008]));
  meshes.set('Hepatic plexus', merge([tubeThrough([gR, ...path], .0006, .0005, 5, 8), tubeThrough([gR, ...path.map(p => add(p, [0, -.0032, 0]))], .0005, .0004, 5, 8)]));

  // ---- every vessel and nerve piece must end on something: the liver segments (closed surfaces) and the gallbladder are the walls
  const walls = new Map([...[...segMeshes].map(([sid, s]) => [sid, s]), ['Gallbladder', gb]]);
  const report = tidy(meshes, {walls, organs: CONTEXT, drain: {'Celiac trunk': 'Abdominal aorta'}, origin: {'Cystic artery': 'Right hepatic artery', 'Cystic vein': 'Right branch of portal vein'}, keepInside: true,
    cutEnd: p => p[1] < 1.145 || p[1] > 1.262, skip: k => /ganglion|aorta|vena cava|celiac trunk/i.test(k)});  // the celiac trunk is redrawn above, from inside the aorta
  // the hepatic veins open into the vena cava: the parts of them inside it (seen through its wall as round blobs) are removed, so each vein ends on the wall
  { const cava = meshes.get('Inferior vena cava');
    for (const key of ['Right hepatic vein', 'Middle hepatic vein', 'Left hepatic vein']) {
      const m = meshes.get(key), P = m.positions, keepIdx = [];
      for (let t = 0; t < m.indices.length; t += 3) { const c = [0, 1, 2].map(a => (P[m.indices[t] * 3 + a] + P[m.indices[t + 1] * 3 + a] + P[m.indices[t + 2] * 3 + a]) / 3); if (!insideMesh(cava, c)) keepIdx.push(m.indices[t], m.indices[t + 1], m.indices[t + 2]); }
      meshes.set(key, {positions: P, indices: Uint32Array.from(keepIdx)});
    } }
  // ---- cystohepatic (Calot's) triangle: a rounded flat body in the plane of the three corners, J = where the cystic duct meets the common hepatic duct, N = the end of the cystic duct at
  // the neck of the gallbladder, H = the upper end of the common hepatic duct at the porta hepatis; its third side (N to H) runs along the visceral surface of the liver. The cystic
  // artery runs through it. Drawn translucent; the cystic duct, common hepatic duct and cystic artery are highlighted with it.
  { const cyst2 = centreline(V('Cystic duct'), 10), chd2 = centreline(V('Common hepatic duct'), 10);
    const ends = a => [a[0], a.at(-1)], pairs = [];
    for (const c of ends(cyst2)) for (const h of ends(chd2)) pairs.push([D(c, h), c, h]);
    pairs.sort((a, b) => a[0] - b[0]);
    const J = lerp(pairs[0][1], pairs[0][2], .5), N = ends(cyst2).find(p => p !== pairs[0][1]), H = ends(chd2).find(p => p !== pairs[0][2]);
    const n = unit(cross(sub(N, J), sub(H, J))), T = .008, R = 14, pos = [], idx = [], id = new Map();
    const at = (i, j, sgn) => { const k = `${i},${j},${sgn}`; if (id.has(k)) return id.get(k); const a = i / R, b = j / R, c = 1 - a - b, m = Math.max(0, Math.min(a, b, c)), w = Math.min(1, m / .14), h = sgn * T / 2 * Math.sqrt(1 - (1 - w) ** 2);
      const p = add(add(add(mul(J, c), mul(N, a)), mul(H, b)), mul(n, h)); pos.push(...p); id.set(k, pos.length / 3 - 1); return id.get(k); };
    for (const sgn of [1, -1]) for (let i = 0; i < R; i++) for (let j = 0; j < R - i; j++) {
      const tri = (A, B, C) => sgn > 0 ? idx.push(A, B, C) : idx.push(A, C, B);
      tri(at(i, j, sgn), at(i + 1, j, sgn), at(i, j + 1, sgn));
      if (i + j < R - 1) tri(at(i + 1, j, sgn), at(i + 1, j + 1, sgn), at(i, j + 1, sgn));
    }
    meshes.set('Calot triangle', {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)});
    if (process.env.LIVER_DEBUG) console.log('calot', {J, N, H, sizeMm: [D(J, N), D(J, H), D(N, H)].map(d => +(d * 1000).toFixed(1))}); }

  // ---- hepatorenal recess (Morison's pouch): the lowest part of the peritoneal cavity when lying on the back, between the visceral surface of the right lobe (segments V and VI) and the
  // front of the right kidney. Drawn as a translucent body that fills the gap between the two (a thin film in life, widened to a few millimetres so it can be seen): the part of the liver
  // surface that faces the kidney, thickened towards the kidney by about 85 % of the gap.
  { const kid = V('Right kidney'), parts = [];
    for (const sid of ['FJ2821', 'FJ2822']) { const m0 = segMeshes.get(sid), m = simplify(m0.positions, m0.indices, .3, .01), adj = graphOf(m.positions, m.indices), N0 = vertexNormals(m.positions, m.indices), n2 = m.positions.length / 3;
      const keep = new Uint8Array(n2), thick = new Float32Array(n2), dirs = [];
      for (let v = 0; v < n2; v++) { const p = [m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]], q = nearest(kid, p), g = D(p, q), d = g > 1e-6 ? unit(sub(q, p)) : [0, -1, 0]; dirs.push(d);
        if (g < .02 && d[0] * N0[v * 3] + d[1] * N0[v * 3 + 1] + d[2] * N0[v * 3 + 2] > .5) { keep[v] = 1; thick[v] = Math.min(.007, Math.max(.0025, g * .7)); } }
      smoothLabels(adj, keep, 10);
      if (keep.some(Boolean)) parts.push(patchBody(m, adj, keep, thick, dirs, dijkstra, {round: .007})); }
    meshes.set('Hepatorenal recess', taubin(merge(parts), 12));
    if (process.env.LIVER_DEBUG) console.log('recess', parts.map(p => p.indices.length / 3)); }

  // ---- subphrenic recess: the part of the peritoneal cavity between the diaphragm and the diaphragmatic surface of the liver (divided into a right and a left part by the falciform
  // ligament). The upper and front surface of the liver, on the outside of the organ only, thickened outwards by 5 mm (the diaphragm lies directly on it).
  { const parts = [], LVs = LV;
    for (const sid of ['FJ2818', 'FJ2819', 'FJ2820', 'FJ2821', 'FJ2822', 'FJ2823', 'FJ2824']) { const m0 = segMeshes.get(sid), m = simplify(m0.positions, m0.indices, .3, .01), adj = graphOf(m.positions, m.indices), N0 = vertexNormals(m.positions, m.indices), n2 = m.positions.length / 3;
      const keep = new Uint8Array(n2), thick = new Float32Array(n2), dirs = [];
      for (let v = 0; v < n2; v++) { const p = [m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]], d = [N0[v * 3], N0[v * 3 + 1], N0[v * 3 + 2]]; dirs.push(d);
        if (!(d[1] > .25 || d[2] > .5)) continue; const q = add(p, mul(d, .004)); if (D(nearest(LVs, q), q) < .0028) continue; keep[v] = 1; thick[v] = .005; }
      smoothLabels(adj, keep, 3);
      if (keep.some(Boolean)) parts.push(patchBody(m, adj, keep, thick, dirs, dijkstra, {round: .006, lift: -.0004})); }
    meshes.set('Subphrenic recess', merge(parts));
    if (process.env.LIVER_DEBUG) console.log('subphrenic', parts.map(p => p.indices.length / 3)); }

  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  return {stats: {liverVertices: nv, segments: [1, 2, 3, 4, 5, 6, 7, 8, 9].map(sg => [...tz].filter(z => z > 0 && (z - 1) % 9 === sg - 1).length), lines: [1, 2, 3, 4, 5, 6].map(l => count([...tl], l)), gallbladder: [1, 2, 3].map(z => count([...gz], z)),
    round: roundV.length, venosum: venosumV.length, meshes: meshes.size + 2, tidy: report.length}, landmarks: {porta, neckPt, fundusPt, leftTip}};
}
