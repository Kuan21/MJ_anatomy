// Small and large intestine detail package. No external model: the BodyParts3D jejunum and ileum pieces, colon, rectum, appendix, taeniae coli, mesenteries and intestinal vessels
// (public/models/atlas.json, CC BY 4.0, already in the repository). The three colon pieces are put together into one surface so their parts can be marked on it:
//   Colon   zone 1 caecum (below the ileocaecal junction), 2 ascending colon, 3 transverse colon, 4 descending colon, 5 sigmoid colon (the descending piece of the atlas runs on
//           into the pelvis: the sigmoid colon starts where it turns medially);
//           line 1 haustra (the sacculations of the model, where the wall bulges out from the centre line), 2 right colic flexure, 3 left colic flexure (the stretch of gut at each bend;
//           6 and 7 where a haustrum lies in it), 4 ileocaecal valve (marked on the outer wall where the ileum enters). Haustra and the root of the mesentery show only when chosen.
//   Rectum  zone 1 rectum, 2 anal canal (the lowest 35 mm, within the anal sphincters); line 1 anus (the lower opening).
//   Mesentery line 1 root of the mesentery (the border along the back wall of the abdomen).
// Built by us (schematic): omental (epiploic) appendices along the taeniae, jejunal and ileal arteries with their arcades and vasa recta from the superior mesenteric artery, the inferior mesenteric ganglion and the
// intermesenteric and inferior mesenteric plexuses.
import {weld, loopSubdivide, graphOf, dijkstra, clipPlane, vertexNormals, smoothPolyline} from '../lib/organ-mesh.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, nearest, merge, tubeThrough} from '../lib/organ-supply.mjs';
import {tidy} from '../lib/organ-tidy.mjs';
import {clearPath} from '../lib/vessel-clear.mjs';
import {smoothLabels, triangleLabels, band, splitByField, triCentre} from '../lib/organ-parts.mjs';

export const id = 'intestines';
const D = (a, b) => len(sub(a, b));
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);
const JEJUNUM = ['FJ2606', 'FJ2607', 'FJ2608', 'FJ2609', 'FJ2610', 'FJ2611', 'FJ2612', 'FJ2613', 'FJ2614', 'FJ2615', 'FJ2616', 'FJ2617', 'FJ2618', 'FJ2619', 'FJ2620', 'FJ2621', 'FJ2622', 'FJ2623', 'FJ2624', 'FJ2625', 'FJ2626', 'FJ2627', 'FJ2628'];
const ILEUM = ['FJ2574', 'FJ2575', 'FJ2576', 'FJ2577', 'FJ2578', 'FJ2579', 'FJ2580', 'FJ2581', 'FJ2582', 'FJ2583', 'FJ2584', 'FJ2585', 'FJ2586', 'FJ2587', 'FJ2588', 'FJ2589', 'FJ2590', 'FJ2591', 'FJ2592', 'FJ2593', 'FJ2594', 'FJ2595', 'FJ2596', 'FJ2597', 'FJ2598', 'FJ2600', 'FJ2601', 'FJ2602', 'FJ2603', 'FJ2604', 'FJ2605'];
const MERGED = {
  'Jejunum': JEJUNUM, 'Ileum': ILEUM, 'Taeniae coli': ['FJ2568', 'FJ2569', 'FJ2570'],
  'Left colic artery': ['FJ3494', 'FJ3399', 'FJ3428'], 'Left colic vein': ['FJ3400', 'FJ3429', 'FJ3495'],
  'External anal sphincter': ['FJ2543', 'FJ2548'], 'Puborectalis': ['FJ2546', 'FJ2551'],
};
/** [key, id, keep y >= lo, keep y <= hi] */
const COPIED = [
  ['Ileocecal junction', 'FJ2599'], ['Appendix', 'FJ2565'], ['Mesoappendix', 'FJ3397'], ['Transverse mesocolon', 'FJ3398'],
  ['Abdominal aorta', 'FJ1932', .95, 1.15], ['Superior mesenteric artery', 'FJ3644'], ['Middle colic artery', 'FJ3542'], ['Right colic artery', 'FJ3590'], ['Appendicular artery', 'FJ3410'],
  ['Anterior cecal artery', 'FJ3406'], ['Posterior cecal artery', 'FJ3553'], ['Marginal artery of colon', 'FJ3534'], ['Inferior mesenteric artery', 'FJ3442'], ['Sigmoid arteries', 'FJ3638'],
  ['Superior rectal artery', 'FJ3656'], ['Superior mesenteric vein', 'FJ3647', .95], ['Inferior mesenteric vein', 'FJ3443', .9], ['Splenic vein', 'FJ3641'], ['Hepatic portal vein', 'FJ3082', 1.1, 1.17], ['Middle colic vein', 'FJ3543'], ['Right colic vein', 'FJ3591'],
  ['Sigmoid veins', 'FJ3639'], ['Superior rectal vein', 'FJ3657'],
];

