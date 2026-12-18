// The three parts of the pharynx, the nasal mucosa, the superior and middle nasal conchae and the four tonsils, which BodyParts3D does not have.
//  - Nasal mucosa, nasopharynx, oropharynx and laryngopharynx: the Z-Anatomy visceral model (CC BY-SA 4.0), vendored in scripts/data/zanatomy-head-neck.json.gz by
//    scripts/extract-zanatomy-headneck.mjs and registered to this atlas (the pharynx on the skull base, the cervical vertebrae, the mandible, the hyoid bone and the laryngeal
//    cartilages; the nasal mucosa on the bones round the nasal cavity, cut at the piriform aperture: APERTURE). Each is a thin closed wall (the mucosal lining). The model's oropharynx runs on forward as the lining
//    of the mouth, so only the part behind PHARYNX.ORO_FRONT (the level of the palatoglossal arches, about a third of the way forward along the tongue) is kept.
//  - Superior and middle nasal conchae: the medial surface of the ethmoid of this atlas, marked as regions of the bone (CONCHAE: distance from the midline and height; the
//    superior concha is the short upper plate of the back half of the labyrinth, the middle concha the long lower plate, just above the inferior nasal concha).
//  - Palatine, pharyngeal and tubal tonsils: small almond-shaped bodies (schematic) set on the inner surface of the pharyngeal wall where they lie (TONSILS: the point of the wall
//    reached from inside the lumen, and the semi-axes). The lingual tonsil is a region of the back third of the tongue of this atlas.
// The texts are written for this atlas; positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only, and the final check is the user's.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fieldPatch, sub, add, mul, unit, cross, len} from '../lib/paokao-util.mjs';
import {meshOf, ray} from '../lib/heart-geom.mjs';

const data = JSON.parse(gunzipSync(fs.readFileSync(new URL('../data/zanatomy-head-neck.json.gz', import.meta.url))));
const f32 = (s, T) => { const buf = Buffer.from(s, 'base64'); return new T(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)); };
const MODEL = ['The shape follows an open anatomical model of this structure, placed on the bones and cartilages of this atlas.', '形狀依開放解剖模型的對應構造，並對位到本圖譜的骨骼與軟骨。'];
const MM = .001;
/** Front limit of the oropharynx (m, along z: the posterior pharyngeal wall is near 0, the tip of the tongue near 0.068) and the lift of the cut lining. */
export const PHARYNX = {ORO_FRONT: .026, LIFT: .0001};
/** Middle and superior conchae on the ethmoid: |x| range (m) of the surface reached, height range and front limit (m); rays start FROM (m) off the midline, every STEP (m);
 * triangles within REACH (m) of a point reached make the patch. */
export const CONCHAE = {X: [.0022, .0047], MIDDLE_Y: [1.577, 1.593], MIDDLE_FRONT: .068, SUPERIOR_X: [.0022, .0065], SUPERIOR_Y: [1.594, 1.602], SUPERIOR_FRONT: .044,
  FROM: .0018, STEP: .0007, REACH: .0012, LIFT: .0004};
/** Tonsils: the wall is reached by a ray from `from` (m) along `dir`; the body is centred on the wall, `axes` = semi-axes (mm) along the wall (vertical, front-back) and across it. */
export const TONSILS = {
  palatine: {wall: 'Oropharynx', from: [0, 1.540, .017], dir: [1, 0, 0], axes: [10, 7, 4]},
  pharyngeal: {wall: 'Nasopharynx', from: [0, 1.578, .016], dir: [0, .55, -.84], axes: [6, 8, 2.5]},
  tubal: {wall: 'Nasopharynx', from: [0, 1.570, .016], dir: [1, 0, 0], axes: [4, 3, 1.6]},
  lingual: {front: .030, half: .014, LIFT: .0005},
};

