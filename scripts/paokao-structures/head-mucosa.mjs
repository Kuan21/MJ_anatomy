// Mucosal surfaces and spaces of the mouth, nose, pharynx and larynx (schematic, 2026-12): the soft palate, the fauces, the palatopharyngeal arches, the laryngeal inlet, the aryepiglottic folds, the piriform
// recesses, the nasal septum, the external nose, the oral vestibule and the foramen cecum. Same storage as head-spaces.mjs (kind 'sheath': a translucent solid, drawn while it is picked).
// Every position comes from the meshes of the model (metres; x is the patient's left, y up, z forward), measured on slices of the model; nothing is moved:
//   - soft palate: a rounded plate between the back edge of the hard palate (the palatine bones, z = 0.031) and the free edge with the uvula (z = -0.003), 5.6 mm thick (9 mm at the uvula), sloping down
//     as it goes back (its upper face meets the palatine bones at y = 1.556), 35 mm wide, so it lies under the palatine bones and between the tonsillar folds;
//   - fauces: a loft of small star slices along z between the free edge of the soft palate (above) and the back of the tongue (below), measured with rays against the tongue, the lingual tonsil, the palatine
//     tonsils and the palatopharyngeus; a ray that meets nothing stops at the soft palate or at 3 mm;
//   - palatopharyngeal arch, aryepiglottic fold, foramen cecum: thin layers drawn on the surface of the structure that raises the fold (the palatopharyngeus, the aryepiglotticus, the tongue), like the
//     surface marks of the bones: the inner face is 0.4-0.6 mm inside the muscle, so nothing coincides with it;
//   - laryngeal inlet and piriform recess: lofts along y of small star slices (rays in the x-z plane) from a centre measured on the larynx, against the epiglottis, the aryepiglottic muscles and the
//     arytenoid, corniculate and cuneiform cartilages (inlet) or against the thyroid cartilage, the thyrohyoid membrane, the aryepiglottic muscle and the pharyngeal constrictors (recess);
//   - nasal septum: the part of the plane x = 0 that is filled by the vomer, the perpendicular plate of the ethmoid and the septal cartilage, as a 2.4 mm plate (the plates themselves are thinner);
//   - external nose: the surface of the nasal bones and the nasal cartilages facing the front and the sides, thickened outwards by 3.5 mm (the skin and the soft tissue over them);
//   - oral vestibule: the inner face of the lips (faces that look into the mouth from the middle of the dental arch) as a 2 mm layer, the lining that bounds the cleft between the lips and the gums in front; a layer on the gums stretched in the head poses and coincided with the orbicularis oris (scripts/check-stability.mjs).
import {sub, add, mul, len, dot, cross, unit} from '../lib/paokao-util.mjs';
import {spaceBody} from '../lib/organ-space.mjs';
import {taubin, orient, surfaceBody} from './head-spaces.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const card = (origin, course, supply) => ({origin, course, supply});
const lerp = (a, b, t) => a + (b - a) * t;

