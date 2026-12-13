// Peritoneum detail package: the omenta, mesenteries, peritoneal folds and recesses. No external model. Context organs and vessels come from the committed organ detail
// packages (public/models/organ/: stomach, liver-gallbladder, intestines; their surface labels give the curvatures of the stomach, the porta hepatis and the parts of the colon)
// and from the atlas (public/models/atlas.json, BodyParts3D, CC BY 4.0). The mesentery of the small intestine and the transverse mesocolon are the atlas meshes.
// Built by us (schematic, sheets with thickness that follow the organs they join):
//   Greater omentum   from the greater curvature of the stomach, hanging down in front of the transverse colon and the small intestine.
//   Lesser omentum    from the lesser curvature of the stomach and the first part of the duodenum up to the fissure for the ligamentum venosum and the porta hepatis;
//                     zone 1 hepatogastric ligament, 2 hepatoduodenal ligament (the right part, whose free edge holds the portal vein, hepatic artery proper and bile duct).
//   Omental foramen   a special space: the short passage behind the free edge of the lesser omentum (in front of the inferior vena cava), drawn as a translucent body.
//   Splenocolic ligament  a short band from the lower pole of the spleen to the left colic flexure, where the two come closest (they are about 4 mm apart in the models).
//   Paraduodenal fold and fossa  the fold is a fold of peritoneum raised by the inferior mesenteric vein just left of the duodenojejunal flexure; the fossa is the small pocket
//                     behind and to the left of it, on the left psoas major, opening to the right towards the flexure, drawn as a translucent body.
import {weld, clipPlane, smoothPolyline, graphOf, dijkstra, vertexNormals, simplify} from '../lib/organ-mesh.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, nearest, merge, tubeThrough, centreline, alongPolyline} from '../lib/organ-supply.mjs';
import {organPart, labelledVertices} from '../lib/organ-package.mjs';
import {smoothLabels} from '../lib/organ-parts.mjs';
import {slab, smoothGrid, tubeVar, foldOver} from '../lib/organ-sheet.mjs';
import {spaceBody, zGrid, fillGrid, patchBody, taubin} from '../lib/organ-space.mjs';

export const id = 'peritoneum';
const D = (a, b) => len(sub(a, b));
const centroid = pts => mul(pts.reduce((s, p) => add(s, p), [0, 0, 0]), 1 / pts.length);
const plain = m => ({positions: m.positions, indices: m.indices});
/** Context from the organ packages: [key in this package, package, key there]. */
const FROM_PACKAGES = [
  ['Liver', 'liver-gallbladder', 'Liver'], ['Gallbladder', 'liver-gallbladder', 'Gallbladder'], ['Stomach', 'stomach', 'Stomach'], ['Duodenum', 'stomach', 'Duodenum'],
  ['Spleen', 'stomach', 'Spleen'], ['Pancreas', 'stomach', 'Pancreas'], ['Colon', 'intestines', 'Colon'], ['Jejunum', 'intestines', 'Jejunum'], ['Ileum', 'intestines', 'Ileum'],
  ['Rectum', 'intestines', 'Rectum'], ['Mesentery', 'intestines', 'Mesentery'], ['Transverse mesocolon', 'intestines', 'Transverse mesocolon'],
  ['Inferior vena cava', 'liver-gallbladder', 'Inferior vena cava'], ['Hepatic portal vein', 'liver-gallbladder', 'Hepatic portal vein'], ['Bile duct', 'liver-gallbladder', 'Bile duct'],
  ['Hepatic artery proper', 'liver-gallbladder', 'Hepatic artery proper'], ['Common hepatic duct', 'liver-gallbladder', 'Common hepatic duct'], ['Abdominal aorta', 'intestines', 'Abdominal aorta'],
  ['Inferior mesenteric vein', 'duodenum-pancreas-spleen', 'Inferior mesenteric vein'],
];

/** Points of a set ordered along their main direction in the plane of axes a, b around centre c (by angle), averaged in bins of `step` degrees from `from` to `to` (going down in angle). */
const byAngle = (pts, c, from, to, step = 6) => {
  const out = [];
  for (let a = from; a >= to; a -= step) {
    const sel = pts.filter(p => { let d = Math.atan2(p[1] - c[1], p[0] - c[0]) * 180 / Math.PI - a; d = ((d + 540) % 360) - 180; return Math.abs(d) <= step / 2; });
    if (sel.length) out.push(centroid(sel));
  }
  return out;
};
const resample = (pts, n) => { const out = []; for (let i = 0; i < n; i++) out.push(alongPolyline(pts, i / (n - 1))); return out; };

