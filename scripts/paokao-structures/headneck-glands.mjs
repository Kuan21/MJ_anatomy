// Glands of the head and neck that BodyParts3D does not have: thyroid gland (with its isthmus and pyramidal lobe marked on its surface), the four parathyroid glands, and the
// parotid gland with its accessory gland and duct. The shapes are the Z-Anatomy visceral model (CC BY-SA 4.0), vendored in scripts/data/zanatomy-head-neck.json.gz by
// scripts/extract-zanatomy-headneck.mjs and already registered to the atlas frame (similarity fitted on the hyoid, the laryngeal cartilages and the cervical vertebrae for the
// neck; on the mandible, the maxillae, the atlas and the axis for the face). The texts are written for this atlas; positions were checked against public sources (Gray's
// Anatomy 1918, OpenStax) for position only, and the final check is the user's.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {fieldPatch} from '../lib/paokao-util.mjs';

const data = JSON.parse(gunzipSync(fs.readFileSync(new URL('../data/zanatomy-head-neck.json.gz', import.meta.url))));
const f32 = (s, T) => { const buf = Buffer.from(s, 'base64'); return new T(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)); };
const MODEL = ['The shape follows an open anatomical model of this structure, placed on the bones and cartilages of this atlas.', '形狀依開放解剖模型的對應構造，並對位到本圖譜的骨骼與軟骨。'];
const MARK = ['A region marked on the surface of the thyroid gland of this atlas.', '在本圖譜甲狀腺表面標示的區域。'];
/** Isthmus and pyramidal lobe: triangles of the thyroid gland near the midline, below / above this height (m). The pyramidal lobe of the model rises from the left part of the
 * isthmus towards the hyoid bone, as it usually does; the isthmus lies in front of the 2nd to 4th tracheal rings. */
/** The open model places the thyroid gland high: its isthmus lies level with the cricoid cartilage and the lower poles do not go below it. Public sources (Gray's Anatomy 1918,
 * OpenStax) put the isthmus over the 2nd to 4th tracheal rings and the lower poles at about the 5th or 6th ring, so the gland and the parathyroid glands on its back are moved
 * down by THYROID_DROP (m) as one group (shape unchanged): the isthmus then lies just below the cricoid cartilage of this atlas. */
export const THYROID_DROP = .012;
export const THYROID_MARKS = {MIDLINE: .0062, SPLIT_Y: 1.478 - THYROID_DROP, LIFT: .0005};

