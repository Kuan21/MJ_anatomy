// Veins of the face, the scalp in front of the ear and the infratemporal fossa that the atlas does not carry (使用者 2026-12-08, ① 乙, veins of the face): angular, facial,
// common facial, retromandibular with its two branches, maxillary, superficial temporal, posterior auricular, deep facial, lingual, superior and inferior labial,
// supraorbital and supratrochlear veins. Left and right.
// Schematic round tubes along the standard course (Gray's Anatomy 1918; OpenStax Anatomy and Physiology). A vein that runs with an artery of the external carotid branches
// (scripts/paokao-structures/eca-branches.mjs, 頭頸模型) is placed beside it, behind it or more superficial, never on it. They drain into the internal jugular vein of the
// neck-vessel stream and into the start of the external jugular vein (scripts/paokao-structures/neck-schematic.mjs, the same point). Waypoints in millimetres for the left
// side, mirrored for the right:
//   [x, y, z]                       absolute point
//   'name'                          a named point of this file (junctions)
//   {s: '% mesh', near, off}        the point of a mesh nearest to `near`, moved `off` mm towards `near` (% = Left/Right)
//   {skin: [x, y], depth}           under the skin of the face (ray from the front), `depth` mm deep
//   {side: [y, z], depth}           under the skin of the side of the head (ray from the side), `depth` mm deep
//   {ijv: y, dir}                   inside the internal jugular vein at height y, half a radius towards `dir` (left side)
// Pushed out of the facial bones and the mandible like the external carotid branches.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {sub, add, mul, unit} from '../lib/paokao-util.mjs';
import {closest} from '../lib/heart-geom.mjs';
import {spline, relax, evenly, roundTube} from './eca-branches.mjs';
import {loadWorld} from '../lib/paokao-world.mjs';
import {boneGrid, clearPath} from '../lib/path-bone-clear.mjs';

const root = new URL('../../', import.meta.url);
const SIDES = [{w: 'Left', zh: '左', sx: 1, s: 'l'}, {w: 'Right', zh: '右', sx: -1, s: 'r'}];
const NOTE = ['Schematic vein: a tube along the standard course beside its artery, placed on landmarks measured on the atlas; the calibre is a typical value.', '示意靜脈：沿標準走向、在伴行動脈旁、依圖譜量測的標誌放置的圓管；粗細為典型值。'];
const SOLIDS = S => ['Mandible', `${S.w} maxilla`, `${S.w} zygomatic bone`, `${S.w} temporal bone`, `${S.w} nasal bone`, 'Frontal bone'];
const mm = v => v / 1000;

/** Internal jugular vein of the neck-vessel stream: centre and mean radius in a 3 mm slice of height. */
function jugular(s) {
  const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('public/models/neck-vessels.json.gz', root))));
  const v = data.vessels.find(x => x.name === `Internal jugular vein.${s}`); if (!v) throw new Error('face-veins: no internal jugular vein');
  const P = []; for (let i = 0; i < v.positions.length; i += 3) P.push([v.positions[i], v.positions[i + 1], v.positions[i + 2]]);
  return y => { const sl = P.filter(p => Math.abs(p[1] - y) < .0015); const c = mul(sl.reduce(add, [0, 0, 0]), 1 / sl.length); return {c, r: sl.reduce((a, p) => a + Math.hypot(p[0] - c[0], p[2] - c[2]), 0) / sl.length}; };
}

const card = (origin, course, supply) => ({origin, course, supply});