const CARDS = {
  'Nasal mucosa': ['鼻黏膜', 'respiratory', {
    origin: ['Lines the whole nasal cavity, the septum and the lateral wall with its conchae and meatuses, and continues into the paranasal sinuses and the nasopharynx', '覆蓋整個鼻腔，包括鼻中隔與帶有鼻甲和鼻道的外側壁，並延續入副鼻竇與鼻咽'],
    course: ['Most of it is respiratory mucosa: ciliated epithelium with mucous glands over a thick venous plexus that warms and moistens the air (thickest on the conchae). The olfactory part is a small area in the roof, on the upper septum and the superior concha', '大部分為呼吸部：具纖毛上皮與黏液腺，其下有豐富靜脈叢，可加溫、加濕吸入的空氣（鼻甲處最厚）。嗅部只佔鼻腔頂部的一小區，位於鼻中隔上部與上鼻甲'],
    supply: ['Sphenopalatine, anterior and posterior ethmoidal, greater palatine and superior labial (septal branch) arteries; olfactory nerves for smell, branches of the ophthalmic and maxillary nerves for general sensation', '蝶顎動脈、前後篩動脈、顎大動脈與上唇動脈中隔支；嗅神經司嗅覺，眼神經與上頜神經的分支司一般感覺']}],
  Nasopharynx: ['鼻咽', 'respiratory', {
    origin: ['The upper part of the pharynx, behind the choanae and above the soft palate; its roof lies under the body of the sphenoid and the basilar part of the occipital bone', '咽的上部，位於鼻後孔之後、軟顎之上；頂部貼在蝶骨體與枕骨底部之下'],
    course: ['Stays open at all times as an airway. On each lateral wall the opening of the auditory tube is ringed above and behind by the torus tubarius, with the pharyngeal recess behind it; the pharyngeal tonsil lies in the roof and back wall. Below, it opens into the oropharynx through the pharyngeal isthmus, which the soft palate closes in swallowing', '作為氣道始終保持開放。兩側壁有耳咽管咽口，其上後方圍以咽鼓管圓枕，圓枕後方為咽隱窩；咽扁桃腺位於頂部與後壁。向下經咽峽通口咽，吞嚥時由軟顎關閉'],
    supply: ['Ascending pharyngeal artery and pharyngeal branches of the maxillary artery; sensation by the pharyngeal branch of the maxillary nerve', '咽升動脈與上頜動脈的咽支；感覺由上頜神經的咽支支配']}],
  Oropharynx: ['口咽', 'digestive', {
    origin: ['The middle part of the pharynx, from the soft palate down to the upper border of the epiglottis, behind the mouth', '咽的中部，由軟顎延至會厭上緣，位於口腔之後'],
    course: ['Opens forward into the mouth through the oropharyngeal isthmus between the palatoglossal arches; its front wall is the back third of the tongue with the valleculae. The palatine tonsil sits on each side wall between the palatoglossal and palatopharyngeal arches', '向前經兩側顎舌弓之間的咽峽通口腔；前壁為舌後三分之一與會厭谷。兩側壁在顎舌弓與顎咽弓之間各有一個顎扁桃'],
    supply: ['Tonsillar branch of the facial artery, ascending pharyngeal, ascending palatine and dorsal lingual arteries; sensation mainly by the glossopharyngeal nerve', '面動脈扁桃支、咽升動脈、升顎動脈與舌背動脈；感覺主要由舌咽神經支配']}],
  Laryngopharynx: ['喉咽', 'digestive', {
    origin: ['The lowest part of the pharynx, behind the larynx, from the upper border of the epiglottis to the lower border of the cricoid cartilage (about the sixth cervical vertebra), where it continues as the oesophagus', '咽的最下部，位於喉的後方，由會厭上緣延至環狀軟骨下緣（約第六頸椎），向下續為食道'],
    course: ['The laryngeal inlet opens in its front wall; on each side of the inlet a piriform fossa lies between the aryepiglottic fold and the thyroid cartilage, where swallowed food passes and small objects can lodge', '前壁有喉口；喉口兩側各有梨狀隱窩，介於杓會厭襞與甲狀軟骨之間，是食物經過之處，也容易卡住細小異物'],
    supply: ['Branches of the superior and inferior thyroid arteries; sensation by the internal laryngeal branch of the vagus nerve', '上、下甲狀腺動脈的分支；感覺由迷走神經的內喉神經支配']}],
  'middle nasal concha': ['中鼻甲', {
    origin: ['A curled plate of the ethmoid bone hanging from the medial side of its labyrinth', '篩骨迷路內側面垂下的捲曲骨板'],
    course: ['Runs the length of the lateral wall of the nasal cavity above the inferior concha; under it the middle meatus receives the frontal, maxillary and anterior ethmoidal sinuses', '沿鼻腔外側壁前後延伸，位於下鼻甲之上；其下方的中鼻道接收額竇、上頜竇與前篩竇的開口'],
    supply: ['Covered by thick respiratory mucosa; marks the level of the openings of most of the paranasal sinuses', '表面覆以厚的呼吸部黏膜；是大多數副鼻竇開口的位置標記']}],
  'superior nasal concha': ['上鼻甲', {
    origin: ['The smallest concha, a short plate of the ethmoid labyrinth above and behind the middle concha', '最小的鼻甲，為篩骨迷路上位於中鼻甲後上方的短小骨板'],
    course: ['Lies in the back half of the nasal cavity; the superior meatus under it receives the posterior ethmoidal sinus, and the sphenoethmoidal recess above and behind it the sphenoid sinus', '位於鼻腔後半部；其下方的上鼻道接收後篩竇的開口，其後上方的蝶篩隱窩接收蝶竇的開口'],
    supply: ['Its mucosa, with that of the upper septum, carries the olfactory area', '其黏膜與鼻中隔上部黏膜共同構成嗅區']}],
  'palatine tonsil': ['顎扁桃', 'lymphatic', {
    origin: ['A mass of lymphoid tissue in the tonsillar fossa on each side wall of the oropharynx, between the palatoglossal and palatopharyngeal arches', '口咽兩側壁扁桃體窩內的淋巴組織團，位於顎舌弓與顎咽弓之間'],
    course: ['Its free medial surface has crypts opening into the throat; its deep surface rests on a fibrous capsule against the superior pharyngeal constrictor. Part of the ring of lymphoid tissue round the entrance of the airway and food passage', '內側面游離，有隱窩開向咽腔；深面以纖維囊貼在咽上縮肌上。屬於環繞呼吸道與消化道入口的淋巴組織環的一部分'],
    supply: ['Mainly the tonsillar branch of the facial artery, with the ascending palatine, ascending pharyngeal, dorsal lingual and lesser palatine arteries; the external palatine vein is the source of bleeding after tonsillectomy; nerves from the glossopharyngeal and lesser palatine nerves', '主要為面動脈扁桃支，另有升顎動脈、咽升動脈、舌背動脈與顎小動脈；扁桃體摘除後出血多來自外顎靜脈；神經來自舌咽神經與小顎神經']}],
  'pharyngeal tonsil': ['咽扁桃腺', 'lymphatic', {
    origin: ['Lymphoid tissue in the mucosa of the roof and back wall of the nasopharynx', '位於鼻咽頂部與後壁黏膜內的淋巴組織'],
    course: ['Largest in childhood and shrinks after puberty; when enlarged (adenoids) it can block the choanae and the openings of the auditory tubes, causing mouth breathing and middle-ear infection', '兒童期最大，青春期後萎縮；肥大時（腺樣體肥大）可阻塞鼻後孔與耳咽管咽口，造成張口呼吸與中耳炎'],
    supply: ['Ascending pharyngeal artery and pharyngeal branches of the maxillary artery; sensation by the pharyngeal branch of the maxillary nerve', '咽升動脈與上頜動脈的咽支；感覺由上頜神經的咽支支配']}],
  'tubal tonsil': ['咽鼓管扁桃腺', 'lymphatic', {
    origin: ['Lymphoid tissue in the mucosa round the pharyngeal opening of the auditory tube, on the lateral wall of the nasopharynx', '鼻咽側壁、耳咽管咽口周圍黏膜內的淋巴組織'],
    course: ['Lies behind the opening, at the torus tubarius; it is continuous with the pharyngeal tonsil and, when swollen, can narrow the opening of the tube', '位於咽口後方的咽鼓管圓枕處；與咽扁桃腺相連，腫大時可使耳咽管開口變窄'],
    supply: ['Ascending pharyngeal artery; sensation by the pharyngeal branch of the maxillary nerve', '咽升動脈；感覺由上頜神經的咽支支配']}],
  'Lingual tonsil': ['舌扁桃腺', 'lymphatic', {
    origin: ['Lymphoid nodules in the mucosa of the back third of the tongue, behind the terminal sulcus', '舌後三分之一、界溝之後黏膜內的淋巴小結'],
    course: ['Gives the back of the tongue its bumpy surface; forms the lower front part of the ring of lymphoid tissue round the throat, with the palatine tonsils at the sides and the pharyngeal tonsil above', '使舌根表面呈結節狀；為咽部淋巴組織環的前下部，兩側為顎扁桃，上方為咽扁桃腺'],
    supply: ['Dorsal lingual branches of the lingual artery; sensation by the glossopharyngeal nerve', '舌動脈的舌背支；感覺由舌咽神經支配']}],
};