export function build({atlasPart, writer}) {
  const meshes = new Map(), W = m => weld(m.positions, m.indices, 1e-6), report = {};
  const pk = {}; for (const [key, organ, there] of FROM_PACKAGES) pk[key] = organPart(organ, there);
  for (const [key] of FROM_PACKAGES) if (key !== 'Mesentery') meshes.set(key, W(plain(pk[key])));
  const V = key => verticesOf(meshes.get(key));

  // ---- greater omentum: an apron from the greater curvature, down in front of the transverse colon and the small intestine
  const st = pk.Stomach, gc = labelledVertices(st, 'line', l => l === 2 || l === 7), sc = centroid(V('Stomach'));
  const attach = smoothPolyline(byAngle(gc.filter(p => p[1] < 1.17), sc, -10, -175, 5), 2, 2);   // from the left side of the stomach (towards the spleen) round to the pylorus
  const front = ['Colon', 'Jejunum', 'Ileum', 'Transverse mesocolon'].flatMap(V).concat(V('Stomach').filter(p => p[1] < 1.16));
  const fz = (x, y) => { let z = -Infinity; for (const p of front) if (Math.abs(p[0] - x) < .012 && Math.abs(p[1] - y) < .012) z = Math.max(z, p[2]); return z; };
  const R = 34, C = 28, top = resample(attach, R), G = [];
  for (let i = 0; i < R; i++) {
    // lower border rounded (lowest in the middle), right border running down from the pylorus, left border from the side of the stomach towards the spleen
    const g = top[i], u = i / (R - 1), xb = .105 - .21 * u, yb = .945 - .025 * Math.sin(Math.PI * Math.min(1, u * 1.1)), row = [];
    for (let j = 0; j < C; j++) {
      const v = j / (C - 1), s = v * v * (3 - 2 * v), y = g[1] + (yb - g[1]) * v, x = g[0] + (xb - g[0]) * s;
      row.push([x, y, Math.max(fz(x, y) + .005, v < .08 ? g[2] : -1)]);
    }
    G.push(row);
  }
  // fill gaps (no organ behind) from the neighbours, then smooth, keeping the attachment row
  for (let pass = 0; pass < 3; pass++) for (let i = 0; i < R; i++) for (let j = 1; j < C; j++) if (G[i][j][2] < .03) G[i][j][2] = G[i][j - 1][2];
  smoothGrid(G, 6, (i, j) => j === 0);
  meshes.set('Greater omentum', slab(G.map(r => r.map(p => p)), .003));

  // ---- lesser omentum: between the lesser curvature (and the first part of the duodenum) and the liver (fissure for the ligamentum venosum, porta hepatis)
  // its free right edge (the hepatoduodenal ligament) is a rounded rim round the portal vein, hepatic artery proper and bile duct, from the duodenum up to the porta hepatis
  const lc = labelledVertices(st, 'line', l => l === 1 || l === 6), cardia = lc.reduce((b, p) => p[1] > b[1] ? p : b), pylorus = lc.reduce((b, p) => p[0] < b[0] ? p : b);
  const lcOrdered = smoothPolyline(byAngle(lc, sc, 100, -175, 5), 2, 2);
  const porta = labelledVertices(pk.Liver, 'line', l => l === 1), ven = verticesOf(organPart('liver-gallbladder', 'Ligamentum venosum'));
  const pvTop = V('Hepatic portal vein').reduce((b, p) => p[1] > b[1] ? p : b), portaR = nearest(porta, add(pvTop, [0, 0, .006]));
  const duoTop = V('Duodenum').filter(p => p[0] < pylorus[0] + .004).reduce((b, p) => p[1] > b[1] ? p : b);
  const triad = ['Hepatic portal vein', 'Bile duct', 'Hepatic artery proper', 'Common hepatic duct'].flatMap(V), y0 = duoTop[1] - .002, y1 = portaR[1] - .004, axis = [], radii = [];
  for (let k = 0; k <= 10; k++) { const y = y0 + (y1 - y0) * k / 10, ring = triad.filter(p => Math.abs(p[1] - y) < .003); if (!ring.length) continue;
    const c = centroid(ring); axis.push(c); radii.push(Math.max(...ring.map(p => Math.hypot(p[0] - c[0], p[2] - c[2]))) + .0012); }
  const rimAxis = smoothPolyline(axis, 1, 2), rimR = smoothPolyline(radii.map(r => [r, 0, 0]), 1, 2).map(p => p[0]);
  meshes.set('Free edge of lesser omentum', tubeVar(rimAxis, rimR, 20));
  const venTop = ven.reduce((b, p) => p[1] > b[1] ? p : b), venLow = ven.reduce((b, p) => p[1] < b[1] ? p : b), portaL = porta.reduce((b, p) => p[0] > b[0] ? p : b);
  const lower = [cardia, ...lcOrdered.filter(p => D(p, cardia) > .004 && D(p, pylorus) > .004), pylorus, rimAxis[0]];
  const upper = [add(venTop, [0, 0, .004]), add(venLow, [0, -.002, .006]), add(portaL, [0, -.003, 0]), rimAxis.at(-1)];
  const RL = 32, CL = 12, LO = resample(lower, RL), UP = resample(upper, RL), GL = [];
  for (let i = 0; i < RL; i++) { const row = []; for (let j = 0; j < CL; j++) row.push(lerp(LO[i], UP[i], j / (CL - 1))); GL.push(row); }
  smoothGrid(GL, 3, (i, j) => j === 0 || j === CL - 1 || i === RL - 1);
  // hepatoduodenal ligament: the rows from the pylorus on (zone 2); hepatogastric ligament: the rest (zone 1)
  const lenOf = pts => pts.slice(1).reduce((s, p, k) => s + D(p, pts[k]), 0), pyU = lenOf(lower.slice(0, lower.indexOf(pylorus) + 1)) / lenOf(lower), pyRow = Math.round(pyU * (RL - 1));
  const lom = slab(GL, .0025);
  { const nt = lom.indices.length / 3, tz = new Uint8Array(nt), per = (RL - 1) * (CL - 1) * 2;
    for (let t = 0; t < nt; t++) { const q = t < per ? t : t < 2 * per ? t - per : -1, row = q >= 0 ? Math.floor(q / ((CL - 1) * 2)) : null;
      const x = (lom.positions[lom.indices[t * 3] * 3] + lom.positions[lom.indices[t * 3 + 1] * 3] + lom.positions[lom.indices[t * 3 + 2] * 3]) / 3;
      tz[t] = row !== null ? (row >= pyRow ? 2 : 1) : (x < pylorus[0] ? 2 : 1); }
    const lp = writer.addMesh('Lesser omentum', lom.positions, lom.indices, {}); lp.triZone = writer.addBytes(tz); }

  // ---- omental foramen: the passage behind the free edge, in front of the inferior vena cava, below the caudate lobe and above the duodenum (a flattened translucent body)
  const ivc = V('Inferior vena cava'), k0 = Math.floor(rimAxis.length / 2), mid = rimAxis[k0], back = nearest(ivc, mid), dir = unit(sub(back, mid));
  const gap = D(mid, back) - rimR[k0], cen = add(mid, mul(dir, rimR[k0] + gap / 2)), half = Math.max(.0015, gap / 2 - .0005);
  { const pos = [], idx = [], NU = 16, NV = 10, ax = [unit([1, 0, -.3]), [0, 1, 0], dir], rad = [.008, .006, half];
    for (let a = 0; a <= NV; a++) for (let b = 0; b < NU; b++) { const th = Math.PI * a / NV, ph = 2 * Math.PI * b / NU, e = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)];
      pos.push(...[0, 1, 2].map(k => cen[k] + ax[0][k] * rad[0] * e[0] + ax[1][k] * rad[1] * e[1] + ax[2][k] * rad[2] * e[2])); }
    for (let a = 0; a < NV; a++) for (let b = 0; b < NU; b++) { const p = a * NU + b, q = a * NU + (b + 1) % NU; idx.push(p, p + NU, q, q, p + NU, q + NU); }
    meshes.set('Omental foramen', weld(Float32Array.from(pos), Uint32Array.from(idx), 1e-7)); }

  // ---- sigmoid mesocolon: from the sigmoid colon (zone 5 of the colon) back to its inverted-V root on the posterior wall: the apex over the division of the left common
  // iliac artery, the left limb down along the left external iliac vessels, the right limb down to the front of the third sacral vertebra in the midline
  { const co = pk.Colon, n = co.positions.length / 3, vz = new Uint8Array(n);
    for (let t = 0; t < co.indices.length / 3; t++) for (let k = 0; k < 3; k++) { const v = co.indices[t * 3 + k]; if (co.zone[t] === 5) vz[v] |= 1; if (co.zone[t] === 4) vz[v] |= 2; }
    const P = v => [co.positions[v * 3], co.positions[v * 3 + 1], co.positions[v * 3 + 2]], {dist} = dijkstra(graphOf(co.positions, co.indices), [...Array(n).keys()].filter(v => vz[v] === 3));
    const bins = []; for (let v = 0; v < n; v++) if (vz[v] & 1 && Number.isFinite(dist[v])) (bins[Math.floor(dist[v] / .008)] ??= []).push(P(v));
    const cl = smoothPolyline(bins.filter(Boolean).filter(b => b.length > 30).map(centroid), 1, 2);
    const wall = ['FJ3393', 'FJ1431M'].flatMap(sid => verticesOf(atlasPart(sid)));
    const wallZ = (x, y) => { let z = -Infinity; for (const p of wall) if (Math.abs(p[0] - x) < .01 && Math.abs(p[1] - y) < .01) z = Math.max(z, p[2]); return z; };
    const rootLine = resample([[.075, .95, 0], [.04, .975, 0], [.003, .93, 0]], cl.length).map(([x, y]) => [x, y, wallZ(x, y) + .004]);
    for (let k = 0; k < rootLine.length; k++) if (!Number.isFinite(rootLine[k][2])) rootLine[k][2] = rootLine[k - 1]?.[2] ?? -.02;
    const rr = smoothPolyline(rootLine, 1, 2), colonR = .009, CS = 10, GS = [];
    for (let i = 0; i < cl.length; i++) { const d = unit(sub(rr[i], cl[i])), a = add(cl[i], mul(d, colonR)), row = []; for (let j = 0; j < CS; j++) row.push(lerp(a, rr[i], j / (CS - 1))); GS.push(row); }
    meshes.set('Sigmoid mesocolon', slab(smoothGrid(GS, 2, (i, j) => j === 0 || j === CS - 1), .0025)); }

  // ---- umbilical ligaments and folds on the back of the anterior abdominal wall below the umbilicus. The wall surface S(x, y) is fitted to the back of the linea alba (midline)
  // and to the inferior epigastric arteries (which lie on it); the umbilicus is where the linea alba is interrupted. The ligaments are cords just behind S; each fold is the
  // peritoneum raised over a cord. Median: the urachus remnant from the apex of the bladder; medial: the obliterated umbilical arteries from the internal iliac arteries;
  // lateral folds: over the inferior epigastric vessels, from the deep inguinal ring up to the arcuate line.
  { const la = verticesOf(atlasPart('FJ1448')), ep = [verticesOf(atlasPart('FJ3511')), verticesOf(atlasPart('FJ3604'))], bl = verticesOf(atlasPart('FJ3149'));
    const ring = (pts, y, w = .004) => pts.filter(p => Math.abs(p[1] - y) < w);
    const lin = y => { for (let w = .004; w < .03; w *= 1.5) { const r = ring(la, y, w); if (r.length) return Math.min(...r.map(p => p[2])) - .001; } return .06; };
    const epAt = (k, y) => { for (let w = .004; w < .03; w *= 1.5) { const r = ring(ep[k], y, w); if (r.length) return centroid(r); } return null; };
    const S = (x, y) => { const e = epAt(x > 0 ? 0 : 1, Math.max(.912, Math.min(1.1, y))), k = e ? (lin(y) - e[2] - .0025) / (e[0] * e[0]) : 8; return lin(y) - k * x * x; };
    // the umbilicus: in the midline at the level of the disc between the third and fourth lumbar vertebrae
    const umb = centroid(verticesOf(atlasPart('FJ3215')))[1], U = [0, umb, S(0, umb) - .002];
    const apex = bl.reduce((b, p) => p[1] + p[2] > b[1] + b[2] ? p : b), cordR = .0013;
    const onWall = (x, y, r = cordR) => [x, y, S(x, y) - r];
    const median = [apex, add(apex, [0, .008, .01]), ...[.92, .94, .96, .98, 1.0].filter(y => y < umb - .006).map(y => onWall(0, y)), U];
    meshes.set('Median umbilical ligament', tubeThrough(smoothPolyline(median, 1, 2), cordR, cordR * .8, 6, 10));
    const sides = [];
    for (const sx of [1, -1]) {
      const iia = verticesOf(atlasPart(sx > 0 ? 'FJ3468' : 'FJ3569')), from = nearest(iia, [sx * .03, .94, -.03]);
      const path = [from, [sx * .036, .912, -.012], [sx * .036, .905, .008], onWall(sx * .03, .925), ...[.95, .97, .99].filter(y => y < umb - .008).map(y => onWall(sx * (.03 - .027 * (y - .925) / (umb - .925)), y)), add(U, [sx * .002, 0, 0])];
      sides.push(smoothPolyline(path, 1, 2));
    }
    meshes.set('Medial umbilical ligament', merge(sides.map(p => tubeThrough(p, cordR, cordR * .8, 6, 10))));
    // the folds: over the parts of the cords on the wall (y >= .915)
    const wallPart = path => path.filter(p => p[1] >= .915 && p[2] > .02);
    meshes.set('Median umbilical fold', foldOver(resample(wallPart(median), 14), cordR + .0025, .0012));
    meshes.set('Medial umbilical fold', merge(sides.map(p => foldOver(resample(wallPart(p), 14), cordR + .0025, .0012))));
    const lat = [0, 1].map(k => { const pts = []; for (let y = .915; y <= .995; y += .008) { const e = epAt(k, y); if (e) pts.push(e); } return smoothPolyline(pts, 1, 2); });
    meshes.set('Lateral umbilical fold', merge(lat.map(p => foldOver(resample(p, 12), .0045, .0012))));
    meshes.set('Inferior epigastric arteries', merge(['FJ3511', 'FJ3604'].map(sid => weld(...Object.values(atlasPart(sid)), 1e-6))));
    meshes.set('Inferior epigastric veins', merge(['FJ3512', 'FJ3605'].map(sid => weld(...Object.values(atlasPart(sid)), 1e-6))));
    meshes.set('Urinary bladder', weld(...Object.values(atlasPart('FJ3149')), 1e-6));
    meshes.set('Linea alba', weld(...Object.values(atlasPart('FJ1448')), 1e-6));
    // the parietal peritoneum of the lower anterior wall, as a faint sheet the folds rise from
    const GW = []; for (let i = 0; i < 16; i++) { const y = .905 + (umb + .01 - .905) * i / 15, row = []; for (let j = 0; j < 17; j++) { const x = -.065 + .13 * j / 16; row.push([x, y, S(x, y) + .0005]); } GW.push(row); }
    meshes.set('Parietal peritoneum (anterior wall)', slab(GW, .0008));
    // preperitoneal space: the layer of loose tissue and fat between the transversalis fascia and the parietal peritoneum of the anterior wall (the fascia lies against the back of the
    // abdominal wall muscles, the peritoneum is the sheet above). A curved layer 5 mm thick just in front of that sheet, from above the pubis to above the umbilicus.
    { const linS = y => { let t = 0, n = 0; for (let k = -8; k <= 8; k++) { t += lin(Math.min(1.2, Math.max(.88, y + k * .004))); n++; } return t / n; }, GQ = []; for (let i = 0; i < 24; i++) { const y = .885 + (umb + .06 - .885) * i / 23, row = []; for (let j = 0; j < 21; j++) { const x = -.075 + .15 * j / 20; row.push([x, y, linS(y) - .0035 - 2.6 * x * x]); } GQ.push(row); }
      meshes.set('Preperitoneal space', slab(smoothGrid(GQ, 4), .005)); }
    if (process.env.DBG) console.error('umb', U.map(x => x.toFixed(3)).join(','), 'apex', apex.map(x => x.toFixed(3)).join(','));
  }

  // ---- rectovesical pouch (male): the lowest recess of the peritoneal cavity, between the back of the bladder and the front of the rectum, its floor at the level of the
  // upper ends of the seminal vesicles. A special space: drawn as a translucent body that fills the gap between the two organs (1 mm clear of each).
  { const bl = verticesOf(atlasPart('FJ3149')), rec = verticesOf(pk.Rectum), sv = ['FJ3137', 'FJ3143'].flatMap(sid => verticesOf(atlasPart(sid)));
    meshes.set('Seminal vesicles', merge(['FJ3137', 'FJ3143'].map(sid => weld(...Object.values(atlasPart(sid)), 1e-6)))); meshes.set('Prostate', weld(...Object.values(atlasPart('FJ3139')), 1e-6));
    const near = (pts, x, y, r, pick) => { let z = null; for (const p of pts) if (Math.abs(p[0] - x) < r && Math.abs(p[1] - y) < r) z = z === null ? p[2] : pick(z, p[2]); return z; };
    const floor = Math.max(...sv.map(p => p[1])) - .002, ceil = Math.max(...bl.map(p => p[1])) + .002, NX = 15, NY = 10, GP = [], TP = [];
    for (let i = 0; i < NY; i++) { const y = floor + (ceil - floor) * i / (NY - 1), row = [], trow = [];
      for (let j = 0; j < NX; j++) { const x = -.024 + .048 * j / (NX - 1), zf = near(bl, x, Math.min(y, ceil - .006), .007, Math.min), zb = near(rec, x, y, .007, Math.max);
        const f = zf ?? -.02, b = zb ?? -.045, gap = Math.max(0, f - b - .002), w = Math.sin(Math.PI * j / (NX - 1)) ** .5 * Math.sin(Math.PI / 2 * Math.min(1, (i + .5) / 2.5)) ** .5;
        row.push([x, y, (f + b) / 2]); trow.push(Math.max(.0004, gap * w)); }
      GP.push(row); TP.push(trow); }
    meshes.set('Rectovesical pouch', slab(smoothGrid(GP, 2), (i, j) => TP[i][j]));
    if (process.env.DBG) console.error('pouch', floor.toFixed(3), ceil.toFixed(3), TP.map(r => (Math.max(...r) * 1e3).toFixed(1)).join(' ')); }

  // ---- splenocolic ligament: a band 2 mm thick across the gap between the lower pole of the spleen and the top of the left colic flexure (transverse/descending colon junction)
  { const S = V('Spleen'), co = pk.Colon, C = [];
    for (let t = 0; t < co.indices.length / 3; t++) if (co.zone[t] === 3 || co.zone[t] === 4) for (let k = 0; k < 3; k++) { const v = co.indices[t * 3 + k]; C.push([co.positions[v * 3], co.positions[v * 3 + 1], co.positions[v * 3 + 2]]); }
    const Cf = C.filter(p => p[0] > .06 && p[1] > 1.10);
    let best = [Infinity]; for (const a of S) if (a[1] < 1.16) for (const c of Cf) { const d = D(a, c); if (d < best[0]) best = [d, a, c]; }
    const p0 = mul(add(best[1], best[2]), .5), gapDir = unit(sub(best[1], best[2])), e = unit(cross(gapDir, [1, 0, 0])), G = [];
    for (let i = 0; i <= 10; i++) { const q = add(p0, mul(e, -.016 + .032 * i / 10)), a = nearest(S, q), c = nearest(Cf, q), row = [];
      const a1 = add(a, mul(unit(sub(a, c)), -.0006)), c1 = add(c, mul(unit(sub(c, a)), -.0006));
      for (let j = 0; j < 6; j++) row.push(lerp(a1, c1, j / 5)); G.push(row); }
    meshes.set('Splenocolic ligament', slab(smoothGrid(G, 2, (i, j) => j === 0 || j === 5), .002));
    report.splenocolic = {gap: +(best[0] * 1e3).toFixed(1), at: p0.map(v => Math.round(v * 1e3))}; }

  // ---- paraduodenal fossa: a small pocket on the left psoas major just left of the duodenojejunal flexure (translucent body), and the paraduodenal fold that forms its
  // front wall: a thin sheet whose free right edge lies over the inferior mesenteric vein and which arches in front of the pocket to the posterior wall on its left
  { const imv = V('Inferior mesenteric vein'), cen = [.037, 1.108, .009], rad = [.009, .013, .007];
    const NU = 24, NV = 14, pos = [], idx = [];
    for (let a = 0; a <= NV; a++) for (let b = 0; b < NU; b++) { const th = Math.PI * a / NV, ph = 2 * Math.PI * b / NU; pos.push(cen[0] + rad[0] * Math.sin(th) * Math.cos(ph), cen[1] + rad[1] * Math.cos(th), cen[2] + rad[2] * Math.sin(th) * Math.sin(ph)); }
    for (let a = 0; a < NV; a++) for (let b = 0; b < NU; b++) { const p = a * NU + b, q = a * NU + (b + 1) % NU; idx.push(p, p + NU, q, q, p + NU, q + NU); }
    meshes.set('Paraduodenal fossa', weld(Float32Array.from(pos), Uint32Array.from(idx), 1e-7));
    const G = [];
    for (let y = cen[1] - rad[1] - .002; y <= cen[1] + rad[1] + .002; y += .0025) {
      const s = imv.filter(p => Math.abs(p[1] - y) < .002); if (!s.length) continue;
      const v = centroid(s), front = [v[0], y, Math.max(...s.map(p => p[2])) + .0012], dy = Math.min(1, Math.abs(y - cen[1]) / (rad[1] + .003)), k = Math.sqrt(1 - dy * dy);
      const Rx = rad[0] * k + .0025, Rz = rad[2] * k + .0025, f0 = Math.atan2((front[2] - cen[2]) / Rz, (front[0] - cen[0]) / Rx), f1 = -Math.PI / 6, row = [front];
      for (let j = 1; j < 10; j++) { const f = f0 + (f1 - f0) * j / 9, e = [cen[0] + Rx * Math.cos(f), y, cen[2] + Rz * Math.sin(f)]; row.push(j === 1 ? lerp(front, e, .6) : e); }
      G.push(row); }
    meshes.set('Paraduodenal fold', slab(smoothGrid(G, 2, (i, j) => j === 0), .0008));
    report.paraduodenal = {rows: G.length}; }

  // ---- paracolic gutters: the grooves of the peritoneal cavity on the outer side of the ascending and of the descending colon (between the colon and the side wall of the abdomen).
  // The outer surface of each colon facing sideways, thickened outwards by 8 mm; the right gutter leads up to the hepatorenal recess, the left is closed above by the phrenicocolic ligament.
  { const parts = [], co = meshes.get('Colon');
    for (const side of [-1, 1]) {
      const m = simplify(co.positions, co.indices, .3, .01), adj = graphOf(m.positions, m.indices), N0 = vertexNormals(m.positions, m.indices), n2 = m.positions.length / 3, keep = new Uint8Array(n2), thick = new Float32Array(n2), dirs = [];
      for (let v = 0; v < n2; v++) { const x = m.positions[v * 3], y = m.positions[v * 3 + 1], nx = N0[v * 3] * side; dirs.push([side, 0, 0]);
        if (nx > .5 && x * side > .06 && y < 1.1 && y > .96) { keep[v] = 1; thick[v] = .008; } }
      smoothLabels(adj, keep, 3);
      if (keep.some(Boolean)) parts.push(patchBody(m, adj, keep, thick, dirs, dijkstra, {round: .008, lift: -.0004})); }
    meshes.set('Paracolic gutters', merge(parts));
    report.gutters = parts.map(p => p.indices.length / 3); }

  // ---- the three big spaces, as translucent rounded bodies made from a height field (scripts/lib/organ-space.mjs): the front and the back surface of each space are read from the
  // meshes that bound it, so the body hugs them. x runs to the left of the body, y up, z forwards.
  { const sp = {x0: -.14, y0: .84, h: .003, nx: 94, ny: 150}, vs = key => verticesOf(meshes.get(key)), atl = sid => verticesOf(atlasPart(sid));
    meshes.set('Left kidney', weld(...Object.values(atlasPart('FJ3145')), 1e-6)); meshes.set('Right kidney', weld(...Object.values(atlasPart('FJ3147')), 1e-6));
    const kidneys = [...atl('FJ3145'), ...atl('FJ3147')], adrenals = [...atl('FJ3129'), ...atl('FJ3130')];
    const retro = [...kidneys, ...adrenals, ...vs('Pancreas'), ...vs('Duodenum'), ...vs('Abdominal aorta'), ...vs('Inferior vena cava')].filter(p => p[1] < 1.25);
    // (1) lesser sac (omental bursa): behind the stomach and the lesser omentum, in front of the pancreas, aorta, left kidney and adrenal gland and the diaphragm; to the left it
    // reaches the spleen. Front surface = the back of the stomach (and the lesser omentum above it); back surface = the structures of the posterior wall.
    { const bk = [...vs('Pancreas'), ...vs('Abdominal aorta'), ...atl('FJ3145'), ...atl('FJ3129'), ...vs('Spleen'), ...vs('Inferior vena cava').filter(p => p[1] > 1.12)];
      const g0 = fillGrid(sp, zGrid(sp, bk, 'max'), 4), backZ = Float32Array.from(g0);
      for (let pass = 0; pass < 3; pass++) { const nxt = Float32Array.from(backZ); for (let j = 1; j < sp.ny - 1; j++) for (let i = 1; i < sp.nx - 1; i++) { const c = j * sp.nx + i; if (Number.isNaN(backZ[c])) continue; let t = 0, n = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const z = backZ[c + dj * sp.nx + di]; if (!Number.isNaN(z)) { t += z; n++; } } nxt[c] = t / n; } backZ.set(nxt); }
      const zAt = (x, y) => { const i = Math.round((x - sp.x0) / sp.h), j = Math.round((y - sp.y0) / sp.h); return i < 0 || j < 0 || i >= sp.nx || j >= sp.ny ? NaN : backZ[j * sp.nx + i]; };
      const patchOf = m0 => { const m = simplify(m0.positions, m0.indices, .1, .02), adj = graphOf(m.positions, m.indices), N0 = vertexNormals(m.positions, m.indices), nv2 = m.positions.length / 3;
        let keep = new Uint8Array(nv2); const thick = new Float32Array(nv2);
        for (let v = 0; v < nv2; v++) { if (N0[v * 3 + 2] > -.25) continue; const gap = m.positions[v * 3 + 2] - zAt(m.positions[v * 3], m.positions[v * 3 + 1]); if (Number.isFinite(gap) && (gap > .05 || gap < -.012)) continue; keep[v] = 1; thick[v] = Number.isFinite(gap) ? Math.min(.02, Math.max(.0035, gap * .8)) : .006; }
        // clean the outline: a vertex stays when most of its neighbours are in, and joins when most of them are
        for (let it = 0; it < 3; it++) { const nxt = keep.slice(); for (let v = 0; v < nv2; v++) { let a = 0, b = 0; for (const [u] of adj[v]) { b++; a += keep[u]; } if (keep[v] && a * 2 < b) nxt[v] = 0; else if (!keep[v] && a * 3 > b * 2 && N0[v * 3 + 2] < -.1) { nxt[v] = 1; thick[v] = .006; } } keep = nxt; }
        return patchBody(m, adj, keep, thick, [0, 0, -1], dijkstra, {round: .008}); };
      const lomW = weld(lom.positions, lom.indices, 1e-6), sacS = patchOf(meshes.get('Stomach')), sacO = patchOf(lomW);
      meshes.set('Lesser sac (omental bursa)', taubin(merge([sacS, sacO]), 14));
      report.lesserSac = {stomach: sacS.indices.length / 3, omentum: sacO.indices.length / 3}; }
    // (2) retroperitoneal space: a soft hull round the organs behind the peritoneum (kidneys, adrenal glands, pancreas, duodenum, aorta and vena cava) from the diaphragm to the pelvic brim
    { const front = fillGrid(sp, zGrid(sp, retro, 'max'), 5).map(z => z + .004), back = fillGrid(sp, zGrid(sp, retro, 'min'), 5).map(z => z - .004);
      meshes.set('Retroperitoneal space', taubin(spaceBody({...sp, front, back}, {round: .012, passes: 4, maskPasses: 5}), 16));
      report.retro = {cells: front.filter(Number.isFinite).length}; }
    // (3) peritoneal cavity: the space inside the peritoneum, in front of the retroperitoneum and behind the abdominal wall, holding the intraperitoneal organs, from the underside of
    // the diaphragm to the pelvic pouches. Front = in front of the intraperitoneal organs and omentum (the inner surface of the wall); back = the front of the retroperitoneal hull.
    { const intra = [...vs('Liver'), ...vs('Stomach'), ...vs('Spleen'), ...vs('Colon'), ...vs('Jejunum'), ...vs('Ileum'), ...vs('Rectum'), ...verticesOf(meshes.get('Greater omentum'))];
      const rFront = fillGrid(sp, zGrid(sp, retro, 'max'), 5), iFront = fillGrid(sp, zGrid(sp, intra, 'max'), 3), iBack = fillGrid(sp, zGrid(sp, intra, 'min'), 3);
      const front = iFront.map(z => z + .006), back = iBack.map((z, c) => Number.isFinite(rFront[c]) ? Math.max(z, rFront[c] + .004 > iFront[c] ? z : rFront[c] + .004) : z - .004);
      meshes.set('Peritoneal cavity', taubin(spaceBody({...sp, front, back}, {round: .014, passes: 4, maskPasses: 5}), 16));
      report.cavity = {cells: front.filter(Number.isFinite).length}; }
  }

  for (const k of ['Gallbladder', 'Common hepatic duct']) meshes.delete(k);   // used for the shapes only
  for (const [key, m] of meshes) writer.addMesh(key, m.positions, m.indices);
  { const me = pk.Mesentery, mp = writer.addMesh('Mesentery', me.positions, me.indices, {}); mp.triLine = writer.addBytes(me.line); }
  return {stats: {...report, attach: attach.length, lesser: lower.length, rim: +(Math.max(...rimR) * 1e3).toFixed(1), foramenGap: +(gap * 1e3).toFixed(1)}};
}