/** Veins: key, zh, pts, r [start, end] mm, card (origin = where it begins, course, supply = what it drains). */
// Calibre: no vein is more than about twice its companion artery at the same place (measured on the atlas and #509 tubes: facial artery 1.44 → 0.87 mm radius,
// maxillary artery 1.31 → 0.86, angular artery 0.89 → 0.45, posterior auricular artery 0.98 → 0.51; internal jugular vein 2.5–4.1 mm).
export const VEINS = [
  {key: 'supratrochlear vein', zh: '滑車上靜脈', r: [.55, .75],
    pts: [{skin: [8, 1630], depth: 2.5}, {skin: [9, 1618], depth: 2.5}, {skin: [10.5, 1605], depth: 2.8}, {skin: [12, 1596], depth: 3}, 'canthus'],
    card: card(['A venous network on the front of the forehead, near the midline', '前額中線附近的靜脈網'],
      ['Descends near the midline of the forehead (the two are joined by a transverse branch) to the root of the nose, where it joins the supraorbital vein to form the angular vein', '在前額中線附近下行（兩側之間有橫支相連），到鼻根處與眶上靜脈合成角靜脈'],
      ['Front of the forehead and scalp', '前額與頭皮前部'])},
  {key: 'supraorbital vein', zh: '眶上靜脈', r: [.55, .75],
    pts: [{skin: [30, 1628], depth: 2.5}, {skin: [26, 1615], depth: 2.8}, {skin: [20, 1603], depth: 3}, {skin: [15.5, 1596], depth: 3}, 'canthus'],
    card: card(['The forehead, where it communicates with the frontal branch of the superficial temporal vein', '前額，與淺顳靜脈額支相通'],
      ['Runs down and medially above the orbit, superficial to frontalis, and joins the supratrochlear vein at the medial angle of the eye to form the angular vein; it sends a branch through the supraorbital notch to the superior ophthalmic vein', '在眼眶上方、額肌淺面向內下行，於內眼角與滑車上靜脈合成角靜脈；並有一支經眶上切跡與上眼靜脈相通'],
      ['Forehead and upper eyelid', '前額與上眼瞼'])},
  {key: 'angular vein', zh: '角靜脈', r: [.75, .95],
    pts: ['canthus', {skin: [17, 1586], depth: 3}, {skin: [18.8, 1579], depth: 3.2}, {skin: [21, 1572], depth: 3.4}, 'angularEnd'],
    card: card(['Union of the supratrochlear and supraorbital veins at the medial angle of the eye', '滑車上靜脈與眶上靜脈在內眼角匯合而成'],
      ['Runs obliquely down along the side of the root of the nose, lateral to the angular artery; at the lower margin of the orbit it becomes the facial vein. It connects with the superior ophthalmic vein, a route by which infection of the face can reach the cavernous sinus', '沿鼻根側面向下斜行，位於角動脈外側；到眼眶下緣處延續為顏面靜脈。它與上眼靜脈相通，面部感染可經此路徑擴散到海綿竇'],
      ['Skin and soft tissue of the side of the nose, the eyelids and the medial angle of the eye; it also receives venous blood from the root of the nose and connects with the superior ophthalmic vein', '鼻側、上下眼瞼與內眼角的皮膚與軟組織，並收集鼻根的血液；與上眼靜脈相通'])},
  {key: 'facial vein', zh: '顏面靜脈', r: [1, 1.6],
    pts: ['angularEnd', {skin: [26.5, 1564], depth: 3.8}, {skin: [32, 1556], depth: 4}, {skin: [37.5, 1547], depth: 4.2}, {skin: [41, 1537], depth: 4.5}, {skin: [43, 1527], depth: 4.8},
      {skin: [43.5, 1518], depth: 5}, [43, 1503.5, 37], [44, 1505, 28], [44.5, 1506.5, 17], [42, 1505, 11], 'cfv'],
    card: card(['Continuation of the angular vein at the lower margin of the orbit', '角靜脈在眼眶下緣處的延續'],
      ['Runs down and back across the face behind the facial artery, straighter and more superficial than it; crosses the lower border of the mandible at the front of masseter, passes superficial to the submandibular gland and joins the anterior branch of the retromandibular vein to form the common facial vein below the angle of the mandible', '在顏面動脈後方、較直且較淺地向後下越過面部；於咬肌前緣越過下頜骨下緣，經下頜下腺淺面，在下頜角下方與下頜後靜脈前支合成總面靜脈'],
      ['Face: the nose, lips, cheek and chin; through the deep facial vein, the pterygoid plexus', '面部：鼻、唇、頰與頦部；並經深面靜脈與翼靜脈叢相通'])},
  {key: 'superior labial vein', zh: '上唇靜脈', r: [.55, .7],
    pts: [{skin: [-.5, 1542.8], depth: 3}, {skin: [6, 1542.8], depth: 3}, {skin: [12.5, 1542.2], depth: 3}, {skin: [19, 1541.2], depth: 3}, {skin: [25, 1540.5], depth: 2.6}, {skin: [30, 1543], depth: 1.7}, {skin: [34, 1545], depth: 2}, {skin: [37.5, 1546.5], depth: 4.2}],
    card: card(['The upper lip, near the midline', '上唇，近中線處'],
      ['Runs laterally in the upper lip with the superior labial artery to the facial vein', '與上唇動脈伴行，在上唇內向外走，注入顏面靜脈'],
      ['Upper lip', '上唇'])},
  {key: 'inferior labial vein', zh: '下唇靜脈', r: [.55, .7],
    pts: [{skin: [-.5, 1528.8], depth: 3}, {skin: [7, 1529], depth: 3}, {skin: [13.5, 1529.8], depth: 3}, {skin: [20, 1530.3], depth: 3}, {skin: [26, 1529.8], depth: 3}, {skin: [29.5, 1528], depth: 5}, {skin: [33, 1527], depth: 6.8}, {skin: [37, 1526.5], depth: 6.8}, {skin: [40, 1526.5], depth: 5.8}, {skin: [43, 1526.5], depth: 4.8}],
    card: card(['The lower lip, near the midline', '下唇，近中線處'],
      ['Runs laterally in the lower lip with the inferior labial artery to the facial vein', '與下唇動脈伴行，在下唇內向外走，注入顏面靜脈'],
      ['Lower lip', '下唇'])},
  {key: 'deep facial vein', zh: '深面靜脈', r: [.8, .9],
    pts: [{skin: [37, 1538], depth: 4.6}, [34, 1543, 38], [33, 1550, 29], [33.5, 1557, 19], 'plexus'],
    card: card(['Facial vein, on the cheek', '顏面靜脈，在頰部'],
      ['Runs back deep to masseter, over buccinator, to the pterygoid venous plexus in the infratemporal fossa', '向後經咬肌深面、頰肌表面，到顳下窩的翼靜脈叢'],
      ['Connects the facial vein with the pterygoid plexus (a route from the face to the cavernous sinus)', '連接顏面靜脈與翼靜脈叢（面部通往海綿竇的路徑之一）'])},
  {key: 'maxillary vein', zh: '上頜靜脈', r: [1.1, 1.4],
    pts: ['plexus', [37, 1561, 3], [41.5, 1560.5, -3], [46, 1561, -8.5], 'rmvTop'],
    card: card(['Pterygoid venous plexus, in the infratemporal fossa', '顳下窩的翼靜脈叢'],
      ['A short trunk that runs back with the first part of the maxillary artery, below it, deep to the neck of the mandible; joins the superficial temporal vein in the parotid gland to form the retromandibular vein', '一條短幹，在上頜動脈第一段下方與之伴行向後，經下頜頸深面；在腮腺內與淺顳靜脈合成下頜後靜脈'],
      ['The territory of the maxillary artery: the deep face, the jaws and teeth, the nasal cavity and palate, through the pterygoid plexus', '經翼靜脈叢收集上頜動脈分布區：深部面區、上下頜與牙齒、鼻腔與顎'])},
  {key: 'superficial temporal vein', zh: '淺顳靜脈', r: [1, 1.3],
    pts: [{side: [1612, -1.5], depth: 2.5}, {side: [1601, -2], depth: 2.6}, {side: [1590, -2], depth: 2.8}, [59.5, 1579, -6], [56, 1570, -9], 'rmvTop'],
    card: card(['A network on the side of the scalp, from its frontal and parietal tributaries', '頭皮側部的靜脈網，由額支與頂支匯成'],
      ['Descends in front of the ear, superficial and behind the superficial temporal artery, crosses the root of the zygomatic arch and enters the parotid gland, where it joins the maxillary vein to form the retromandibular vein', '在耳前、淺顳動脈淺面稍後方下行，越過顴弓根部進入腮腺，在腮腺內與上頜靜脈合成下頜後靜脈'],
      ['The side of the scalp, the temple and the skin in front of the ear; it drains the frontal and parietal scalp through its two tributaries', '頭皮側部、顳部與耳前皮膚，經額支與頂支收集額部與頂部頭皮的血液'])},
  {key: 'retromandibular vein', zh: '下頜後靜脈', r: [1.5, 1.6],
    pts: ['rmvTop', [50.5, 1553, -12], 'rmvSplit'],
    card: card(['Union of the superficial temporal and maxillary veins in the parotid gland, behind the neck of the mandible', '淺顳靜脈與上頜靜脈在腮腺內、下頜頸後方匯合而成'],
      ['Descends in the parotid gland behind the ramus of the mandible, superficial to the external carotid artery and deep to the facial nerve; near the angle of the mandible it divides into an anterior and a posterior branch', '在腮腺內、下頜支後方下行，位於頸外動脈淺面、顏面神經深面；近下頜角處分為前支與後支'],
      ['The temple, the scalp in front of the ear and the deep face (through the maxillary vein); the parotid gland and the temporomandibular joint also drain into it', '顳部、耳前頭皮與深部面區（經上頜靜脈）；腮腺與顳顎關節的血液也注入此靜脈'])},
  {key: 'anterior branch of retromandibular vein', zh: '下頜後靜脈前支', r: [1.2, 1.3],
    pts: ['rmvSplit', [45, 1538, -1], [42.5, 1530, 4], [41, 1520, 7], 'cfv'],
    card: card(['Retromandibular vein, near the angle of the mandible', '下頜後靜脈，近下頜角處'],
      ['Runs forwards and down to join the facial vein, forming the common facial vein', '向前下行，與顏面靜脈合成總面靜脈'],
      ['Joins the facial vein (the common facial vein drains into the internal jugular vein)', '匯入顏面靜脈（總面靜脈再注入內頸靜脈）'])},
  {key: 'posterior branch of retromandibular vein', zh: '下頜後靜脈後支', r: [1.2, 1.3],
    pts: ['rmvSplit', [47.5, 1530, -2.5], 'ejvStart'],
    card: card(['Retromandibular vein, near the angle of the mandible', '下頜後靜脈，近下頜角處'],
      ['Runs down and back to join the posterior auricular vein, forming the external jugular vein', '向後下行，與耳後靜脈合成外頸靜脈'],
      ['Joins the posterior auricular vein to form the external jugular vein', '與耳後靜脈合成外頸靜脈'])},
  {key: 'posterior auricular vein', zh: '耳後靜脈', r: [.75, 1.05],
    pts: [{s: '% temporal bone', near: [61, 1588, -33], off: 6}, {s: '% temporal bone', near: [58, 1578, -28], off: 3.4}, {s: '% temporal bone', near: [54, 1567, -22], off: 3.4}, [56, 1545, -19], [53, 1527, -6], [49.5, 1523.5, -1.5], 'ejvStart'],
    card: card(['A plexus on the side of the head behind the ear', '耳後頭側部的靜脈叢'],
      ['Descends behind the ear, over the mastoid process, and joins the posterior branch of the retromandibular vein below the parotid gland to form the external jugular vein', '在耳後、乳突表面下行，於腮腺下方與下頜後靜脈後支合成外頸靜脈'],
      ['The scalp behind the ear, the back of the auricle and the skin over the mastoid process; it communicates with the occipital veins', '耳後頭皮、耳廓後面與乳突區皮膚，並與枕靜脈相通'])},
  {key: 'common facial vein', zh: '總面靜脈', r: [1.8, 2],
    pts: ['cfv', [35.5, 1504, 6], [32, 1502, 4.5], {ijv: 1500, dir: [.6, 0, .8]}],
    card: card(['Union of the facial vein and the anterior branch of the retromandibular vein, below the angle of the mandible', '顏面靜脈與下頜後靜脈前支在下頜角下方匯合而成'],
      ['Short; runs back across the carotid arteries to end in the internal jugular vein near the level of the hyoid bone', '很短，向後越過頸動脈，在約舌骨高度注入內頸靜脈'],
      ['Everything the facial vein and the retromandibular vein drain: the face, the deep face, the parotid region and the pterygoid plexus', '顏面靜脈與下頜後靜脈所收集的範圍：面部、深部面區、腮腺區與翼靜脈叢'])},
  {key: 'lingual vein', zh: '舌靜脈', r: [.8, 1.15],
    pts: [{s: 'Tongue', near: [5, 1522.5, 46], off: -1.5}, [7.5, 1519, 39], [10.5, 1516.5, 28], [16, 1515.5, 17], [22.5, 1515.5, 9], [27.5, 1511.5, 4], {ijv: 1508, dir: [.4, 0, .9]}],
    card: card(['Veins of the tongue: the dorsal lingual veins and the deep lingual vein (seen under the tongue), with the sublingual vein', '舌的靜脈：舌背靜脈與舌深靜脈（舌下面可見），以及舌下靜脈'],
      ['Runs back with the lingual artery (the deep lingual vein on hyoglossus, superficial to it, with the hypoglossal nerve) and ends in the internal jugular vein (or the common facial vein) near the greater horn of the hyoid', '與舌動脈伴行向後（舌深靜脈在舌骨舌肌淺面，與舌下神經同行），在舌骨大角附近注入內頸靜脈（或總面靜脈）'],
      ['Tongue, floor of the mouth and the sublingual gland', '舌、口底與舌下腺'])},
];