/** The largest connected piece of a patch (a stray sliver would count as a detached fragment). */
function largestPiece(g) {
  const n = g.positions.length / 3, par = Int32Array.from({length: n}, (_, i) => i), find = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const key = i => `${g.positions[3 * i].toFixed(7)},${g.positions[3 * i + 1].toFixed(7)},${g.positions[3 * i + 2].toFixed(7)}`, first = new Map();
  for (let i = 0; i < n; i++) { const k = key(i); if (first.has(k)) par[find(i)] = find(first.get(k)); else first.set(k, i); }
  for (let t = 0; t < g.indices.length; t += 3) { par[find(g.indices[t])] = find(g.indices[t + 1]); par[find(g.indices[t + 1])] = find(g.indices[t + 2]); }
  const area = new Map();
  for (let t = 0; t < g.indices.length; t += 3) { const r = find(g.indices[t]); area.set(r, (area.get(r) ?? 0) + 1); }
  const best = [...area].sort((a, b) => b[1] - a[1])[0][0], idx = [];
  for (let t = 0; t < g.indices.length; t += 3) if (find(g.indices[t]) === best) idx.push(g.indices[t], g.indices[t + 1], g.indices[t + 2]);
  return {positions: g.positions, indices: Uint32Array.from(idx)};
}
/** An almond-shaped body (ellipsoid) centred at c, with semi-axes a (along u), b (along v), t (along n). */
function almond(c, u, v, n, a, b, t, rings = 14, seg = 22) {
  const positions = [], indices = [];
  for (let i = 0; i <= rings; i++) {
    const th = Math.PI * i / rings;
    for (let j = 0; j < seg; j++) {
      const ph = 2 * Math.PI * j / seg, cu = Math.cos(th) * a, cv = Math.sin(th) * Math.cos(ph) * b, cn = Math.sin(th) * Math.sin(ph) * t;
      positions.push(...add(c, add(mul(u, cu), add(mul(v, cv), mul(n, cn)))));
    }
  }
  for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) {
    const p = i * seg + j, q = i * seg + (j + 1) % seg, r = p + seg, s = q + seg;
    if (i > 0) indices.push(p, q, r);
    if (i < rings - 1) indices.push(q, s, r);
  }
  return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
}