/** Loft of small star slices along an axis: 'z' (rings in the x-y plane) or 'y' (rings in the x-z plane). centre(t) = [u, v]; capFn(t, th) is the radius where a ray meets nothing. */
function tube(U, bones, ts, axis, centre, {capFn = () => .003, rmax = .012, inset = .0005, M = 28, ends = .4, grow = 0, open = false} = {}) {
  const pos = [], idx = [], rings = [];
  const at = (u, v, t) => axis === 'z' ? [u, v, t] : [u, t, v], dir = th => axis === 'z' ? [Math.cos(th), Math.sin(th), 0] : [Math.cos(th), 0, Math.sin(th)];
  for (const t of ts) { const [u, v] = centre(t), ring = [], o = at(u, v, t);
    for (let j = 0; j < M; j++) { const th = 2 * Math.PI * j / M; let best = Infinity;
      for (const b of bones) { const h = U.rayHit(b, o, dir(th)); if (h) { const d = len(sub(h.point, o)); if (d < best) best = d; } }
      ring.push(Number.isFinite(best) && best <= rmax ? Math.max(.0008, best - inset) : capFn(t, th)); }
    rings.push({u, v, t, ring}); }
  for (let p = 0; p < 2; p++) { const old = rings.map(r => r.ring.slice()); rings.forEach((r, k) => { r.ring = r.ring.map((x, j) => (old[k][j] * 2 + old[k][(j + 1) % M] + old[k][(j + M - 1) % M] + (old[k - 1]?.[j] ?? old[k][j]) + (old[k + 1]?.[j] ?? old[k][j])) / 6); }); }
  rings.forEach((r, k) => { const s = !open && (k === 0 || k === rings.length - 1) ? ends : 1; r.ring.forEach((x, j) => { const th = 2 * Math.PI * j / M; pos.push(...at(r.u + Math.cos(th) * (x * s + grow), r.v + Math.sin(th) * (x * s + grow), r.t)); }); });
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M, c = (k + 1) * M + j, d = (k + 1) * M + (j + 1) % M; idx.push(a, c, b, b, c, d); }
  for (const [k, flip] of [[0, true], [rings.length - 1, false]]) { const ci = pos.length / 3; pos.push(...at(rings[k].u, rings[k].v, rings[k].t)); for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

/** Rounded tube round the long axis of a thin structure (principal axis of its vertices): ring radius = spread of the vertices in each slab + `pad`; the tube is closed with rounded ends. */
function tubeAlong(U, name, {pad = .0008, minR = .0016, K = 12, M = 14, scale = 1.15, keep = () => true} = {}) {
  const m0 = typeof name === 'string' ? U.mesh(name) : name, sel = []; for (let i = 0; i < m0.positions.length / 3; i++) if (keep([m0.positions[i * 3], m0.positions[i * 3 + 1], m0.positions[i * 3 + 2]])) sel.push(i);
  const P = new Float32Array(sel.length * 3); sel.forEach((v, i) => { for (let k = 0; k < 3; k++) P[i * 3 + k] = m0.positions[v * 3 + k]; }); const n = sel.length; let c = [0, 0, 0]; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n;
  // principal axis by power iteration on the covariance matrix
  const C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) { const d = [0, 1, 2].map(k => P[i * 3 + k] - c[k]); for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += d[a] * d[b] / n; }
  let ax = [0, 1, 0]; for (let it = 0; it < 40; it++) { const v = [0, 1, 2].map(a => C[a][0] * ax[0] + C[a][1] * ax[1] + C[a][2] * ax[2]), l = Math.hypot(...v) || 1; ax = v.map(x => x / l); }
  const up = Math.abs(ax[1]) < .9 ? [0, 1, 0] : [1, 0, 0], e1 = unit(cross(ax, up)), e2 = unit(cross(ax, e1));
  const t = Array.from({length: n}, (_, i) => dot([0, 1, 2].map(k => P[i * 3 + k] - c[k]), ax)), t0 = Math.min(...t), t1 = Math.max(...t), pos = [], idx = [], rings = [];
  for (let k = 0; k < K; k++) { const a = lerp(t0, t1, k / (K - 1)), w = (t1 - t0) / (K - 1) * .9; let cc = [0, 0, 0], cnt = 0; const sps = [];
    for (let i = 0; i < n; i++) if (Math.abs(t[i] - a) <= w) { for (let q = 0; q < 3; q++) cc[q] += P[i * 3 + q]; cnt++; }
    if (!cnt) continue; cc = cc.map(x => x / cnt); for (let i = 0; i < n; i++) if (Math.abs(t[i] - a) <= w) { const d = [0, 1, 2].map(q => P[i * 3 + q] - cc[q]); sps.push(Math.hypot(...d.map((x, q) => x - ax[q] * dot(d, ax)))); }
    sps.sort((x, y) => x - y); const spread = sps[Math.floor(sps.length * .85)] || 0;
    rings.push({cc, r: Math.max(minR, spread * scale + pad) * (k === 0 || k === K - 1 ? .55 : 1)}); }
  rings.forEach(r => { for (let j = 0; j < M; j++) { const th = 2 * Math.PI * j / M; pos.push(...[0, 1, 2].map(q => r.cc[q] + (e1[q] * Math.cos(th) + e2[q] * Math.sin(th)) * r.r)); } });
  for (let k = 0; k + 1 < rings.length; k++) for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M, c2 = (k + 1) * M + j, d = (k + 1) * M + (j + 1) % M; idx.push(a, c2, b, b, c2, d); }
  for (const [k, flip] of [[0, true], [rings.length - 1, false]]) { const ci = pos.length / 3; pos.push(...rings[k].cc); for (let j = 0; j < M; j++) { const a = k * M + j, b = k * M + (j + 1) % M; if (flip) idx.push(ci, b, a); else idx.push(ci, a, b); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}
const range = (a, b, n) => Array.from({length: n}, (_, i) => a + (b - a) * i / (n - 1));
const swapYZ = m => { const P = Float32Array.from(m.positions); for (let k = 0; k < P.length; k += 3) { const t = P[k + 1]; P[k + 1] = P[k + 2]; P[k + 2] = t; } return {positions: P, indices: m.indices}; };
const cyc = m => { const P = Float32Array.from(m.positions); for (let k = 0; k < P.length; k += 3) { const a = P[k], b = P[k + 1], c = P[k + 2]; P[k] = c; P[k + 1] = a; P[k + 2] = b; } return {positions: P, indices: m.indices}; };
const swapXZ = m => { const P = Float32Array.from(m.positions); for (let k = 0; k < P.length; k += 3) { const t = P[k]; P[k] = P[k + 2]; P[k + 2] = t; } return {positions: P, indices: m.indices}; };

// ---- measured constants (see the header)
export const PALATE = {zf: .0315, zb: .002, zUvula: -.003, halfW: .0175, yTopFront: 1.5565, drop: .0048, half: .0028, halfUvula: .0045};
/** Centre height of the soft palate at depth z. */
export const palateY = z => lerp(PALATE.yTopFront - PALATE.half, PALATE.yTopFront - PALATE.half - PALATE.drop, Math.min(1, Math.max(0, (PALATE.zf - z) / (PALATE.zf - PALATE.zUvula))));

export default function headMucosa(U, built = []) {
  const out = [];
  const add1 = (name, zh, geometry, c, refs = []) => out.push({name, zh, system: 'connective', kind: 'sheath', cap: 1e9, geometry: [orient(geometry)], card: c, refs});

  // ---- palatopharyngeal arches and aryepiglottic folds: layers on the muscles
  for (const S of SIDES) {
    const g = tubeAlong(U, `${S.w} palatopharyngeus`, {pad: .001, minR: .0022, K: 14, M: 16, scale: .8, keep: p => p[1] > 1.505});
    add1(`${S.w} palatopharyngeal arch`, `${S.zh}顎咽弓`, taubin(g, 6), card(
      ['The back pillar of the fauces: a fold of mucous membrane raised by the palatopharyngeus that runs from the soft palate down the side wall of the pharynx to the thyroid cartilage', '咽門的後柱：由顎咽肌隆起的黏膜皺襞，從軟顎沿咽側壁向下到甲狀軟骨'],
      ['It lies behind the palatine tonsil and the palatoglossal arch; the muscle inside it raises the pharynx and the larynx and narrows the isthmus. Drawn here as a schematic rounded ridge round the palatopharyngeus, from the soft palate down to about the level of the hyoid bone', '位於顎扁桃與顎舌弓之後；其中的肌肉可提高咽與喉並縮窄咽門。這裡畫成包住顎咽肌上部的圓柱狀示意隆起，從軟顎一直畫到約舌骨高度'],
      ['Motor supply from the pharyngeal plexus (vagus and glossopharyngeal nerves), sensation from the glossopharyngeal nerve; the blood comes from the ascending palatine, the ascending pharyngeal and the lesser palatine arteries', '運動由咽叢（迷走神經與舌咽神經）供應，感覺由舌咽神經供應；血液來自升顎動脈、升咽動脈與小顎動脈']));
    const f = tubeAlong(U, `${S.w} aryepiglotticus`, {pad: .0009, minR: .0019});
    add1(`${S.w} aryepiglottic fold`, `${S.zh}杓會厭襞`, taubin(f, 6), card(
      ['The fold of mucous membrane that runs from the side of the epiglottis to the arytenoid cartilage on each side; it is the side wall of the laryngeal inlet', '由會厭側緣連到杓狀軟骨的黏膜皺襞，是喉口的側壁'],
      ['It covers the aryepiglotticus muscle and the cuneiform and corniculate cartilages (their small elevations appear on its edge); lateral to it lies the piriform recess. Drawn here as a schematic rounded band round the aryepiglotticus, about 4 mm across', '覆蓋杓會厭肌及楔狀軟骨、小角軟骨（它們在皺襞邊緣形成小隆起）；外側是梨狀隱窩。這裡畫成包住杓會厭肌、寬約 4 mm 的圓柱狀示意帶'],
      ['Sensation from the internal laryngeal nerve (vagus); the blood comes from the superior laryngeal artery. It helps to close the inlet in swallowing so that food passes to the side into the piriform recesses', '感覺由內喉神經（迷走神經）供應；血液來自上喉動脈。吞嚥時協助關閉喉口，使食物從兩側流入梨狀隱窩']));
  }

  // ---- palatoglossal arches: the front pillar of the fauces, a ridge round the palatoglossus (a schematic muscle built earlier in the same run, from the soft palate down to the side of the tongue root)
  for (const S of SIDES) {
    const pg = built.find(b => b.name === `${S.w} palatoglossus`); if (!pg) continue;
    const g = tubeAlong(U, pg.geometry[0], {pad: .001, minR: .002, K: 10, M: 16, scale: .9});
    add1(`${S.w} palatoglossal arch`, `${S.zh}顎舌弓`, taubin(g, 6), card(
      ['The front pillar of the fauces: a fold of mucous membrane raised by the palatoglossus that runs from the soft palate down and outward to the side of the tongue', '咽門的前柱：由顎舌肌隆起的黏膜皺襞，從軟顎向下、向外連到舌側'],
      ['It lies in front of the palatine tonsil and the palatopharyngeal arch and forms the lateral boundary between the mouth and the oropharynx; the muscle inside it raises the root of the tongue and narrows the isthmus. Drawn here as a schematic rounded ridge round the palatoglossus', '位於顎扁桃與顎咽弓之前，是口腔與口咽之間的外側界；其中的肌肉可抬高舌根並縮窄咽門。這裡畫成包住顎舌肌的圓柱狀示意隆起'],
      ['Motor supply from the pharyngeal plexus (vagus nerve), sensation from the glossopharyngeal nerve; the blood comes from the ascending palatine, the tonsillar branch of the facial artery and the dorsal lingual arteries', '運動由咽叢（迷走神經）供應，感覺由舌咽神經供應；血液來自升顎動脈、顏面動脈的扁桃支與舌背動脈']));
  }

  // ---- external nose: nasal bones and cartilages, thickened outwards
  {
    const bones = ['Right nasal bone', 'Left nasal bone', 'Right lateral nasal cartilage', 'Left lateral nasal cartilage', 'Septal nasal cartilage', 'Right major alar cartilage', 'Left major alar cartilage'];
    // rings in the x-z plane at each height, round the middle of the frame; a ray from there meets the frame, and the solid goes 3 mm beyond it (skin and soft tissue)
    const mids = y => { let sz = 0, n = 0; for (const b of bones) { const m = U.mesh(b); for (let i = 0; i < m.positions.length; i += 3) if (Math.abs(m.positions[i + 1] - y) < .003) { sz += m.positions[i + 2]; n++; } } return n ? sz / n : .085; };
    const g = tube(U, bones.filter(b => b !== 'Septal nasal cartilage'), range(1.5575, 1.6105, 11), 'y', y => [0, mids(y)], {rmax: .03, inset: -.0032, M: 28, capFn: () => .007, ends: .5});
    add1('External portion of nose', '外鼻部', taubin(g, 6), card(
      ['The part of the nose that stands out from the face: the root and the bridge are supported by the nasal bones, the sides and the tip by the lateral nasal, septal and major alar cartilages', '突出於臉部的鼻：鼻根與鼻背由鼻骨支撐，鼻側與鼻尖由外側鼻軟骨、鼻中隔軟骨與大翼軟骨支撐'],
      ['The skin over the bones is thin and loose, over the cartilages thicker and rich in sebaceous glands; the nostrils open at the base. Drawn here as a schematic solid that stands about 3 mm proud of the bones and cartilages', '骨性部分的皮膚薄而鬆，軟骨部分的皮膚較厚、皮脂腺豐富；鼻孔開口在底部。這裡畫成比骨與軟骨表面高出約 3 mm 的示意立體'],
      ['The muscles are the nasalis, procerus and depressor septi (facial nerve); the skin is supplied by the infraorbital and the external nasal nerve (trigeminal), the blood comes from the facial and the ophthalmic arteries (dorsal nasal artery)', '肌肉有鼻肌、降眉間肌與降鼻中隔肌（顏面神經）；皮膚由眶下神經與外鼻神經（三叉神經）供應，血液來自顏面動脈與眼動脈（鼻背動脈）']));
  }

  // ---- foramen cecum: a small mark on the dorsum of the tongue, at the point of the terminal sulcus
  {
    const zc = .0315, sp = {x0: -.006, y0: zc - .006, h: .0004, nx: 31, ny: 31}, N = sp.nx * sp.ny, front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) { const x = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h; if (Math.hypot(x, z - zc) > .0045) continue;
      const h = U.rayHit('Tongue', [x, 1.57, z], [0, -1, 0]); if (h) { front[j * sp.nx + i] = h.point[1] + .0016; back[j * sp.nx + i] = h.point[1] - .0006; } }
    const g = swapYZ(spaceBody({...sp, front, back}, {round: .0025, passes: 2, minThick: .001}));
    add1('Foramen cecum', '盲孔', taubin(g, 3), card(
      ['A small pit on the dorsum of the tongue at the point of the V-shaped terminal sulcus, where the anterior two thirds and the posterior third of the tongue meet', '舌背上很小的凹陷，位於 V 形界溝的尖端，是舌前三分之二與後三分之一的交界'],
      ['It marks the place where the thyroid gland began as a down-growth from the floor of the pharynx; the lingual tonsil lies behind it and the circumvallate papillae along the arms of the sulcus in front. Drawn here as a schematic round mark about 9 mm across on the surface of the tongue', '它標示甲狀腺在胚胎期從咽底向下長出的起點；後方是舌扁桃，前方沿界溝兩臂排列輪廓乳頭。這裡畫成舌表面直徑約 9 mm 的圓形示意標記'],
      ['It can remain as a thyroglossal duct remnant: a cyst or a fistula in the midline of the neck between the tongue and the hyoid bone; the area is supplied by the glossopharyngeal nerve and the lingual artery', '可能殘留為甲狀舌管的遺跡：頸部正中舌與舌骨之間的囊腫或瘻管；此區由舌咽神經與舌動脈供應']));
  }
  return out;
}