export function build({atlasPart, paokaoPart, writer}) {
  const meshes = new Map(), W = m => weld(m.positions, m.indices, 1e-6);
  for (const [key, sid, lo, hi] of COPIED) { let m = atlasPart(sid); if (lo !== undefined) m = clipPlane(m.positions, m.indices, [0, -1, 0], -lo); if (hi !== undefined) m = clipPlane(m.positions, m.indices, [0, 1, 0], hi); meshes.set(key, W(m)); }
  for (const [key, ids] of Object.entries(MERGED)) meshes.set(key, W(merge(ids.map(atlasPart))));
  // the inferior mesenteric vein (user 2026-12-09: a knot-like bump): the atlas tube bends back sharply at about 1072 mm, where its coarse triangles fold into a corner.
  // It is redrawn as a round tube along its centre line: the centre of its vertices in 2 mm slices of height, averaged over the neighbouring slices, with the radius of
  // the atlas tube at each end; its two ends stay where they were
  { const imv = verticesOf(meshes.get('Inferior mesenteric vein')), bins = new Map(); for (const p of imv) { const k = Math.round(p[1] * 500); (bins.get(k) ?? bins.set(k, []).get(k)).push(p); }
    const keys = [...bins.keys()].sort((a, b) => b - a), raw = keys.map(k => centroid(bins.get(k))), line = raw.map((p, i) => i === 0 || i === raw.length - 1 ? p : centroid(raw.slice(Math.max(0, i - 2), i + 3)));
    // radius: the median distance of the atlas vertices near each end from the centre line (its segments, not its sample points, which would overstate it)
    const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const toLine = p => Math.min(...line.slice(1).map((b, i) => { const a = line[i], ab = sub(b, a), t = Math.max(0, Math.min(1, dot3(sub(p, a), ab) / (dot3(ab, ab) || 1e-12))); return len(sub(p, add(a, mul(ab, t)))); }));
    const radiusNear = y => { const d = imv.filter(p => Math.abs(p[1] - y) < .01).map(toLine).sort((a, b) => a - b); return d[d.length >> 1]; };
    // the upper end sits on the top edge of the splenic vein, where a round end would show above it: it is pulled down 2.5 mm into the splenic vein
    const top = line[0][1] - .0025, body = line.filter(p => p[1] < top), j = line.indexOf(body[0]), a = line[j - 1], b = line[j], end = lerp(a, b, (a[1] - top) / (a[1] - b[1]));
    meshes.set('Inferior mesenteric vein', tubeThrough([end, ...body], radiusNear(line[0][1] - .01), radiusNear(line.at(-1)[1] + .01), 2, 12)); }
  for (const n of ['Right superior mesenteric ganglion', 'Left superior mesenteric ganglion']) meshes.set(n, W(paokaoPart(n)));
  // ileocolic artery and vein (schematic course, user 2026-12-09). In the atlas the artery runs as one straight rod and sends its ascending branch off half way, as a
  // 4 cm rod across to the colon; its veins lie against it. Here the artery leaves the right side of the superior mesenteric artery (the atlas origin), runs down beside
  // it and then curves to the right to the ileocaecal angle, where it divides: the ascending (colic) branch runs up along the inner side of the ascending colon to the
  // upper part of the atlas branch (kept above 1050 mm, where it joins the marginal and right colic arteries), the ileal branch runs to the end of the ileum, and the
  // appendicular artery (atlas, its top is the point of division) goes on down. The veins follow the arteries behind and to the right of them (5.5 mm, across the artery), so the
  // walls stay apart; their trunk starts on the superior mesenteric vein at the atlas junction. Points in metres.
  { const m = v => v.map(x => x / 1000), split = m([-50.9, 1017.1, 23.4]);
    const trunk = [m([-7.2, 1059.5, 40.5]), m([-14, 1047, 38]), m([-20, 1033, 34]), m([-33, 1024, 28.5]), m([-44, 1019.5, 25]), split];
    // the cut ends of the kept upper parts: the centre of each atlas branch 2 mm above the cut, where the schematic branch ends inside it
    const cutAt = id => centroid(verticesOf(W(atlasPart(id))).filter(p => Math.abs(p[1] - 1.052) < .0015 && p[0] < -.06)), aTop = cutAt('FJ3414'), vTop = cutAt('FJ3415');
    const asc = [split, m([-58.5, 1023.5, 20.5]), m([-64.5, 1035, 18.3]), lerp(m([-64.5, 1035, 18.3]), aTop, .7), aTop];
    const ileumEnd = nearest(verticesOf(W(atlasPart('FJ2574'))), m([-54, 1010, 36])), ilealA = [split, m([-53.5, 1013.5, 28]), lerp(m([-53.5, 1013.5, 28]), ileumEnd, .6), ileumEnd];
    const ascTop = W(clipPlane(atlasPart('FJ3414').positions, atlasPart('FJ3414').indices, [0, -1, 0], -1.050));
    meshes.set('Ileocolic artery', merge([tubeThrough(trunk, .0019, .0015, 10, 12), tubeThrough(asc, .0013, .0011, 10, 10), tubeThrough(ilealA, .001, .0008, 8, 10), ascTop]));
    // the anterior and posterior caecal arteries (atlas) began on the old straight course, 9 and 17 mm from the new point of division (user 2026-12-09: the five
    // branches of the ileocolic artery). Each is joined to the point of division by a short branch (schematic) of its own width, which first carries on along the
    // trunk for 3 mm and then runs to the upper end of the atlas artery, kept 1 mm clear of the ascending and ileal branches and the appendicular artery
    const lead = add(split, mul(unit(sub(split, trunk.at(-2))), .003)), caecalLines = [];
    for (const [key, r] of [['Anterior cecal artery', .00065], ['Posterior cecal artery', .0005]]) {
      const v = verticesOf(meshes.get(key)), top = v.reduce((b, p) => p[1] > b[1] ? p : b), end = centroid(v.filter(p => D(p, top) < .004));
      const line = clearPath([split, lead, lerp(lead, end, .5), end], () => r, [{line: asc, r: .0013}, {line: ilealA, r: .001}, {mesh: meshes.get('Appendicular artery')}], {hold: .003}).points;
      caecalLines.push({line, r}); meshes.set(key, merge([meshes.get(key), tubeThrough(line, r, r, 1, 8)])); }
    const shift = (pts, back = m([-2.5, -1, -4.5])) => pts.map((p, i) => { const t = unit(sub(pts[Math.min(pts.length - 1, i + 1)], pts[Math.max(0, i - 1)])), o = sub(back, mul(t, back[0] * t[0] + back[1] * t[1] + back[2] * t[2]));
      return add(p, mul(unit(o), .0055)); });   // across the artery, 5.5 mm (its radius, the vein's and 1.5 mm between)
    const vTrunk = [m([-13, 1056, 35]), ...shift(trunk.slice(1))], vSplit = vTrunk.at(-1), vAsc = [vSplit, ...shift(asc).slice(1, 3), lerp(shift(asc)[2], vTop, .7), vTop], ileumEndV = nearest(verticesOf(W(atlasPart('FJ2574'))), shift(ilealA).at(-1));   // (on the ileum, next to where the artery ends)
    const vIleal = [vSplit, ...shift(ilealA).slice(1, 3), ileumEndV], vAscTop = W(clipPlane(atlasPart('FJ3415').positions, atlasPart('FJ3415').indices, [0, -1, 0], -1.050));
    // (the three veins start from the same point, the end of the vein trunk; each centre line is then kept 1 mm clear of the arteries before its tube is made)
    const arteries = [{line: trunk, r: .0019}, {line: asc, r: .0013}, {line: ilealA, r: .001}, ...caecalLines, {mesh: meshes.get('Superior mesenteric artery')}];
    const path = (pts, r0, r1, freeEnd = false, hold = .003) => { const c = clearPath(pts, t => r0 + (r1 - r0) * t, arteries, {freeEnd, hold}); if (process.env.CLEAR_DEBUG) console.error('ileocolic clearance mm', (c.clearance * 1e3).toFixed(2)); return c.points; };
    // (the trunk first, its end free too; the two branches then start from where its end came to rest)
    const cTrunk = path(vTrunk, .0021, .0017, true); vAsc[0] = vIleal[0] = cTrunk.at(-1);
    meshes.set('Ileocolic vein', merge([tubeThrough(cTrunk, .0021, .0017, 1, 12), tubeThrough(path(vAsc, .0015, .0012), .0015, .0012, 1, 10), vAscTop]));
    meshes.set('Ileal veins', tubeThrough(path(vIleal, .0011, .0009, false, .001), .0011, .0009, 1, 10)); }
  const V = key => verticesOf(meshes.get(key));

  // ---- colon: ascending, transverse and descending pieces, each subdivided once, put together; each vertex keeps its piece
  const pieces = [['FJ2566', 'asc'], ['FJ2572', 'tra'], ['FJ2567', 'des']], pos = [], idx = [], piece = [], ranges = {};
  for (const [sid, name] of pieces) { const s = loopSubdivide(...Object.values(W(atlasPart(sid))), 1), base = pos.length / 3; pos.push(...s.positions); for (const i of s.indices) idx.push(i + base); ranges[name] = [base, base + s.positions.length / 3]; for (let v = 0; v < s.positions.length / 3; v++) piece.push(name); }
  const colon = {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)}, cn = piece.length, adj = graphOf(colon.positions, colon.indices), CV = verticesOf(colon);
  // centre line of each piece: rings of equal distance over the surface from one end, averaged
  const lineOf = (name, start) => {
    const [a, b] = ranges[name], s0 = Array.from({length: b - a}, (_, k) => a + k).reduce((best, v) => start(CV[v]) > start(CV[best]) ? v : best, a), dist = dijkstra(adj, [s0]).dist, bins = new Map();
    for (let v = a; v < b; v++) { const k = Math.floor(dist[v] / .005); if (!bins.has(k)) bins.set(k, []); bins.get(k).push(CV[v]); }
    return smoothPolyline([...bins.keys()].sort((x, y) => x - y).map(k => centroid(bins.get(k))), 2, 3);
  };
  const lines = {asc: lineOf('asc', p => -p[1]), tra: lineOf('tra', p => -p[0]), des: lineOf('des', p => p[1])};
  const nearestOnLine = (line, p) => { let best = [Infinity, 0, null]; let acc = 0; for (let i = 0; i + 1 < line.length; i++) { const a = line[i], ab = sub(line[i + 1], a), l2 = ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2, t = l2 ? Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / l2)) : 0, q = add(a, mul(ab, t)), d = D(p, q); if (d < best[0]) best = [d, acc + t * Math.sqrt(l2), q]; acc += Math.sqrt(l2); } return best; };
  // sigmoid colon: where the descending piece turns towards the midline in the pelvis
  const des = lines.des, desArc = [0]; for (let i = 1; i < des.length; i++) desArc.push(desArc[i - 1] + D(des[i], des[i - 1]));
  const tan = i => unit(sub(des[Math.min(des.length - 1, i + 2)], des[Math.max(0, i - 2)]));
  let sig = des.findIndex((p, i) => p[1] < 1.0 && tan(i)[0] < -.45); if (sig < 0) sig = des.length - 1;
  const ileoc = centroid(V('Ileocecal junction')), icOnColon = CV.reduce((b, p) => D(p, ileoc) < D(b, ileoc) ? p : b);
  const zone = new Uint8Array(cn), line = new Uint8Array(cn), radial = new Float64Array(cn), arcAt = new Float64Array(cn);
  for (let v = 0; v < cn; v++) {
    const name = piece[v], [r, arc] = nearestOnLine(lines[name], CV[v]); radial[v] = r; arcAt[v] = arc;
    zone[v] = name === 'tra' ? 3 : name === 'asc' ? (CV[v][1] < icOnColon[1] - .002 ? 1 : 2) : (arc >= desArc[sig] ? 5 : 4);
  }
  smoothLabels(adj, zone, 3);
  // haustra: the sacculations bulge out between the folds, so the wall at a haustrum lies further from the centre line than the wall at the same angle 12 mm before and
  // after it (comparing along the length only; the colon is not round in section, so comparing round the ring would mark its flatter sides instead)
  const angleAt = new Float64Array(cn);
  for (let v = 0; v < cn; v++) { const name = piece[v], L = lines[name], [, arc, q] = nearestOnLine(L, CV[v]); let i0 = 0, acc = 0; for (let i = 0; i + 1 < L.length; i++) { const l = D(L[i], L[i + 1]); if (acc + l >= arc) { i0 = i; break; } acc += l; i0 = i; }
    const t = unit(sub(L[Math.min(L.length - 1, i0 + 1)], L[i0])), u = unit(cross(t, Math.abs(t[2]) < .9 ? [0, 0, 1] : [1, 0, 0])), w = cross(t, u), d = sub(CV[v], q); angleAt[v] = Math.atan2(d[0] * w[0] + d[1] * w[1] + d[2] * w[2], d[0] * u[0] + d[1] * u[1] + d[2] * u[2]); }
  const SECT = 12, STEP = .003;
  for (const name of ['asc', 'tra', 'des']) {
    const [a, b] = ranges[name], cell = new Map(), key = (k, s) => k * 100 + s;
    for (let v = a; v < b; v++) { const k = Math.floor(arcAt[v] / STEP), sct = Math.floor((angleAt[v] + Math.PI) / (2 * Math.PI) * SECT) % SECT, c = cell.get(key(k, sct)) ?? [0, 0]; c[0] += radial[v]; c[1]++; cell.set(key(k, sct), c); }
    for (let v = a; v < b; v++) {
      if (zone[v] === 1) continue;
      const k = Math.floor(arcAt[v] / STEP), sct = Math.floor((angleAt[v] + Math.PI) / (2 * Math.PI) * SECT) % SECT; let sum = 0, n = 0;
      for (let dk = -4; dk <= 4; dk++) { const c = cell.get(key(k + dk, sct)); if (c) { sum += c[0]; n += c[1]; } }
      if (n && radial[v] > sum / n + .0005) line[v] = 1;
    }
  }
  smoothLabels(adj, line, 3);
  // flexures: where the pieces meet; ileocaecal valve: where the ileum enters
  const contact = (a, b) => { let best = [Infinity]; for (let v = ranges[a][0]; v < ranges[a][1]; v += 3) for (let u = ranges[b][0]; u < ranges[b][1]; u += 3) { const d = D(CV[v], CV[u]); if (d < best[0]) best = [d, lerp(CV[v], CV[u], .5)]; } return best[1]; };
  const rightFlex = contact('asc', 'tra'), leftFlex = contact('des', 'tra');
  for (let v = 0; v < cn; v++) if (D(CV[v], icOnColon) < .008) line[v] = 4;
  const count = (a, k) => a.reduce((n, x) => n + (x === k), 0);
  // colic flexures: the stretch of colon at each bend, between two planes across the gut 15 mm either side of the bend (planes square to the bisector of the two directions there)
  let cm = {positions: colon.positions, indices: colon.indices, ...(({tz, tl}) => ({zone: tz, line: tl}))(triangleLabels(colon.indices, zone, line, 4))};
  const endDir = (L, atEnd) => atEnd ? unit(sub(L.at(-1), L.at(-4))) : unit(sub(L[0], L[3]));
  const bends = [[rightFlex, unit(add(endDir(lines.asc, true), endDir(lines.tra, false))), 2], [leftFlex, unit(add(endDir(lines.tra, true), endDir(lines.des, false))), 3]];
  const slab = (c, n) => p => D(p, c) > .04 ? -1 : .015 - Math.abs((p[0] - c[0]) * n[0] + (p[1] - c[1]) * n[1] + (p[2] - c[2]) * n[2]);
  for (const [c, n] of bends) cm = splitByField(cm, slab(c, n));
  for (let t = 0; t < cm.indices.length / 3; t++) { const q = triCentre(cm, t); for (const [c, n, lab] of bends) if (slab(c, n)(q) > 0 && cm.line[t] !== 4) cm.line[t] = cm.line[t] === 1 ? lab + 4 : lab; }
  const tz = cm.zone, tl = cm.line, cp = writer.addMesh('Colon', cm.positions, cm.indices, {}); cp.triZone = writer.addBytes(tz); cp.triLine = writer.addBytes(tl);

  // ---- rectum and anal canal
  const rec = loopSubdivide(...Object.values(W(atlasPart('FJ2571'))), 1), RV = verticesOf(rec), rn = RV.length, rMinY = Math.min(...RV.map(p => p[1]));
  const rz = new Uint8Array(rn), rl = new Uint8Array(rn);
  for (let v = 0; v < rn; v++) { rz[v] = RV[v][1] < rMinY + .035 ? 2 : 1; if (RV[v][1] < rMinY + .004) rl[v] = 1; }
  { const {tz: a, tl: b} = triangleLabels(rec.indices, rz, rl, 1), rp = writer.addMesh('Rectum', rec.positions, rec.indices, {}); rp.triZone = writer.addBytes(a); rp.triLine = writer.addBytes(b); }

  // ---- mesentery of the small intestine with the line of its root
  const mes = W(atlasPart('FJ3396')), MV = verticesOf(mes), djEnd = centroid(V('Jejunum').filter(p => p[1] > 1.095)), rootLine = [djEnd, ileoc];
  const ml = new Uint8Array(MV.length), minZ = Math.min(...MV.map(p => p[2]));
  for (let v = 0; v < MV.length; v++) { const p = MV[v], ab = sub(rootLine[1], rootLine[0]), t = Math.max(0, Math.min(1, ((p[0] - rootLine[0][0]) * ab[0] + (p[1] - rootLine[0][1]) * ab[1] + (p[2] - rootLine[0][2]) * ab[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2))), q = add(rootLine[0], mul(ab, t)); if (Math.hypot(p[0] - q[0], p[1] - q[1]) < .008 && p[2] < minZ + .012) ml[v] = 1; }
  { const {tl: b} = triangleLabels(mes.indices, new Uint8Array(MV.length), ml, 1), mp = writer.addMesh('Mesentery', mes.positions, mes.indices, {}); mp.triLine = writer.addBytes(b); }

  // ---- omental appendices: small fatty tags along the free and omental taeniae of the transverse, descending and sigmoid colon, every 22 mm (schematic)
  const taeniae = V('Taeniae coli'), tags = [];
  for (const name of ['tra', 'des']) {
    const lineP = lines[name], tv = taeniae.filter(p => nearestOnLine(lineP, p)[0] < .03), byArc = new Map();
    for (const p of tv) { const [, arc, q] = nearestOnLine(lineP, p), k = Math.floor(arc / .022); const out = unit(sub(p, q)); if (out[2] < -.3) continue; if (!byArc.has(k) || D(p, q) > D(byArc.get(k)[0], byArc.get(k)[1])) byArc.set(k, [p, q]); }
    for (const [p, q] of byArc.values()) { const out = unit(sub(p, q)), base = add(p, mul(out, -.0006)); tags.push(band([base, add(base, mul(out, .004)), add(add(base, mul(out, .008)), [0, -.002, 0])], .005, .004, {sides: 12, taper: .45, face: unit(cross(out, [0, 1, 0]))})); }
  }
  meshes.set('Omental appendices', merge(tags));

  // ---- jejunal and ileal arteries (schematic; user 2026-11-30, redrawn 2026-12-09): the branches leave the left side of the superior mesenteric artery one after
  // the other and fan out through the mesentery, each towards its own loop. Near the gut neighbouring branches are joined by arcades (loops of artery between them); each
  // arcade sends a branch on, and these are joined again by the next, smaller tier of arcades, so the tiers are staggered. Straight vasa recta run from the last tier to
  // the wall. Jejunum (loops of the upper left): few branches, one or two tiers of large arcades and long vasa recta. Ileum (loops of the lower right): more branches,
  // three to five tiers of small arcades and short vasa recta. The positions of the tiers vary a little from arcade to arcade, so the network is not a regular grid.
  const sma = V('Superior mesenteric artery'), smaY = sma.map(p => p[1]), smaHi = Math.max(...smaY) - .01, smaLo = Math.min(...smaY) + .01;
  // the atlas artery carries some of its branches: follow its trunk down from the origin (3 mm steps, staying within 8 mm of the step above) and take points on its left side
  const trunk = []; { let c = centroid(sma.filter(p => p[1] > Math.max(...smaY) - .006));
    for (let y = c[1]; y > Math.min(...smaY); y -= .003) { const ring = sma.filter(p => Math.abs(p[1] - y) < .002 && Math.hypot(p[0] - c[0], p[2] - c[2]) < .008); if (!ring.length) break; c = centroid(ring); trunk.push(c); } }
  // below that the atlas artery is sparse: it goes on down a little (centroids of 5 mm bands) and then turns to the right towards the ileocaecal region (its terminal part,
  // centroids of 5 mm bands across x)
  { const last = trunk.at(-1);
    for (let y = last[1] - .005; y > 1.024; y -= .005) { const b = sma.filter(p => Math.abs(p[1] - y) < .0025 && Math.abs(p[0] - last[0]) < .012); if (b.length) trunk.push(centroid(b)); }
    const low = sma.filter(p => p[1] < trunk.at(-1)[1] - .004), x0 = trunk.at(-1)[0];
    for (let x = x0 - .006; x > Math.min(...low.map(p => p[0])) + .004; x -= .005) { const b = low.filter(p => Math.abs(p[0] - x) < .0025); if (b.length) trunk.push(centroid(b)); } }
  const trunkLine = smoothPolyline(trunk, 2, 2), trunkArc = [0]; for (let i = 1; i < trunkLine.length; i++) trunkArc.push(trunkArc[i - 1] + D(trunkLine[i], trunkLine[i - 1]));
  // the point at fraction s of the trunk's length, on its left side: across the trunk in the frontal plane, on the side towards the left and down (its convex side; for the
  // terminal part that runs to the right, its lower side), 3.5 mm out from the centre line (the wall of the artery)
  const smaAtS = f => { const t = Math.max(0, Math.min(1, f)) * trunkArc.at(-1); let i = 0; while (i + 2 < trunkLine.length && trunkArc[i + 1] < t) i++;
    const g = (t - trunkArc[i]) / Math.max(1e-9, trunkArc[i + 1] - trunkArc[i]), c = lerp(trunkLine[i], trunkLine[i + 1], g), tan = unit(sub(trunkLine[i + 1], trunkLine[i]));
    let n = unit([-tan[1], tan[0], 0]); if (n[0] - n[1] < 0) n = mul(n, -1); return add(c, mul(n, .0035)); };
  const nearestOf = (pts, q) => pts.reduce((b, p) => D(p, q) < D(b, q) ? p : b);
  // a repeatable sequence of numbers in [0, 1) (the small irregularities of the arcades come from it, so a rebuild gives the same vessels)
  const random = seed => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 2 ** 32; };
  const fanSystem = (ids, {stems, angles, reach, tiers, jitter, recta, from, radius, seed, other = []}) => {
    const rnd = random(seed), wall = ids.flatMap(id => verticesOf(W(atlasPart(id)))), angDiff = (p, q) => Math.abs(Math.atan2(Math.sin(p - q), Math.cos(p - q)));
    // the branches fan out (seen from the front) like the mesentery: branch k leaves the left side of the artery at fraction `from` of its length, at an angle between
    // angles[0] and angles[1] (radians, 0 = towards the left, counted towards the head), the angles turning the same way as the origins move down the artery, so the
    // branches spread and never cross. Each reaches `reach` of the way to the middle of the loops lying along its line (the median distance of the wall within 8 degrees
    // of it), and there sinks to the side of the loops facing the root of the mesentery (the back quarter of the wall near that point). Each branch bows to the same side by
    // 6–11% of its length, so the branches are gently curved, not straight rods, and still do not cross
    const st = [];
    for (let k = 0; k < stems; k++) {
      const s0 = smaAtS(from[0] + (from[1] - from[0]) * k / Math.max(1, stems - 1)), ang = angles[0] + (angles[1] - angles[0]) * Math.max(0, Math.min(1, (k + (rnd() - .5) * .35) / Math.max(1, stems - 1)));
      const dir = [Math.cos(ang), Math.sin(ang), 0], along = wall.filter(p => angDiff(Math.atan2(p[1] - s0[1], p[0] - s0[0]), ang) < .14).map(p => Math.hypot(p[0] - s0[0], p[1] - s0[1])).sort((p, q) => p - q);
      if (along.length < 20) continue;
      const L = along[Math.floor(along.length / 2)] * reach, end = add(s0, mul(dir, L)), near = wall.filter(p => Math.hypot(p[0] - end[0], p[1] - end[1]) < .008).map(p => p[2]).sort((p, q) => p - q);
      const w = [end[0], end[1], near.length ? near[Math.floor(near.length / 4)] : s0[2] + .02], off = add(s0, add(mul(dir, .004), [0, 0, .002]));
      st.push({s0, off, w, dir, bend: mul([-dir[1], dir[0], 0], L * (.06 + rnd() * .05))});
    }
    const n = st.length;
    // a point between branches: u runs over the branches (u = k on branch k, between them in between), t from the start of the free part (0) to the gut wall (1)
    const P = (k, t) => add(lerp(st[k].off, st[k].w, t), mul(st[k].bend, 4 * t * (1 - t)));
    const Q = (u, t) => { const k = Math.max(0, Math.min(n - 2, Math.floor(u))); return lerp(P(k, t), P(k + 1, t), Math.max(0, Math.min(1, u - k))); };
    const tubes = [], rad = r => radius[1] - (radius[1] - radius[2]) * r / Math.max(1, tiers.length - 1);
    // the stem of each branch up to the first tier
    st.forEach(({s0, off}, k) => tubes.push(tubeThrough([s0, off, P(k, tiers[0] * .5), P(k, tiers[0])], radius[0], radius[1], 6, 10)));
    // tiers: the nodes of tier 0 are on the branches (u = 0 … n − 1); those of each next tier lie between the nodes of the tier before (at the tops of its arcades), so each
    // tier has one node fewer. An arcade joins two neighbouring nodes of a tier and bows towards the gut; from its top a branch runs on to the node of the next tier.
    let nodes = st.map((_, k) => ({u: k, t: tiers[0]})), last = [];
    for (let r = 0; r < tiers.length; r++) {
      const nextT = r + 1 < tiers.length ? tiers[r + 1] : Math.min(.97, tiers[r] + (1 - tiers[r]) * .45), arcs = [];
      for (let i = 0; i + 1 < nodes.length; i++) {
        const a = nodes[i], b = nodes[i + 1], um = (a.u + b.u) / 2, top = {u: um + (rnd() - .5) * .25, t: (a.t + b.t) / 2 + (nextT - (a.t + b.t) / 2) * (.45 + rnd() * jitter)};
        const pts = [0, .2, .4, .6, .8, 1].map(g => { const u = a.u + (b.u - a.u) * g, bow = Math.sin(Math.PI * g); return Q(u + (top.u - um) * bow, a.t + (b.t - a.t) * g + (top.t - (a.t + b.t) / 2) * bow); });
        tubes.push(tubeThrough(pts, rad(r), rad(r), 5, 8)); arcs.push({a, b, top, pts});
      }
      if (r + 1 < tiers.length) { nodes = arcs.map(({top}) => ({u: top.u, t: tiers[r + 1] + (rnd() - .5) * jitter * (tiers[r + 1] - tiers[r])})); arcs.forEach(({top}, i) => tubes.push(tubeThrough([Q(top.u, top.t), Q(nodes[i].u, nodes[i].t)], rad(r + 1), rad(r + 1), 3, 6))); }
      else last = arcs;
    }
    // vasa recta: from the arcades of the last tier, straight on towards the gut (the direction of the branches there) to the nearest point of the wall; none where no
    // wall lies just ahead (the loop turns away)
    for (const {a, b, pts} of last) {
      const m = Math.max(2, Math.round(D(pts[0], pts.at(-1)) / recta.every));
      for (let j = 0; j <= m; j++) {
        const g = (j + (rnd() - .5) * .5) / m; if (g < 0 || g > 1) continue;
        const seg = Math.min(4, Math.floor(g * 5)), q = lerp(pts[seg], pts[seg + 1], g * 5 - seg), u = a.u + (b.u - a.u) * g, base = Q(u, 0), end = Q(u, 1);
        const len = D(base, end) * (1 - tiers.at(-1)) * 1.3, aim = add(q, mul(unit(sub(end, base)), len)), w = nearestOf(wall, aim);
        if (D(w, aim) > len * .8 + .003) continue;
        tubes.push(tubeThrough([q, lerp(q, w, .5), add(w, mul(unit(sub(q, w)), -.0004))], recta.r, recta.r * .85, 4, 6));
      }
    }
    if (process.env.INTESTINE_DEBUG) console.log(ids === JEJUNUM ? 'jejunum' : 'ileum', JSON.stringify(st.map(({s0, w}) => [s0, w].map(p => p.map(x => Math.round(x * 1e3))))));
    return merge([...tubes, ...other]);
  };
  // jejunum: loops of the upper part of the coil (and not on its right side); ileum: loops of the lower part, on its right and in the middle
  meshes.set('Jejunal arteries', fanSystem(JEJUNUM, {stems: 6, angles: [.12, -.95], reach: 1, tiers: [.6, .76], jitter: .35, recta: {every: .005, r: .00042}, from: [.1, .38], radius: [.0012, .001, .0008], seed: 7}));
  meshes.set('Ileal arteries', fanSystem(ILEUM, {stems: 11, angles: [-1.05, -2.45], reach: 1, tiers: [.5, .62, .72, .8, .87], jitter: .4, recta: {every: .0028, r: .00035}, from: [.45, .95], radius: [.001, .0008, .0005], seed: 11}));

  // ---- nerves: superior mesenteric plexus along the start of the artery; intermesenteric plexus on the front of the aorta down to the inferior mesenteric artery, where the
  // inferior mesenteric ganglion lies; inferior mesenteric plexus along the start of that artery (all schematic)
  const aorta = V('Abdominal aorta'), ima = V('Inferior mesenteric artery'), imaTop = ima.reduce((b, p) => D(p, centroid(aorta.filter(q => Math.abs(q[1] - p[1]) < .005))) < D(b, centroid(aorta.filter(q => Math.abs(q[1] - b[1]) < .005))) ? p : b);
  const aortaFront = y => { const ring = aorta.filter(p => Math.abs(p[1] - y) < .006), c = centroid(ring); return ring.reduce((b, p) => p[2] > b[2] ? p : b, c); };
  const smR = centroid(V('Right superior mesenteric ganglion')), smL = centroid(V('Left superior mesenteric ganglion'));
  const imgC = add(aortaFront(imaTop[1] + .004), [.004, 0, .002]);
  meshes.set('Inferior mesenteric ganglion', band([add(imgC, [0, .003, 0]), imgC, add(imgC, [0, -.003, 0])], .004, .003, {sides: 12, taper: .6}));
  const inter = [smR, smL].map((g, k) => { const pts = [g]; for (let y = g[1] - .01; y > imaTop[1] + .004; y -= .01) pts.push(add(aortaFront(y), [(k ? 1 : -1) * .004, 0, .0012])); pts.push(imgC); return tubeThrough(pts, .0006, .0005, 6, 8); });
  meshes.set('Intermesenteric plexus', merge(inter));
  const imaLine = [...ima].sort((a, b) => D(a, imaTop) - D(b, imaTop)).filter((_, k) => k % 6 === 0).slice(0, 12);
  meshes.set('Inferior mesenteric plexus', tubeThrough([imgC, ...smoothPolyline(imaLine, 2, 2).map(p => add(p, [0, .0015, .0008]))], .0006, .0004, 4, 8));
  const smaTop = sma.reduce((b, p) => p[1] > b[1] ? p : b), smaDown = [...sma].filter(p => p[1] < smaTop[1] && p[1] > smaTop[1] - .04).sort((a, b) => b[1] - a[1]).filter((_, k) => k % 8 === 0);
  meshes.set('Superior mesenteric plexus', merge([-1, 1].map((s, k) => tubeThrough([k ? smL : smR, ...smoothPolyline(smaDown, 2, 2).map(p => add(p, [s * .003, 0, .0012]))], .0006, .0004, 4, 8))));

  // ---- rectal vessels (user 2026-11-30 follow-up): the internal iliac and internal pudendal vessels are context (faded, not asked). Built here (schematic), on each side:
  //   middle rectal artery: from the lowest part of the internal iliac artery (its anterior division) medially to the side wall of the lower rectum, above the pelvic floor;
  //   inferior rectal artery: from the internal pudendal artery at the level of the anal canal, medially across the ischioanal fossa to the side of the anal canal;
  //   the middle and inferior rectal veins run with them back to the internal iliac and internal pudendal veins (systemic drainage; the superior rectal vein drains to the portal vein).
  {
    for (const [key, ids] of [['Internal iliac arteries', ['FJ3468', 'FJ3569']], ['Internal iliac veins', ['FJ3469', 'FJ3470', 'FJ3471', 'FJ3570', 'FJ3571', 'FJ3572', 'FJ3607', 'FJ3608', 'FJ3609']], ['Internal pudendal veins', ['FJ3525', 'FJ3610']]])
      meshes.set(key, merge(ids.map(id => W(atlasPart(id)))));
    meshes.set('Internal pudendal arteries', merge(['Left internal pudendal artery', 'Right internal pudendal artery'].map(n => W(paokaoPart(n)))));
    const recC = centroid(RV), canalTop = rMinY + .035, side = (sx, y) => RV.filter(p => Math.abs(p[1] - y) < .004 && Math.sign(p[0] - recC[0]) === sx).reduce((b, p) => Math.abs(p[0] - recC[0]) > Math.abs(b[0] - recC[0]) ? p : b);
    const nearestOf = (pts, q) => pts.reduce((b, p) => D(p, q) < D(b, q) ? p : b), out = (p, sx, d) => add(p, [sx * d, 0, 0]);
    const vessel = (from, to, r0, r1) => tubeThrough([from, add(lerp(from, to, .5), [0, -.004, 0]), to], r0, r1, 8, 10);
    const parts = {mra: [], mrv: [], ira: [], irv: []};
    for (const sx of [-1, 1]) {
      const wallMid = side(sx, canalTop + .02), wallLow = side(sx, rMinY + .015);
      const iia = verticesOf(meshes.get('Internal iliac arteries')).filter(p => Math.sign(p[0] - recC[0]) === sx), iiv = verticesOf(meshes.get('Internal iliac veins')).filter(p => Math.sign(p[0] - recC[0]) === sx);
      const ipa = verticesOf(meshes.get('Internal pudendal arteries')).filter(p => Math.sign(p[0] - recC[0]) === sx), ipv = verticesOf(meshes.get('Internal pudendal veins')).filter(p => Math.sign(p[0] - recC[0]) === sx);
      const iiaLow = iia.reduce((b, p) => p[1] < b[1] ? p : b), iivLow = nearestOf(iiv, iiaLow);
      parts.mra.push(vessel(iiaLow, out(wallMid, sx, -.0004), .0009, .0006));
      parts.mrv.push(vessel(iivLow, out(add(wallMid, [0, -.003, -.002]), sx, -.0004), .0011, .0008));
      const ipaAt = nearestOf(ipa, out(wallLow, sx, .03)), ipvAt = nearestOf(ipv, out(wallLow, sx, .03));
      parts.ira.push(vessel(ipaAt, out(wallLow, sx, -.0004), .0008, .0005));
      parts.irv.push(vessel(ipvAt, out(add(wallLow, [0, -.003, -.002]), sx, -.0004), .0009, .0006));
    }
    meshes.set('Middle rectal artery', merge(parts.mra)); meshes.set('Middle rectal veins', merge(parts.mrv));
    meshes.set('Inferior rectal artery', merge(parts.ira)); meshes.set('Inferior rectal veins', merge(parts.irv));
  }

  // ---- every vessel and nerve piece must end on something
  const walls = new Map([['Colon', colon], ['Rectum', rec], ['Jejunum', meshes.get('Jejunum')], ['Ileum', meshes.get('Ileum')], ['Appendix', meshes.get('Appendix')], ['Ileocecal junction', meshes.get('Ileocecal junction')]]);
  const report = tidy(meshes, {walls, organs: ['Mesentery', 'Mesoappendix', 'Transverse mesocolon', 'Taeniae coli', 'External anal sphincter', 'Puborectalis'], keepInside: true,
    origin: {'Superior mesenteric artery': 'Abdominal aorta', 'Inferior mesenteric artery': 'Abdominal aorta'}, cutEnd: p => p[1] > 1.125 || p[1] < .84, skip: k => /ganglion|aorta|appendices|^Internal (iliac|pudendal)/i.test(k)});
  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  return {stats: {colonVertices: cn, zones: [1, 2, 3, 4, 5].map(z => count([...tz], z)), lines: [1, 2, 3, 4, 6, 7].map(l => count([...tl], l)), sigmoidFromMm: +(desArc[sig] * 1e3).toFixed(0), appendices: tags.length, tidy: report.length},
    landmarks: {rightFlex, leftFlex, icOnColon, imaTop}};
}