/** The nasal mucosa lines the nasal cavity behind the piriform aperture: the open model runs on forward into the external nose (about 2 cm in front of the bony rim at the
 *  lower nose), so only the part behind the bony rim is kept. The rim is followed in height and in distance from the midline (the edge of the aperture curves, so a cut at one
 *  depth per height would leave a long straight edge): APERTURE: bones whose front makes the rim, |x| (m) within which they count, height band and |x| band (m) of the samples,
 *  and how far behind the rim (m) the lining ends. Inside the opening, where no bone lies at that |x|, the rim beside it (further from the midline) is used. */
export const APERTURE = {bones: ['Right maxilla', 'Left maxilla', 'Right nasal bone', 'Left nasal bone'], half: .02, band: .002, xband: .003, behind: .001};
function apertureField(U) {
  const {band, xband} = APERTURE, nx = Math.round(APERTURE.half / xband), pts = [];
  for (const n of APERTURE.bones) { const P = U.mesh(n).positions; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i]) < APERTURE.half) pts.push([Math.abs(P[i]), P[i + 1], P[i + 2]]); }
  const y0 = Math.min(...pts.map(p => p[1])), ny = Math.round((Math.max(...pts.map(p => p[1])) - y0) / band) + 1;
  const grid = Array.from({length: ny}, () => new Array(nx).fill(-Infinity));
  for (const [ax, y, z] of pts) { const j = Math.min(nx - 1, Math.floor(ax / xband)); for (let k = Math.max(0, Math.floor((y - y0) / band - .5)); k <= Math.min(ny - 1, Math.ceil((y - y0) / band + .5)); k++) if (Math.abs(y0 + k * band - y) <= band / 2) grid[k][j] = Math.max(grid[k][j], z); }
  // fill the opening: a cell with no bone takes the nearest sample further from the midline, else the nearest nearer one; an empty row takes the row below or above it
  for (const row of grid) for (let j = 0; j < nx; j++) if (row[j] === -Infinity) { let v = -Infinity; for (let q = j + 1; q < nx && v === -Infinity; q++) v = row[q]; for (let q = j - 1; q >= 0 && v === -Infinity; q--) v = row[q]; row[j] = v; }
  for (let pass = 0; pass < ny; pass++) for (let k = 0; k < ny; k++) if (grid[k][0] === -Infinity) { const n = grid[k - 1]?.[0] !== -Infinity && grid[k - 1] ? grid[k - 1] : grid[k + 1]?.[0] !== -Infinity ? grid[k + 1] : null; if (n) grid[k] = [...n]; }
  const at = (k, j) => grid[Math.max(0, Math.min(ny - 1, k))][Math.max(0, Math.min(nx - 1, j))];
  // bilinear between the cell centres
  const front = (ax, y) => { const u = Math.max(0, ax / xband - .5), v = (y - y0) / band, j = Math.floor(u), k = Math.floor(v), fu = Math.min(1, u - j), fv = Math.max(0, Math.min(1, v - k));
    return (at(k, j) * (1 - fu) + at(k, j + 1) * fu) * (1 - fv) + (at(k + 1, j) * (1 - fu) + at(k + 1, j + 1) * fu) * fv; };
  return p => front(Math.abs(p[0]), p[1]) - APERTURE.behind - p[2];
}

