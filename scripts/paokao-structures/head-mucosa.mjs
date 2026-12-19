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
  const add1 = (name, zh, geometry, c, refs = [], kind = 'sheath') => out.push({name, zh, system: 'connective', kind, cap: 1e9, geometry: [orient(geometry)], card: c, refs});

  // ---- soft palate: grid in (x, z), thickness along y
  {
    const sp = {x0: -.020, y0: -.008, h: .0007, nx: 58, ny: 62}, N = sp.nx * sp.ny, front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) {
      const x = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h, ax = Math.abs(x);
      const u = Math.min(1, Math.max(0, (ax - .0045) / (PALATE.halfW - .0045))), zb = ax < .0045 ? PALATE.zUvula : lerp(PALATE.zb, PALATE.zb + .004, Math.sin(u * Math.PI / 2) ** 2);   // free edge: the uvula in the middle, curving forward into the arches at the sides
      if (ax > PALATE.halfW - .0045 && z > PALATE.zf - .0045 && Math.hypot(ax - (PALATE.halfW - .0045), z - (PALATE.zf - .0045)) > .0045) continue;   // rounded front corners
      if (ax > PALATE.halfW || z > PALATE.zf || z < zb) continue;
      // a vault, not a flat plate: the middle stays up and the sides droop towards the arches (3 mm over the half width), 7 mm thick in front, thinner behind, and the uvula hangs below the free edge
      const taper = (PALATE.zf - z) / (PALATE.zf - PALATE.zUvula); const zc = .0145, wz = z >= zc ? PALATE.halfW : PALATE.halfW * Math.sqrt(Math.max(0, 1 - ((zc - z) / (zc - PALATE.zUvula - .002)) ** 2)); if (ax > wz) continue;   // full width in front, rounded off behind
      const yc = palateY(z) - .003 * (ax / PALATE.halfW) ** 2, uv = ax < .0045 && z < .006 ? (1 - ax / .0045) * .0022 : 0, half = lerp(.0036, .0027, taper) + uv;
      front[j * sp.nx + i] = yc + half - uv * .5; back[j * sp.nx + i] = yc - half - uv * .5;
    }
    const b = spaceBody({...sp, front, back}, {round: .007, passes: 4});
    add1('Soft palate', '軟顎', taubin(swapYZ(b), 12), card(
      ['The back, movable part of the palate: it continues backwards from the hard palate (the palatine bones) and ends in a free edge with the uvula in the middle; its sides run down into the palatoglossal and palatopharyngeal arches', '口蓋後方、可活動的部分：由硬顎（顎骨）向後延續，後緣游離，正中是懸雍垂；兩側向下連到顎舌弓與顎咽弓'],
      ['It is a fold of mucous membrane that holds a sheet of fibrous tissue (the palatine aponeurosis) and the muscles of the palate (levator and tensor veli palatini, palatoglossus, palatopharyngeus, musculus uvulae); it hangs between the nasopharynx above and the oropharynx below. Drawn here as a schematic plate about 6 mm thick', '是一片黏膜皺襞，內含纖維性的顎腱膜與顎肌（提顎帆肌、張顎帆肌、顎舌肌、顎咽肌、懸雍垂肌）；介於上方的鼻咽與下方的口咽之間。這裡畫成約 6 mm 厚的示意板'],
      ['On swallowing it is raised by the levator veli palatini and tensed by the tensor veli palatini and shuts the nasopharynx; it is supplied by the greater and lesser palatine nerves, the pharyngeal plexus and the ascending palatine and the greater and lesser palatine arteries', '吞嚥時由提顎帆肌抬高、張顎帆肌拉緊，關閉鼻咽；感覺由大、小顎神經與咽叢供應，血液來自升顎動脈與大、小顎動脈']));
  }

  // ---- fauces: between the free edge of the soft palate and the back of the tongue
  {
    const zs = range(.016, .030, 8), tongueTop = z => { const h = U.rayHit('Tongue', [0, 1.57, z], [0, -1, 0]); return h ? h.point[1] : 1.53; };
    const th = z => lerp(.0036, .0027, (PALATE.zf - z) / (PALATE.zf - PALATE.zUvula)), ceil = z => palateY(z) - th(z) - .0006, floor = z => tongueTop(z) + .0006;
    const bones = ['Tongue', 'Right palatopharyngeus', 'Left palatopharyngeus', 'Right palatine bone', 'Left palatine bone'];
    // the fauces is an opening: its wall is a ring 4 mm thick round the opening that was measured (palate above, tongue below, the arches at the sides); the middle is left open
    const opts = {rmax: .02, inset: .0006, M: 28, open: true, capFn: (z, th2) => Math.max(.0015, Math.abs(Math.sin(th2)) < .3 ? .016 : (ceil(z) - floor(z)) / 2)};
    const inner = tube(U, bones, zs, 'z', z => [0, (ceil(z) + floor(z)) / 2], opts), outer = tube(U, bones, zs, 'z', z => [0, (ceil(z) + floor(z)) / 2], {...opts, grow: .004});
    const nI = inner.positions.length / 3, Mm = inner.M, Kk = inner.K, ip = Array.from(inner.indices), op = Array.from(outer.indices), idx2 = [...op];
    for (let t = 0; t < ip.length; t += 3) idx2.push(nI + ip[t], nI + ip[t + 2], nI + ip[t + 1]);   // inner wall faces the opening
    for (const [k, flip] of [[0, true], [Kk - 1, false]]) for (let j = 0; j < Mm; j++) { const a = k * Mm + j, b = k * Mm + (j + 1) % Mm, A = nI + a, B = nI + b; if (flip) idx2.push(a, b, A, b, B, A); else idx2.push(a, A, b, b, A, B); }   // the two end rings
    const g = {positions: Float32Array.from([...outer.positions, ...inner.positions]), indices: Uint32Array.from(idx2)};
    add1('Fauces', '咽門', taubin(g, 6), card(
      ['The opening between the mouth and the oropharynx: bounded above by the soft palate and the uvula, below by the back of the tongue (the root of the tongue), and at the sides by the palatoglossal arches (the front pillars) and the palatopharyngeal arches (the back pillars)', '口腔通往口咽的開口：上界是軟顎與懸雍垂，下界是舌背後部（舌根），兩側是顎舌弓（前柱）與顎咽弓（後柱）'],
      ['The palatine tonsil lies in the recess between the two arches on each side. Drawn here as a schematic ring 4 mm thick round the opening between the free edge of the soft palate and the tongue, about 14 mm deep, with the opening itself left empty', '兩側顎舌弓與顎咽弓之間的凹處是顎扁桃。這裡畫成圍在軟顎游離緣與舌背之間開口外圍、厚約 4 mm 的示意環，深約 14 mm，開口本身留空'],
      ['The tongue, the soft palate and the pharyngeal wall close it in swallowing; the nerves are the glossopharyngeal (taste and sensation of the back of the tongue and the tonsil) and the lesser palatine nerves, the blood comes from the tonsillar branch of the facial artery and the ascending pharyngeal and lingual arteries', '吞嚥時由舌、軟顎與咽壁把它封閉；感覺由舌咽神經（舌後部與扁桃的味覺與感覺）與小顎神經供應，血液來自顏面動脈的扁桃支、升咽動脈與舌動脈']));
  }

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

  // ---- laryngeal inlet: loft along y from the notch between the arytenoids up to the rim
  {
    const bones = ['Epiglottis', 'Right aryepiglotticus', 'Left aryepiglotticus', 'Right arytenoid cartilage', 'Left arytenoid cartilage', 'Right corniculate cartilage', 'Left corniculate cartilage', 'Right cuneiform cartilage', 'Left cuneiform cartilage'];
    const ys = range(1.497, 1.513, 8), g = tube(U, bones, ys, 'y', () => [0, .004], {rmax: .01, inset: .0006, M: 24, capFn: (y, th) => .0032});
    add1('Laryngeal inlet', '喉口', taubin(g, 6), card(
      ['The opening of the larynx into the pharynx: bounded in front by the epiglottis, at the sides by the aryepiglottic folds, and behind by the arytenoid cartilages with the interarytenoid notch', '喉通往咽的開口：前界是會厭，兩側是杓會厭襞，後界是杓狀軟骨與杓間切跡'],
      ['It slopes down and backwards and faces up and backwards into the laryngopharynx; below it lies the vestibule of the larynx. Drawn here as a schematic solid about 16 mm high that fills the opening and the top of the vestibule', '開口斜向後下，朝上後方通向喉咽；其下是喉前庭。這裡畫成約 16 mm 高、填滿開口與喉前庭上部的示意立體'],
      ['It is closed in swallowing by the epiglottis folding back and the aryepiglottic folds drawing together, which keeps food out of the airway; the mucous membrane is supplied by the internal laryngeal nerve (vagus) and the superior laryngeal artery', '吞嚥時會厭向後摺下、杓會厭襞互相靠攏而關閉，使食物不入氣道；黏膜由內喉神經（迷走神經）與上喉動脈供應']));
  }

  // ---- piriform recesses: pockets beside the inlet, between the thyroid cartilage and the aryepiglottic fold
  for (const S of SIDES) {
    const bones = ['Thyroid cartilage', `${S.w} thyrohyoid membrane`, `${S.w} lateral thyrohyoid ligament`, `${S.w} aryepiglotticus`, `${S.w} arytenoid cartilage`, `${S.w} inferior pharyngeal constrictor`, `${S.w} middle pharyngeal constrictor`, 'Cricoid cartilage', 'Hyoid bone', `${S.w} thyro-arytenoid`, `${S.w} oblique arytenoid`];
    const g = tube(U, bones, range(1.480, 1.505, 9), 'y', () => [S.sx * .0105, -.0035], {rmax: .01, inset: .0005, M: 24, capFn: () => .0012});
    add1(`${S.w} piriform recess`, `${S.zh}梨狀隱窩`, taubin(g, 6), card(
      ['The small pocket of the laryngopharynx on each side of the laryngeal inlet: its medial wall is the aryepiglottic fold, its lateral wall the thyroid cartilage and the thyrohyoid membrane', '喉咽在喉口兩側的小凹袋：內側壁是杓會厭襞，外側壁是甲狀軟骨與甲狀舌骨膜'],
      ['It runs down from the level of the hyoid bone to the lower border of the cricoid cartilage, where the pharynx becomes the oesophagus; the internal laryngeal nerve lies just under its mucous membrane. Drawn here as a schematic pocket about 25 mm high that fills the space between those walls', '由舌骨高度往下到環狀軟骨下緣，在此咽移行成食道；內喉神經緊貼在它的黏膜下。這裡畫成約 25 mm 高、填滿兩側壁之間空間的示意凹袋'],
      ['Food and fluid pass down through it to the oesophagus in swallowing; a swallowed fish bone can lodge here and injure the internal laryngeal nerve', '吞嚥時食物與液體由此向下進入食道；誤吞的魚刺可能卡在這裡並傷到內喉神經']));
  }

  // ---- nasal septum: the plane x = 0 where the vomer, the perpendicular plate of the ethmoid and the septal cartilage are
  {
    const sp = {x0: 1.553, y0: .004, h: .001, nx: 62, ny: 100}, N = sp.nx * sp.ny, mask = new Uint8Array(N);   // grid in (y, z)
    for (const name of ['Vomer', 'Ethmoid', 'Septal nasal cartilage']) { const m = U.mesh(name), P = m.positions, I = m.indices;
      for (let t = 0; t < I.length; t += 3) { const v = [0, 1, 2].map(k => [P[I[t + k] * 3], P[I[t + k] * 3 + 1], P[I[t + k] * 3 + 2]]); if (v.every(p => Math.abs(p[0]) > .0042)) continue;
        const L = Math.max(...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => len(sub(v[a], v[b])))), n = Math.max(2, Math.ceil(L / (sp.h / 2)));
        for (let a = 0; a <= n; a++) for (let b = 0; b <= n - a; b++) { const q = [0, 1, 2].map(k => (v[0][k] * a + v[1][k] * b + v[2][k] * (n - a - b)) / n); if (Math.abs(q[0]) > .0042) continue;
          const i = Math.round((q[1] - sp.x0) / sp.h), j = Math.round((q[2] - sp.y0) / sp.h); if (i >= 0 && i < sp.nx && j >= 0 && j < sp.ny) mask[j * sp.nx + i] = 1; } } }
    for (let p = 0; p < 2; p++) { const m2 = mask.slice(); for (let j = 1; j < sp.ny - 1; j++) for (let i = 1; i < sp.nx - 1; i++) { if (mask[j * sp.nx + i]) continue; let s = 0; for (const [a, b] of [[i - 1, j], [i + 1, j], [i, j - 1], [i, j + 1]]) s += mask[b * sp.nx + a]; if (s >= 3) m2[j * sp.nx + i] = 1; } mask.set(m2); }
    // the plates of the model do not quite touch (the septal cartilage ends short of the ethmoid and the vomer): close the gaps that are less than 4 cm along z
    for (let i = 0; i < sp.nx; i++) { let last = -1; for (let j = 0; j < sp.ny; j++) if (mask[j * sp.nx + i]) { if (last >= 0 && j - last > 1 && j - last <= 40) for (let q = last + 1; q < j; q++) mask[q * sp.nx + i] = 1; last = j; } }
    for (let j = 0; j < sp.ny; j++) { let last = -1; for (let i = 0; i < sp.nx; i++) if (mask[j * sp.nx + i]) { if (last >= 0 && i - last > 1 && i - last <= 8) for (let q = last + 1; q < i; q++) mask[j * sp.nx + q] = 1; last = i; } }
    const front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN); for (let c = 0; c < N; c++) if (mask[c]) { front[c] = .0012; back[c] = -.0012; }
    const b = spaceBody({...sp, front, back}, {round: .003, passes: 2, minThick: .001});
    add1('Nasal septum', '鼻中隔', taubin(cyc(b), 5), card(
      ['The midline partition that divides the nasal cavity in two: the perpendicular plate of the ethmoid above and behind, the vomer behind and below, and the septal cartilage in front', '把鼻腔分成左右兩半的正中隔板：後上方是篩骨垂直板，後下方是犁骨，前方是鼻中隔軟骨'],
      ['The cartilage continues forward to the tip of the nose and the membranous septum between the nostrils; the bony part rests below on the nasal crest of the maxilla and the palatine bone. Drawn here as a schematic plate 2.4 mm thick that follows the three pieces', '軟骨向前延伸到鼻尖與兩鼻孔之間的膜性鼻中隔；骨性部分下方接在上頜骨與顎骨的鼻嵴上。這裡畫成貼著三塊構造、厚約 2.4 mm 的示意板'],
      ['It is covered by mucous membrane; the front lower part (Little area) is a common site of nosebleeds because the anterior ethmoidal, sphenopalatine, greater palatine and superior labial arteries meet there; the nasopalatine nerve runs obliquely down it', '表面覆有黏膜；前下方（Little 區）是常見的鼻出血處，因為篩前動脈、蝶顎動脈、大顎動脈與上唇動脈在此會合；鼻顎神經斜行向下經過']));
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

  // ---- oral vestibule: the inner face of the lips
  {
    // the inner face of the lips (the lining that bounds the vestibule in front), read in polar coordinates round the middle of the dental arch: for each direction (angle th) and height y, a ray from the
    // arch finds the inner face of the lip (radius rL); the layer is 2 mm thick and lies just inside that face. A grid in (arc length, height) is made into a rounded solid and wrapped round the arch.
    const R0 = .04, C = [0, .045], sp = {x0: -.075, y0: 1.522, h: .0008, nx: 190, ny: 32}, N = sp.nx * sp.ny, front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) { const th = (sp.x0 + i * sp.h) / R0, y = sp.y0 + j * sp.h, o = [C[0], y, C[1]], h = U.rayHit('Lip', o, [Math.sin(th), 0, Math.cos(th)]);
      if (!h || len(sub(h.point, o)) > .06) continue; const r = len(sub(h.point, o)); front[j * sp.nx + i] = r - .0004; back[j * sp.nx + i] = r - .0024; }
    const vb = spaceBody({...sp, front, back}, {round: .003, passes: 3, minThick: .0012}), VP = Float32Array.from(vb.positions);
    for (let k = 0; k < VP.length; k += 3) { const th = VP[k] / R0, y = VP[k + 1], r = VP[k + 2]; VP[k] = C[0] + r * Math.sin(th); VP[k + 1] = y; VP[k + 2] = C[1] + r * Math.cos(th); }
    const g = {positions: VP, indices: vb.indices};
    add1('Oral vestibule', '口腔前庭', taubin(g, 6), card(
      ['The slit-like space of the mouth between the teeth and gums inside and the lips and cheeks outside; it continues into the oral cavity proper behind the last molar', '口腔中位於內側牙齒與牙齦、外側唇與頰之間的裂隙狀空間；在最後一顆臼齒後方與固有口腔相通'],
      ['The mucous membrane turns from the lips and cheeks onto the gums in the vestibular fornices; the duct of the parotid gland opens opposite the second upper molar. Drawn here as a schematic layer about 2 mm thick on the inner face of the lips, which is the front wall of the vestibule', '黏膜由唇與頰轉折到牙齦處形成前庭穹窿；腮腺管開口在上顎第二大臼齒對面。這裡畫成貼在唇內面、厚約 2 mm 的示意層（前庭的前壁）'],
      ['The sensation of the lips and cheeks is carried by the infraorbital, mental and buccal nerves (trigeminal); the blood comes from the labial branches of the facial artery and the buccal and alveolar arteries', '唇與頰的感覺由眶下神經、頦神經與頰神經（三叉神經）傳遞；血液來自顏面動脈的唇支及頰動脈、齒槽動脈']));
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
  // the soft palate, the fauces and the laryngeal inlet are special spaces (app/mj-spaces.ts): their body only places the space and is never drawn; the real structures that bound them are shown
  for (const o of out) if (['Soft palate', 'Fauces', 'Laryngeal inlet'].includes(o.name)) o.kind = 'space';
  return out;
}