export default function faceVeins(U, w = loadWorld()) {
  const out = [], bones = boneGrid(w, {lo: [-.1, 1.42, -.15], hi: [.1, 1.72, .15]});   // last: every path is moved out of bone by the stability check's measure (scripts/lib/path-bone-clear.mjs)
  for (const S of SIDES) {
    const mirror = q => [q[0] * S.sx, q[1], q[2]], ijv = jugular(S.s);
    const P = p => {
      if (Array.isArray(p)) return mirror(p).map(mm);
      if (typeof p === 'string') return named[p];
      if (p.s) { const name = p.s.replace('%', S.w), near = mirror(p.near).map(mm), c = closest(U.mesh(name), near); return add(c.point, mul(unit(sub(near, c.point)), mm(p.off))); }
      if (p.skin) { const [x, y] = [mm(p.skin[0] * S.sx), mm(p.skin[1])], h = U.rayHit('Skin', [x, y, .4], [0, 0, -1]); if (!h) throw new Error(`face-veins: no skin at ${p.skin}`); return [h.point[0], h.point[1], h.point[2] - mm(p.depth)]; }
      if (p.side) { const [y, z] = p.side.map(mm), h = U.rayHit('Skin', [.2 * S.sx, y, z], [-S.sx, 0, 0]); if (!h) throw new Error(`face-veins: no skin at ${p.side}`); return [h.point[0] - S.sx * mm(p.depth), h.point[1], h.point[2]]; }
      if (p.ijv) { const v = ijv(mm(p.ijv)); return add(v.c, mul(unit(mirror(p.dir)), v.r * .5)); }
      throw new Error('face-veins: bad waypoint');
    };
    // the start of the external jugular vein, as neck-schematic.mjs puts it: behind and below the angle of the mandible
    const X = (x, y, z) => [S.sx * x, y, z], angle = U.extreme('Mandible', X(.3, -1, -.9), {x: S.sx > 0 ? [.02, .2] : [-.2, -.02]});
    const named = {ejvStart: add(angle, X(.006, -.004, -.003))};
    Object.assign(named, {canthus: P({skin: [14.5, 1592], depth: 3}), angularEnd: P({skin: [22.5, 1569], depth: 3.6}), cfv: P([39, 1506, 8]), plexus: P([34, 1561, 9.5]),
      rmvTop: P([49.5, 1562, -11]), rmvSplit: P([49.5, 1540, -9])});
    for (const d of VEINS) {
      const r0 = mm(d.r[0]), r1 = mm(d.r[1]), pts = d.pts.map(P);
      const path = clearPath(relax(U, evenly(relax(U, spline(pts), r0, r1, SOLIDS(S))), r0, r1, SOLIDS(S), {iterations: 0}), () => Math.max(r0, r1), bones);
      out.push({name: `${S.w} ${d.key}`, zh: S.zh + d.zh, system: 'venous', kind: 'vein', geometry: [roundTube(path, r0, r1)], cap: 1e9, card: d.card, refs: [], note: NOTE});
    }
  }
  return out;
}