const CARDS = {
  'Thyroid gland': ['甲狀腺', 'endocrine', 'gland', {
    origin: ['In the front of the lower neck: two lobes on the sides of the larynx and trachea (from the thyroid cartilage down to about the 5th or 6th tracheal ring), joined in front by the isthmus', '頸前下部：兩葉位於喉與氣管兩側（由甲狀軟骨向下到約第五、六氣管環），在前方以峽部相連'],
    course: ['Wrapped in the pretracheal layer of the deep cervical fascia, so it moves with the larynx when swallowing; covered by the infrahyoid muscles; the common carotid artery and the internal jugular vein lie behind and lateral to each lobe, and the recurrent laryngeal nerve runs in the groove between the trachea and the oesophagus behind it', '包在頸深筋膜氣管前層內，吞嚥時隨喉上下移動；前面有舌骨下肌群覆蓋；每葉後外側為總頸動脈與內頸靜脈，喉返神經在其後方的氣管食道溝內走行'],
    supply: ['Superior thyroid artery (from the external carotid) and inferior thyroid artery (from the thyrocervical trunk); drained by the superior, middle and inferior thyroid veins', '上甲狀腺動脈（頸外動脈分支）與下甲狀腺動脈（甲狀頸動脈幹分支）；由上、中、下甲狀腺靜脈引流']}],
  'Isthmus of thyroid gland': ['甲狀腺峽部', 'endocrine', 'region', {
    origin: ['Thyroid gland', '甲狀腺'],
    course: ['The narrow band of thyroid tissue that joins the two lobes in front of the trachea, at about the 2nd to 4th tracheal rings, below the cricoid cartilage', '在氣管前方連接兩葉的狹窄甲狀腺組織，約在第二到第四氣管環前方、環狀軟骨下方'],
    supply: ['Trachea behind it; branches of the superior thyroid arteries run along its upper border', '後方為氣管；上甲狀腺動脈的分支沿其上緣走行']}],
  'Pyramidal lobe of thyroid gland': ['甲狀腺錐狀葉', 'endocrine', 'region', {
    origin: ['Thyroid gland', '甲狀腺'],
    course: ['An inconstant slender lobe that rises from the isthmus, usually from its left part, towards the hyoid bone; a remnant of the thyroglossal duct along which the gland descended in development', '不一定存在的細長小葉，由峽部（多在左側）向上朝舌骨延伸；是胚胎期甲狀腺下降路徑（甲狀舌管）的遺跡'],
    supply: ['Isthmus below it; a fibrous or muscular band may continue it up to the hyoid bone', '下方為峽部；其上方可有纖維或肌性束帶連到舌骨']}],
  'superior parathyroid gland': ['上副甲狀腺', 'endocrine', 'gland', {
    origin: ['On the back of the upper part of each lobe of the thyroid gland, at about the level of the cricoid cartilage', '每側甲狀腺葉後面的上部，約在環狀軟骨高度'],
    course: ['A small flat oval gland between the fibrous capsule of the thyroid and its fascial sheath; its position is fairly constant', '扁橢圓形的小腺體，位於甲狀腺纖維被膜與筋膜鞘之間；位置較固定'],
    supply: ['Usually the inferior thyroid artery (sometimes a branch from the superior thyroid artery)', '多由下甲狀腺動脈供應（有時來自上甲狀腺動脈的分支）']}],
  'inferior parathyroid gland': ['下副甲狀腺', 'endocrine', 'gland', {
    origin: ['On the back of the lower part of each lobe of the thyroid gland, near the entry of the inferior thyroid artery', '每側甲狀腺葉後面的下部，靠近下甲狀腺動脈進入處'],
    course: ['A small flat oval gland; its position varies more than that of the superior gland because it descends further in development', '扁橢圓形的小腺體；因胚胎期下降較遠，位置比上副甲狀腺多變'],
    supply: ['Inferior thyroid artery', '下甲狀腺動脈']}],
  'parotid gland': ['耳下腺', 'digestive', 'gland', {
    origin: ['The largest salivary gland, below and in front of the ear: between the ramus of the mandible in front and the mastoid process and sternocleidomastoid behind, from the zygomatic arch down to below the angle of the mandible', '最大的唾液腺，位於耳的前下方：前為下頜支，後為乳突與胸鎖乳突肌，上起顴弓、下到下頜角下方'],
    course: ['Enclosed in the parotid sheath of the deep cervical fascia; the facial nerve and its branches divide it into a superficial and a deep part; the external carotid artery (with its terminal branches) and the retromandibular vein run through its deep part', '包在頸深筋膜形成的耳下腺鞘內；顏面神經及其分支把它分成淺部與深部；頸外動脈（及其終支）與下頜後靜脈穿過其深部'],
    supply: ['Branches of the external carotid artery; parasympathetic secretory fibres from the glossopharyngeal nerve reach it through the otic ganglion and the auriculotemporal nerve', '頸外動脈的分支；副交感分泌纖維來自舌咽神經，經耳神經節與耳顳神經到達']}],
  'accessory parotid gland': ['副耳下腺', 'digestive', 'gland', {
    origin: ['A small detached part of the parotid gland on the masseter, above the parotid duct', '位於咬肌表面、耳下腺管上方的一小塊分離耳下腺組織'],
    course: ['Drains through small ducts into the parotid duct', '經小管注入耳下腺管'],
    supply: ['Transverse facial artery', '顏面橫動脈']}],
  'parotid duct': ['耳下腺管', 'digestive', 'gland', {
    origin: ['Leaves the front of the parotid gland', '由耳下腺前緣發出'],
    course: ['Runs forward across the masseter about a finger-breadth below the zygomatic arch, turns round its front border, pierces the buccinator and opens into the mouth opposite the upper second molar tooth', '在顴弓下方約一橫指處橫越咬肌向前，繞過咬肌前緣，穿過頰肌，開口於口腔內上排第二顆臼齒對面'],
    supply: ['Carries the saliva of the parotid gland into the mouth', '把耳下腺分泌的唾液送入口腔']}],
};

export default function headneckGlands() {
  const out = [];
  for (const m of data.meshes) {
    const side = /^Left /.test(m.name) ? 'left' : /^Right /.test(m.name) ? 'right' : null, bare = m.name.replace(/^(Left|Right) /, '');
    const c = CARDS[m.name] ?? CARDS[bare]; if (!c) continue;
    const [zh, system, kind, card] = c, geometry = {positions: f32(m.positions, Float32Array), indices: f32(m.indices, Uint32Array)};
    if (/thyroid gland|parathyroid gland/i.test(m.name)) for (let i = 1; i < geometry.positions.length; i += 3) geometry.positions[i] -= THYROID_DROP;
    out.push({name: m.name, zh: (side === 'left' ? '左' : side === 'right' ? '右' : '') + zh, system, kind, model: 'zanatomy', cap: 1e9, geometry: [geometry], card, refs: [], note: MODEL});
    if (m.name === 'Thyroid gland') {
      // the isthmus and the pyramidal lobe: regions of the same mesh near the midline, below and above SPLIT_Y, cut along a smooth border and lifted LIFT (marks, kind 'region')
      const half = p => THYROID_MARKS.MIDLINE - Math.abs(p[0]);
      for (const [name, field] of [['Isthmus of thyroid gland', p => Math.min(half(p), THYROID_MARKS.SPLIT_Y - p[1])], ['Pyramidal lobe of thyroid gland', p => Math.min(half(p), p[1] - THYROID_MARKS.SPLIT_Y)]]) {
        const [mzh, msys, mkind, mcard] = CARDS[name];
        out.push({name, zh: mzh, system: msys, kind: mkind, model: 'zanatomy', errorAbs: .0004, parent: 'Thyroid gland', geometry: [fieldPatch(geometry, field, {off: THYROID_MARKS.LIFT})], card: mcard, refs: [], note: MARK});
      }
    }
  }
  return out;
}
