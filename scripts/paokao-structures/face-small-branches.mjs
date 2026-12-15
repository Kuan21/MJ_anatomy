// Small nerves of the face and the infratemporal and pterygopalatine fossae that the atlas does not carry (使用者 2026-12-08, ① 乙, second batch): the small branches of
// the mandibular nerve (V3) with the otic ganglion, the small branches of the maxillary nerve (V2) with the pterygopalatine ganglion, the geniculate ganglion and the petrosal
// nerves, the submandibular ganglion and the spinal root of the accessory nerve. Left and right.
// Each nerve is a schematic round tube along the standard course (Gray's Anatomy 1918; OpenStax Anatomy and Physiology), and each ganglion a schematic ovoid. Waypoints are in
// millimetres for the left side (mirrored for the right) and are placed on landmarks measured on this atlas:
//   [x, y, z]                         absolute point
//   {n: 'Mesh.#', near, r}            centre of an atlas nerve near `near` (# = l/r): a branch starts inside its parent
//   {s: '% mesh', near, off}          the point of a mesh nearest to `near`, moved `off` mm towards `near` (% = Left/Right, $ = left/right); the facial muscles (temporalis, masseter,
//                                     pterygoids) come from the facial atlas (public/models/facial), the rest from the main atlas
//   {side: [y, z], depth}             under the skin of the side of the head, `depth` mm deep (as the external carotid branches, eca-branches.mjs)
// The branches of V3 in the infratemporal fossa are pushed out of the mandible and the temporal and zygomatic bones like the external carotid branches; the nerves that
// really run in bone (petrosal nerves, nerve of the pterygoid canal, palatine nerves in their canal, zygomatic nerve, meningeal branch through foramen spinosum) are not.
// Not here (coordinated in docs/registry/示意模型.md): the superior alveolar nerves and the trigeminal ganglion (頭頸模型), the arteries (external carotid branches, #509).
// The atlas mesh named 'Meningeal branch of maxillary nerve' leaves the posterior division of the mandibular nerve and ascends in front of the ear like the
// auriculotemporal nerve, but crosses in front of the condyle (the mandibular notch), not behind the neck of the mandible: it is left as it is (user 2026-12-09, see #586).
import fs from 'node:fs';
import zlib from 'node:zlib';
import {sub, add, mul, unit, len, cross} from '../lib/paokao-util.mjs';
import {meshOf, closest} from '../lib/heart-geom.mjs';
import {spline, relax, evenly, roundTube} from './eca-branches.mjs';
import {loadWorld} from '../lib/paokao-world.mjs';
import {boneGrid, clearPath} from '../lib/path-bone-clear.mjs';

const root = new URL('../../', import.meta.url);
const SIDES = [{w: 'Left', zh: '左', sx: 1, s: 'l'}, {w: 'Right', zh: '右', sx: -1, s: 'r'}];
const NOTE = ['Schematic model: a tube along the standard course, placed on landmarks measured on the atlas; the calibre is a typical value.', '示意模型：沿標準走向、依圖譜量測的標誌放置的圓管；粗細為典型值。'];
const NOTE_GANGLION = ['Schematic model: an ovoid where the ganglion lies, on the nerves it is joined to; size is a typical value.', '示意模型：在神經節所在位置、連著相關神經放置的卵圓形；大小為典型值。'];

/** Facial-atlas meshes (muscles of mastication), read from the facial stream: the main atlas has no temporalis, masseter or pterygoids. */
const facial = (() => {
  const dir = new URL('public/models/', root), m = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('facial/facial-stream.json.gz', dir))));
  const bufs = new Map(), cache = new Map();
  return name => {
    if (cache.has(name)) return cache.get(name);
    const p = m.parts.find(x => x.name === name); if (!p) return null;
    const url = m.chunks[p.chunk].url.replace(/^\/models\//, ''); if (!bufs.has(url)) bufs.set(url, fs.readFileSync(new URL(url, dir)));
    const b = bufs.get(url), f32 = new Float32Array(b.buffer.slice(b.byteOffset + p.positions, b.byteOffset + p.positions + p.vertexCount * 12)), u32 = new Uint32Array(b.buffer.slice(b.byteOffset + p.indices, b.byteOffset + p.indices + p.indexCount * 4));
    const mesh = meshOf(f32, u32); cache.set(name, mesh); return mesh;
  };
})();