export default function headneckPharynx(U) {
  const out = [], walls = {};
  for (const m of data.meshes) {
    const c = CARDS[m.name]; if (!c || c.length !== 3) continue;
    const [zh, system, card] = c, geometry = {positions: f32(m.positions, Float32Array), indices: f32(m.indices, Uint32Array)};
    walls[m.name] = meshOf(geometry.positions, geometry.indices);
    const g = m.name === 'Oropharynx' ? fieldPatch(geometry, p => PHARYNX.ORO_FRONT - p[2], {off: PHARYNX.LIFT})
      : m.name === 'Nasal mucosa' ? fieldPatch(geometry, apertureField(U), {off: PHARYNX.LIFT, maxEdge: .05}) : geometry;
    out.push({name: m.name, zh, system, kind: 'organ', model: 'zanatomy', cap: 1e9, ...(m.name === 'Oropharynx' ? {errorAbs: .0004} : {}), geometry: [g], card, refs: [], note: MODEL});
  }
  // the superior and middle conchae: the surface of each ethmoidal labyrinth seen from the nasal cavity (rays cast sideways from beside the septum on a grid over the height and
  // length of each concha; the triangles round the points they first reach, facing the cavity, are the patch)
  const eth = U.mesh('Ethmoid');
  for (const [W, zh, sx] of [['Right', '右', -1], ['Left', '左', 1]]) {
    for (const [which, [x0, x1], [y0, y1], front] of [['middle', CONCHAE.X, CONCHAE.MIDDLE_Y, CONCHAE.MIDDLE_FRONT], ['superior', CONCHAE.SUPERIOR_X, CONCHAE.SUPERIOR_Y, CONCHAE.SUPERIOR_FRONT]]) {
      const hits = [];
      for (let y = y0; y <= y1 + 1e-9; y += CONCHAE.STEP) for (let z = eth.lo[2]; z <= front + 1e-9; z += CONCHAE.STEP) {
        const h = ray(eth, [sx * CONCHAE.FROM, y, z], [sx, 0, 0]); if (h && sx * h.point[0] >= x0 && sx * h.point[0] <= x1) hits.push(h.point);
      }
      if (!hits.length) throw new Error(`${which} nasal concha: no surface reached on the ${W.toLowerCase()} side`);
      const near = (p, r) => hits.some(h => len(sub(p, h)) <= r);
      const geometry = U.patchWhere('Ethmoid', tr => near(tr.mid, CONCHAE.REACH) && -sx * tr.n[0] > .2, CONCHAE.LIFT, p => near(p, CONCHAE.REACH + .002), .0008);
      const [czh, card] = CARDS[`${which} nasal concha`];
      out.push({name: `${W} ${which} nasal concha`, zh: zh + czh, system: 'skeletal', kind: 'landmark', parent: 'Ethmoid', geometry: [largestPiece(geometry)], card, refs: []});
    }
  }
  // the palatine, pharyngeal and tubal tonsils: almond-shaped bodies centred on the inner surface of the wall
  const body = ({wall, from, dir, axes: [a, b, t]}, sx = 1) => {
    const d = unit([dir[0] * sx, dir[1], dir[2]]), hit = ray(walls[wall], from, d);
    if (!hit) throw new Error(`tonsil: no ${wall} wall from ${from} along ${d}`);
    const n = unit(mul(d, -1)), up = Math.abs(n[1]) > .9 ? [0, 0, 1] : [0, 1, 0], v = unit(cross(n, up)), u = unit(cross(v, n));
    return almond(hit.point, u, v, n, a * MM, b * MM, t * MM);
  };
  for (const [W, zh, sx] of [['Right', '右', -1], ['Left', '左', 1]]) for (const which of ['palatine', 'tubal']) {
    const [tzh, system, card] = CARDS[`${which} tonsil`];
    out.push({name: `${W} ${which} tonsil`, zh: zh + tzh, system, kind: 'organ', geometry: [body(TONSILS[which], sx)], card, refs: []});
  }
  { const [tzh, system, card] = CARDS['pharyngeal tonsil']; out.push({name: 'Pharyngeal tonsil', zh: tzh, system, kind: 'organ', geometry: [body(TONSILS.pharyngeal)], card, refs: []}); }
  // the lingual tonsil: the back third of the dorsum of the tongue
  { const L = TONSILS.lingual, [tzh, system, card] = CARDS['Lingual tonsil'];
    const geometry = U.patchWhere('Tongue', tr => tr.mid[2] <= L.front && Math.abs(tr.mid[0]) <= L.half && tr.n[1] - tr.n[2] > .3, L.LIFT, p => p[2] < L.front + .004 && Math.abs(p[0]) < L.half + .004, .0012);
    if (!geometry.indices.length) throw new Error('lingual tonsil: empty patch');
    out.push({name: 'Lingual tonsil', zh: tzh, system, kind: 'region', parent: 'Tongue', geometry: [geometry], card, refs: [],
      // the mucosa of the back of the tongue rides the tongue (rigid with the skull in head motion), not the soft neck field
      binding: {name: 'Lingual tonsil', rig: 'head', frame: 8}}); }
  return out;
}