const mm = v => v / 1000;
function point(U, S, p) {
  const mirror = q => [q[0] * S.sx, q[1], q[2]].map(mm);
  if (Array.isArray(p)) return mirror(p);
  if (p.n) return U.cen(p.n.replace('#', S.s), mirror(p.near), mm(p.r ?? 1.5));
  if (p.s) {
    const name = p.s.replace('%', S.w).replace('$', S.w.toLowerCase()), near = mirror(p.near), mesh = facial(name) ?? U.mesh(name), c = closest(mesh, near);
    return add(c.point, mul(unit(sub(near, c.point)), mm(p.off)));
  }
  if (p.side) {
    const [y, z] = p.side.map(mm), h = U.rayHit('Skin', [.2 * S.sx, y, z], [-S.sx, 0, 0]); if (!h) throw new Error(`face-small-branches: no skin at ${JSON.stringify(p)}`);
    return [h.point[0] - S.sx * mm(p.depth), h.point[1], h.point[2]];
  }
  throw new Error('face-small-branches: bad waypoint');
}

/** Ovoid (ellipsoid of revolution) around c with its long axis along `axis`: half-lengths a (along) and b (across). */
function ovoid(c, axis, a, b, rings = 10, sides = 12) {
  const z = unit(axis), t = Math.abs(z[1]) < .9 ? [0, 1, 0] : [1, 0, 0], x = unit(cross(z, t)), y = cross(z, x), positions = [], indices = [];
  for (let i = 0; i <= rings; i++) { const th = Math.PI * i / rings, r = Math.sin(th) * b, h = -Math.cos(th) * a;
    for (let j = 0; j < sides; j++) { const ph = 2 * Math.PI * j / sides; positions.push(...add(add(c, mul(z, h)), add(mul(x, Math.cos(ph) * r), mul(y, Math.sin(ph) * r)))); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const p = i * sides + j, q = i * sides + (j + 1) % sides, s = p + sides, u = q + sides; indices.push(p, s, q, q, s, u); }
  return {positions: new Float32Array(positions), indices: new Uint32Array(indices)};
}

const card = (origin, course, supply) => ({origin, course, supply});
const BONES_ITF = S => ['Mandible', `${S.w} temporal bone`, `${S.w} zygomatic bone`];

/** Nerves: key, zh, tubes [{pts, r: [start, end] mm}], solids (pushed out of), card. */
export const NERVES = [
  {key: 'nerve to medial pterygoid', zh: '內翼肌神經',
    tubes: [{pts: [{n: 'Trigeminal nerve (V).#', near: [22.8, 1576.8, 15]}, [21.2, 1572.6, 15.9], [20, 1569.3, 16.5], {s: '% medial pterygoid', near: [18.5, 1566, 17.5], off: .5}], r: [.45, .35]}],
    card: card(['Main trunk of the mandibular nerve, just below the foramen ovale, close to the otic ganglion', '下頜神經主幹，卵圓孔下方，緊貼耳神經節'],
      ['Short; runs down to enter the deep surface of medial pterygoid; it passes through (without synapse) the otic ganglion', '很短，向下進入內翼肌深面；途經耳神經節（不在此交換神經元）'],
      ['Medial pterygoid; through branches that pass the otic ganglion, also tensor veli palatini and tensor tympani', '內翼肌；並經穿過耳神經節的分支支配顎帆張肌與鼓膜張肌'])},
  {key: 'nerve to lateral pterygoid', zh: '外翼肌神經',
    tubes: [{pts: [{n: 'Anterior division of mandibular nerve.#', near: [27, 1571, 19.5]}, [29.4, 1572.6, 18.6], {s: 'Lower head of $ lateral pterygoid', near: [31.5, 1573, 18.5], off: .4}], r: [.4, .32]}],
    card: card(['Anterior division of the mandibular nerve (sometimes with the buccal nerve)', '下頜神經前幹（有時與頰神經共幹）'],
      ['Enters the deep surface of lateral pterygoid at once', '隨即進入外翼肌深面'],
      ['Lateral pterygoid (opens the jaw, protrudes the mandible and moves it to the other side)', '外翼肌（張口、前推下頜、使下頜移向對側）'])},
  {key: 'masseteric nerve', zh: '咬肌神經', solids: BONES_ITF,
    tubes: [{pts: [{n: 'Anterior division of mandibular nerve.#', near: [26, 1572.9, 18]}, [31, 1578, 15], [37, 1578.5, 14], [42.5, 1569.5, 16.5], [47.5, 1566, 16], {s: 'Deep part of $ masseter', near: [49, 1559, 18], off: .5}], r: [.55, .4]}],
    card: card(['Anterior division of the mandibular nerve, in the infratemporal fossa', '下頜神經前幹，在顳下窩內'],
      ['Passes laterally above lateral pterygoid, in front of the temporomandibular joint, and through the mandibular notch (with the masseteric artery) to the deep surface of masseter', '經外翼肌上方向外，在顳顎關節前方，與咬肌動脈一同穿過下頜切跡，到咬肌深面'],
      ['Masseter; a twig to the temporomandibular joint', '咬肌；並發細支到顳顎關節'])},
  {key: 'deep temporal nerve', zh: '深顳神經', solids: S => [`${S.w} temporal bone`, `${S.w} zygomatic bone`],
    tubes: [
      {pts: [{n: 'Anterior division of mandibular nerve.#', near: [25, 1574.5, 17.3]}, [29, 1582, 17.5], [33.5, 1588, 20], {s: '% temporalis', near: [38, 1598, 23], off: .5}, {s: '% temporalis', near: [40, 1610, 23], off: .5}], r: [.45, .32]},
      {pts: [{n: 'Anterior division of mandibular nerve.#', near: [25.5, 1574, 17]}, [29.5, 1582, 13], [34, 1588, 9], {s: '% temporalis', near: [39, 1598, 5], off: .5}, {s: '% temporalis', near: [41, 1610, 2], off: .5}], r: [.45, .32]}],
    card: card(['Anterior division of the mandibular nerve; usually two (anterior and posterior)', '下頜神經前幹；通常有前、後兩支'],
      ['Pass laterally above lateral pterygoid, between it and the roof of the infratemporal fossa, then turn up over the infratemporal crest into the temporal fossa on the deep surface of temporalis', '經外翼肌上方、與顳下窩頂之間向外，再繞過顳下嵴向上，進入顳窩，沿顳肌深面上行'],
      ['Temporalis (elevates and retracts the mandible)', '顳肌（上提並後拉下頜）'])},
  {key: 'auriculotemporal nerve', zh: '耳顳神經', solids: BONES_ITF,
    tubes: [{pts: [{n: 'Posterior division of mandibular nerve.#', near: [27.6, 1572.5, 16.5]}, [31, 1572, 10], [35.5, 1571.5, 3], [39.5, 1571, -3.5], [45, 1571, -10], [50.5, 1573, -12], [55, 1578, -10.5],
      {side: [1586, -5.5], depth: 4.5}, {side: [1597, -5], depth: 4}, {side: [1609, -4], depth: 3.5}, {side: [1621, -5.5], depth: 3.5}], r: [.6, .35]}],
    card: card(['Posterior division of the mandibular nerve, by two roots that encircle the middle meningeal artery', '下頜神經後幹，以兩根環繞中腦膜動脈後合成'],
      ['Runs back deep to lateral pterygoid and behind the neck of the mandible, above the maxillary artery; turns up through the parotid gland, between the ear and the temporomandibular joint, and crosses the root of the zygomatic arch behind the superficial temporal vessels to the temple', '在外翼肌深面向後，經下頜頸後方（在上頜動脈上方），轉向上穿過腮腺，在耳與顳顎關節之間，於淺顳血管後方越過顴弓根部，到顳部'],
      ['Skin of the temple and the front of the ear, the external acoustic meatus and the tympanic membrane, the temporomandibular joint; carries parasympathetic fibres from the otic ganglion to the parotid gland', '顳部與耳前皮膚、外耳道與鼓膜、顳顎關節的感覺；並把來自耳神經節的副交感纖維帶到腮腺'])},
  {key: 'meningeal branch of mandibular nerve', zh: '下頜神經腦膜支',
    tubes: [{pts: [{n: 'Trigeminal nerve (V).#', near: [22.8, 1577.5, 14.8]}, [24.5, 1580, 11.5], [26, 1582.5, 9], [27.5, 1586.5, 7.5], [30, 1591, 6.5]], r: [.35, .28]}],
    card: card(['Main trunk of the mandibular nerve, just below the foramen ovale (nervus spinosus)', '下頜神經主幹，卵圓孔下方（棘孔神經）'],
      ['Turns back up through the foramen spinosum with the middle meningeal artery into the middle cranial fossa', '隨中腦膜動脈經棘孔返回顱中窩'],
      ['Dura mater of the middle cranial fossa; the mucosa of the mastoid air cells', '顱中窩硬腦膜；乳突小房黏膜'])},
  {key: 'greater petrosal nerve', zh: '大岩神經',
    tubes: [{pts: ['geniculate', [19, 1584.5, -3.5], [17.7, 1586, -1.5], 'junction'], r: [.4, .38]}],
    card: card(['Facial nerve, at the geniculate ganglion', '顏面神經，於膝狀神經節發出'],
      ['Leaves the facial canal through its hiatus, runs forwards and medially in a groove on the front of the petrous temporal bone, under the trigeminal ganglion, to the foramen lacerum, where it joins the deep petrosal nerve to form the nerve of the pterygoid canal', '經大岩神經裂孔離開顏面神經管，沿顳骨岩部前面的溝向前內走，經三叉神經節下方到破裂孔，與深岩神經合成翼管神經'],
      ['Preganglionic parasympathetic fibres to the pterygopalatine ganglion (lacrimal gland, nasal and palatal glands); taste from the palate', '到翼顎神經節的節前副交感纖維（淚腺、鼻腔與顎部腺體）；顎部味覺'])},
  {key: 'deep petrosal nerve', zh: '深岩神經',
    tubes: [{pts: [{s: '% internal carotid artery', near: [15.9, 1587.5, -2.2], off: .3}, 'junction'], r: [.32, .32]}],
    card: card(['Internal carotid plexus (postganglionic sympathetic fibres from the superior cervical ganglion)', '內頸動脈神經叢（來自上頸交感神經節的節後交感纖維）'],
      ['Leaves the plexus at the foramen lacerum and joins the greater petrosal nerve to form the nerve of the pterygoid canal', '在破裂孔處離開神經叢，與大岩神經合成翼管神經'],
      ['Sympathetic fibres that pass through the pterygopalatine ganglion without synapse to the vessels and glands of the nose, palate and orbit', '交感纖維，穿過翼顎神經節（不交換神經元）到鼻、顎與眼眶的血管與腺體'])},
  {key: 'nerve of pterygoid canal', zh: '翼管神經',
    tubes: [{pts: ['junction', [16.5, 1586.5, 8], [16.3, 1586, 16], [16, 1585.8, 24], [15.8, 1585.6, 31.9]], r: [.45, .42]}],
    card: card(['Union of the greater and deep petrosal nerves at the foramen lacerum (Vidian nerve)', '大岩神經與深岩神經在破裂孔處合成（Vidian 神經）'],
      ['Runs forwards through the pterygoid canal in the root of the pterygoid process of the sphenoid, below and medial to the foramen rotundum, to the pterygopalatine fossa', '向前穿過蝶骨翼突根部的翼管（在圓孔內下方），到翼顎窩'],
      ['Ends in the pterygopalatine ganglion (parasympathetic fibres synapse there; sympathetic fibres pass through)', '止於翼顎神經節（副交感纖維在此交換神經元，交感纖維穿過）'])},
  {key: 'lesser petrosal nerve', zh: '小岩神經',
    tubes: [{pts: [[27.5, 1578.5, -4], [25.5, 1582.5, -1], [23.5, 1586.5, 2], [23, 1586, 7], [22.6, 1583, 11], [21.8, 1578.5, 14], 'otic'], r: [.35, .32]}],
    card: card(['Tympanic plexus on the promontory of the middle ear (fibres of the glossopharyngeal nerve, through its tympanic branch)', '中耳岬上的鼓室神經叢（經鼓室神經來自舌咽神經的纖維）'],
      ['Leaves the middle ear, appears on the front of the petrous temporal bone lateral to the greater petrosal nerve, and leaves the skull through the foramen ovale (or a small canal beside it) to the otic ganglion', '離開中耳，在大岩神經外側出現於顳骨岩部前面，經卵圓孔（或其旁的小孔）出顱，到耳神經節'],
      ['Preganglionic parasympathetic fibres for the parotid gland, relayed in the otic ganglion', '支配腮腺的節前副交感纖維，在耳神經節交換神經元'])},
  {key: 'pterygopalatine nerve', zh: '翼顎神經',
    tubes: [
      {pts: [[16.2, 1589.4, 32.6], [15.9, 1588, 33], 'ppgTop'], r: [.4, .38]},
      {pts: [{n: 'Maxillary nerve.#', near: [16.8, 1589.2, 35.2]}, [16.3, 1587.9, 34.5], 'ppgTop2'], r: [.4, .38]}],
    card: card(['Maxillary nerve, in the pterygopalatine fossa; usually two short roots', '上頜神經，在翼顎窩內；通常有兩條短根'],
      ['Descend to the pterygopalatine ganglion, suspending it from the maxillary nerve', '向下連到翼顎神經節，把神經節懸掛在上頜神經下方'],
      ['Sensory fibres that pass through the ganglion without synapse to its branches (nasal, palatine, pharyngeal and orbital branches)', '感覺纖維，穿過神經節（不交換神經元）進入其各分支（鼻支、顎神經、咽神經、眶支）'])},
  {key: 'greater palatine nerve', zh: '大顎神經',
    tubes: [{pts: ['ppgBottom', [15.5, 1578, 34], [15.2, 1570, 34.2], [15, 1563, 34.4], [14.8, 1556, 34.5], {s: '% palatine bone', near: [13.5, 1547, 39], off: .7}, {s: '% maxilla', near: [11.5, 1546, 47], off: .7}, {s: '% maxilla', near: [9.5, 1546, 56], off: .7}, {s: '% maxilla', near: [7.5, 1546, 63], off: .7}], r: [.5, .3]}],
    card: card(['Pterygopalatine ganglion (sensory fibres from the maxillary nerve)', '翼顎神經節（來自上頜神經的感覺纖維）'],
      ['Descends through the greater palatine canal, leaves by the greater palatine foramen near the third molar and runs forwards in a groove of the hard palate, between the bone and the mucosa, almost to the incisor teeth', '經翼顎管（大顎管）下降，由第三大臼齒附近的大顎孔穿出，在硬顎骨與黏膜之間的溝內向前，幾乎到門齒'],
      ['Mucosa and glands of the hard palate and the palatal gums (except the front part, supplied by the nasopalatine nerve)', '硬顎黏膜與腺體、顎側牙齦（前部除外，由鼻顎神經支配）'])},
  {key: 'lesser palatine nerve', zh: '小顎神經',
    tubes: [{pts: [[15, 1562, 34.4], [15.3, 1553.5, 32], [14.5, 1549.5, 29.5], [12, 1548, 25], [9, 1547, 21]], r: [.35, .25]}],
    card: card(['Pterygopalatine ganglion; runs with the greater palatine nerve in the palatine canal', '翼顎神經節；在顎管內與大顎神經同行'],
      ['Leaves by the lesser palatine foramen behind the greater one and runs back into the soft palate', '由大顎孔後方的小顎孔穿出，向後進入軟顎'],
      ['Mucosa of the soft palate and the palatine tonsil region', '軟顎與顎扁桃體附近黏膜'])},
  {key: 'nasopalatine nerve', zh: '鼻顎神經',
    tubes: [{pts: ['ppgMedial', [12, 1586, 33], [7, 1587.5, 34], [3, 1587.5, 37], {s: 'Vomer', near: [4.5, 1580, 45], off: .6}, {s: 'Vomer', near: [4.5, 1570, 55], off: .6}, {s: 'Vomer', near: [4.5, 1562, 63], off: .6}, [1.8, 1556, 69], [1.2, 1552, 71]], r: [.4, .28]}],
    card: card(['Pterygopalatine ganglion (sensory fibres from the maxillary nerve)', '翼顎神經節（來自上頜神經的感覺纖維）'],
      ['Enters the nasal cavity through the sphenopalatine foramen, crosses the roof to the nasal septum and runs down and forwards on it (in a groove of the vomer) to the incisive canal', '經蝶顎孔進入鼻腔，越過鼻腔頂到鼻中隔，沿中隔（犁骨的溝）向前下，到切牙管'],
      ['Nasal septum; through the incisive foramen the front of the hard palate and the palatal gums of the incisor and canine teeth', '鼻中隔；經切牙孔支配硬顎前部及門齒、犬齒顎側牙齦'])},
  {key: 'pharyngeal nerve', zh: '咽神經',
    tubes: [{pts: ['ppgBack', [12, 1586.5, 28], [8.5, 1586, 22], [6, 1585, 17]], r: [.32, .25]}],
    card: card(['Pterygopalatine ganglion (sensory fibres from the maxillary nerve)', '翼顎神經節（來自上頜神經的感覺纖維）'],
      ['Runs back through the palatovaginal (pharyngeal) canal', '經顎鞘管（咽管）向後'],
      ['Mucosa of the nasopharynx behind the auditory tube', '咽鼓管後方的鼻咽黏膜'])},
  {key: 'zygomatic nerve', zh: '顴神經',
    tubes: [{pts: [{n: 'Maxillary nerve.#', near: [21, 1581.5, 40.5]}, [25, 1584, 44], [29, 1588, 48], 'zygSplit'], r: [.5, .45]}],
    card: card(['Maxillary nerve, in the pterygopalatine fossa', '上頜神經，在翼顎窩內'],
      ['Enters the orbit through the inferior orbital fissure and runs along its lateral wall; divides into the zygomaticotemporal and zygomaticofacial nerves', '經下眶裂入眶，沿眶外側壁前行；分為顴顳神經與顴面神經'],
      ['Through its branches the skin of the temple and the cheek; carries parasympathetic fibres for the lacrimal gland to the lacrimal nerve', '經兩分支支配顳部與顴部皮膚；並把支配淚腺的副交感纖維帶給淚神經'])},
  {key: 'zygomaticotemporal nerve', zh: '顴顳神經',
    tubes: [{pts: ['zygSplit', [36.5, 1594, 50.5], [40, 1597, 47], {side: [1606, 42], depth: 3}], r: [.35, .25]}],
    card: card(['Zygomatic nerve, on the lateral wall of the orbit', '顴神經，在眶外側壁'],
      ['Through a canal in the zygomatic bone into the temporal fossa; pierces the temporal fascia above the zygomatic arch', '穿過顴骨內的小管進入顳窩；在顴弓上方穿出顳筋膜'],
      ['Skin of the front of the temple', '顳前部皮膚'])},
  {key: 'zygomaticofacial nerve', zh: '顴面神經',
    tubes: [{pts: ['zygSplit', [36, 1590, 56], [40, 1586, 59], {s: '% zygomatic bone', near: [43, 1582, 66], off: 1}], r: [.35, .25]}],
    card: card(['Zygomatic nerve, on the lateral wall of the orbit', '顴神經，在眶外側壁'],
      ['Through a canal in the zygomatic bone; appears on the face through the zygomaticofacial foramen', '穿過顴骨內的小管；由顴面孔穿出到面部'],
      ['Skin over the prominence of the cheek', '顴骨隆起處皮膚'])},
  {key: 'spinal root of accessory nerve', zh: '副神經脊髓根',
    tubes: [{pts: [[5.4, 1488, -22.3], [5.5, 1500, -22.2], [5.6, 1512, -23], [5.6, 1524, -25.8], [5.5, 1535, -27.6], {n: 'Accessory nerve (XI).#', near: [5.2, 1543, -26], r: 2}], r: [.4, .55]}],
    card: card(['Lateral surface of the upper five or six cervical segments of the spinal cord, between the anterior and posterior roots', '上五、六個頸髓節段的外側面，前根與後根之間'],
      ['Ascends in the vertebral canal behind the denticulate ligament, enters the skull through the foramen magnum and joins the cranial rootlets; leaves through the jugular foramen as the accessory nerve', '在椎管內、齒狀韌帶後方上行，經枕骨大孔入顱，與延髓根絲會合；再經頸靜脈孔出顱成副神經'],
      ['Sternocleidomastoid and trapezius', '胸鎖乳突肌與斜方肌'])},
];

/** Ganglia: centre and axis (left, mm), half-lengths (mm), card. */
export const GANGLIA = [
  {key: 'geniculate ganglion', zh: '膝狀神經節', c: {n: 'Facial nerve (VII).#', near: [20.3, 1582.8, -5.5], r: 1.2}, axis: [3, 2.1, 3.6], a: 1.6, b: 1.1,
    card: card(['On the facial nerve at its bend (genu) in the facial canal of the temporal bone', '位於顏面神經在顳骨顏面神經管內轉折（膝部）處'],
      ['Gives the greater petrosal nerve; the nerve then turns back along the medial wall of the middle ear', '發出大岩神經；神經隨即轉向後，沿中耳內側壁走'],
      ['Sensory ganglion of the facial nerve: cell bodies of the taste fibres from the front two thirds of the tongue (chorda tympani) and the palate (greater petrosal nerve)', '顏面神經的感覺神經節：舌前三分之二（鼓索）與顎部（大岩神經）味覺纖維的細胞本體所在'])},
  {key: 'otic ganglion', zh: '耳神經節', c: [21.6, 1574.2, 15.2], axis: [0, 1, .25], a: 1.5, b: 1,
    card: card(['Below the foramen ovale, on the medial side of the mandibular nerve trunk', '卵圓孔下方，下頜神經主幹內側'],
      ['Receives the lesser petrosal nerve; its postganglionic fibres join the auriculotemporal nerve', '接受小岩神經；節後纖維加入耳顳神經'],
      ['Parasympathetic ganglion for the parotid gland (glossopharyngeal fibres); the nerve to medial pterygoid passes through it', '支配腮腺的副交感神經節（舌咽神經纖維）；內翼肌神經穿過此節'])},
  {key: 'pterygopalatine ganglion', zh: '翼顎神經節', c: [15.8, 1585.5, 33.5], axis: [0, 1, .1], a: 1.6, b: 1.2,
    card: card(['In the pterygopalatine fossa, below the maxillary nerve, hung from it by the pterygopalatine nerves', '位於翼顎窩，上頜神經下方，以翼顎神經懸掛於上頜神經'],
      ['Receives the nerve of the pterygoid canal; gives the palatine, nasal (including nasopalatine), pharyngeal and orbital branches', '接受翼管神經；發出顎神經、鼻支（含鼻顎神經）、咽神經與眶支'],
      ['Parasympathetic ganglion (facial nerve fibres from the greater petrosal nerve) for the lacrimal gland and the glands of the nose, palate and pharynx', '副交感神經節（經大岩神經來的顏面神經纖維），支配淚腺與鼻、顎、咽的腺體'])},
  {key: 'submandibular ganglion', zh: '下頜下神經節', c: [16.5, 1516.8, 36.3], axis: [0, 0, 1], a: 1.5, b: 1,
    filaments: [[{n: 'Lingual nerve.#', near: [18.1, 1521, 34.9]}, [17.3, 1518.7, 35.5], [16.8, 1517.6, 35.6]], [{n: 'Lingual nerve.#', near: [13.9, 1519.4, 38.2]}, [14.9, 1517.9, 37.5], [15.9, 1517.3, 37]]],
    card: card(['Hangs from the lingual nerve by two short filaments, on hyoglossus above the deep part of the submandibular gland', '以兩條短絲懸掛於舌神經下方，位於舌骨舌肌表面、下頜下腺深部上方'],
      ['Receives fibres of the chorda tympani carried by the lingual nerve; sends branches to the submandibular gland and back to the lingual nerve for the sublingual gland', '接受隨舌神經而來的鼓索纖維；發支到下頜下腺，並經舌神經到舌下腺'],
      ['Parasympathetic ganglion (facial nerve) for the submandibular and sublingual glands', '副交感神經節（顏面神經），支配下頜下腺與舌下腺'])},
];

export default function faceSmallBranches(U, w = loadWorld()) {
  const out = [], bones = boneGrid(w, {lo: [-.1, 1.42, -.15], hi: [.1, 1.72, .15]});   // last: every path is moved out of bone by the stability check's measure (scripts/lib/path-bone-clear.mjs)
  for (const S of SIDES) {
    const P = p => point(U, S, p), G = {};
    for (const g of GANGLIA) { const c = P(g.c); G[g.key] = {c, axis: unit([g.axis[0] * S.sx, g.axis[1], g.axis[2]]), a: mm(g.a), b: mm(g.b)}; }
    const pole = (k, s) => add(G[k].c, mul(G[k].axis, s * G[k].a * .6));
    const ppg = G['pterygopalatine ganglion'], named = {
      geniculate: G['geniculate ganglion'].c, junction: P([16.5, 1586.8, .5]), otic: pole('otic ganglion', 1),
      ppgTop: pole('pterygopalatine ganglion', 1), ppgTop2: add(pole('pterygopalatine ganglion', .8), [mm(.4) * S.sx, 0, mm(.5)]), ppgBottom: pole('pterygopalatine ganglion', -1),
      ppgMedial: add(ppg.c, [-mm(.8) * S.sx, mm(.5), 0]), ppgBack: add(ppg.c, [-mm(.5) * S.sx, mm(1), -mm(.8)]), zygSplit: P([32.5, 1591.5, 51.5])};
    for (const d of NERVES) {
      const geometry = d.tubes.map(t => {
        const pts = t.pts.map(p => typeof p === 'string' ? named[p] : P(p)), r0 = mm(t.r[0]), r1 = mm(t.r[1]);
        let path = spline(pts);
        if (d.solids) path = relax(U, evenly(relax(U, path, r0, r1, d.solids(S))), r0, r1, d.solids(S), {iterations: 0});
        path = clearPath(path, i => r0 + (r1 - r0) * i / (path.length - 1), bones);
        return roundTube(path, r0, r1);
      });
      out.push({name: `${S.w} ${d.key}`, zh: S.zh + d.zh, system: 'nervous', kind: 'nerve', geometry, cap: 1e9, card: d.card, refs: [], note: NOTE});
    }
    for (const g of GANGLIA) {
      const q = G[g.key], geometry = [ovoid(q.c, q.axis, q.a, q.b)];
      for (const f of g.filaments ?? []) geometry.push(roundTube(clearPath(spline(f.map(P)), () => mm(.3), bones), mm(.3), mm(.28)));
      out.push({name: `${S.w} ${g.key}`, zh: S.zh + g.zh, system: 'nervous', kind: 'ganglion', geometry, cap: 1e9, card: g.card, refs: [], note: NOTE_GANGLION});
    }
  }
  return out;
}
