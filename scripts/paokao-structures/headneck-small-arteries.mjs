// Ascending cervical artery, ascending palatine artery and tonsillar branch of the facial artery (schematic round tubes), left and right.
// The atlas has none of them. Their courses follow the standard anatomical descriptions and are placed on landmarks measured on this atlas (millimetres, left side; x mirrored for the right):
//   Ascending cervical artery: from the inferior thyroid artery where it turns medially (about C6; the origin lies above the part that the load-time subclavian shift moves), up along the medial border of scalenus anterior, medial to the phrenic nerve, in front of
//   the transverse processes, to about C3-C4 on the front of longus capitis.
//   Ascending palatine artery: from the facial artery close to its origin, up on the side wall of the pharynx between styloglossus and stylopharyngeus (outside the superior constrictor),
//   then to the upper border of the superior constrictor beside levator veli palatini, where it enters the soft palate (the tube ends there).
//   Tonsillar branch: from the facial artery a little further on, up on the outside of the superior constrictor, then through it to the lateral surface of the palatine tonsil.
// The two facial branches start inside the facial artery as drawn by eca-branches.mjs, so the junction has no gap; bones and laryngeal cartilages are never entered (the same relaxation).
import {sub, add, mul, unit, len} from '../lib/paokao-util.mjs';
import {BRANCHES, SIDES, SOLIDS, buildBranches, spline, relax, roundTube, SIDES_OF_TUBE} from './eca-branches.mjs';

const NOTE = ['Schematic vessel: its course follows the standard description and it starts from its parent artery as drawn here; calibre and the smallest twigs are typical values.', '示意血管：走向依標準解剖描述，由本站畫出的母動脈發出；管徑為典型值，最細小的分支未畫出。'];
const VERTEBRAE = ['Axis', 'Third cervical vertebra', 'Fourth cervical vertebra', 'Fifth cervical vertebra', 'Sixth cervical vertebra', 'Seventh cervical vertebra'];

export const FACIAL_BRANCHES = [
  {key: 'ascending palatine artery', en: 'ascending palatine artery', zh: '升顎動脈', r: [.7, .4],
    pts: [[32, 1525, 7], [31.5, 1532, 9], [31, 1541, 10], [30, 1549, 10], [28.5, 1555, 8], [26, 1560.5, 7], [24.2, 1564, 6.5]],
    card: {origin: ['Facial artery, close to its origin from the external carotid artery', '顏面動脈，靠近其由頸外動脈發出處'],
      course: ['Ascends on the side wall of the pharynx between styloglossus and stylopharyngeus, outside the superior constrictor; near the skull base it passes over the upper border of the superior constrictor beside levator veli palatini to reach the soft palate', '沿咽側壁、在莖突舌肌與莖突咽肌之間上行，位於上咽縮肌外面；接近顱底時隨提顎帆肌越過上咽縮肌上緣，到達軟顎'],
      supply: ['Soft palate, the palatine glands, the palatine tonsil and the auditory tube region of the pharynx', '軟顎、顎腺、顎扁桃與咽部咽鼓管附近']}},
  {key: 'tonsillar branch of facial artery', en: 'tonsillar branch of facial artery', zh: '面動脈扁桃支', r: [.6, .35],
    pts: [[31, 1530, 13], [32.5, 1537, 15], [31.5, 1542, 16], [27.5, 1543, 16.5], [24, 1542.5, 16.5]],
    card: {origin: ['Facial artery in the neck, near the origin of the ascending palatine artery', '顏面動脈在頸部的分支，靠近上行顎動脈起點'],
      course: ['Ascends on the outside of the superior constrictor, then pierces it to reach the lateral surface of the palatine tonsil', '在上咽縮肌外面上行，再穿過上咽縮肌到達顎扁桃外側面'],
      supply: ['Palatine tonsil (its main artery) and the root of the tongue', '顎扁桃（其主要動脈）與舌根']}},
];
const ORIGINS = {'ascending palatine artery': {from: 'facial artery'}, 'tonsillar branch of facial artery': {from: 'facial artery'}};

// ascending cervical artery: waypoints after the origin (left side, mm)
export const ASCENDING_CERVICAL = {r: [.7, .4], originY: 1463.6, pts: [[32.5, 1467, -2], [30.5, 1471, -5], [28.5, 1476, -7.5], [26.5, 1486, -6.5], [25, 1495, -5.5], [24.6, 1500, -5.8], [24.4, 1505, -5.5]]};
const ASCENDING_CERVICAL_CARD = {origin: ['Inferior thyroid artery, where it turns medially behind the carotid sheath (sometimes the thyrocervical trunk)', '甲狀腺下動脈在頸動脈鞘後方轉向內側處（有時直接起自甲狀頸動脈幹）'],
  course: ['Ascends along the medial border of scalenus anterior, medial to the phrenic nerve and in front of the anterior tubercles of the transverse processes, onto longus capitis', '沿前斜角肌內側緣上行，位於膈神經內側、頸椎橫突前結節前方，再到頭長肌前面'],
  supply: ['Prevertebral and scalene muscles; spinal branches enter the vertebral canal through the intervertebral foramina', '椎前肌與斜角肌；脊髓支經椎間孔進入椎管']};

const mirror = (p, sx) => [p[0] * sx, p[1], p[2]];

export default function headneckSmallArteries(U) {
  const out = [];
  for (const S of SIDES) {
    // the facial artery exactly as eca-branches.mjs builds it, then the two branches from it
    const built = buildBranches(U, S, BRANCHES.filter(d => d.key === 'facial artery'));
    buildBranches(U, S, FACIAL_BRANCHES, built, ORIGINS, [`${S.w} lateral plate of pterygoid process`, `${S.w} medial plate of pterygoid process`]);
    for (const def of FACIAL_BRANCHES) {
      const {path, r0, r1, flare} = built[def.key];
      out.push({name: `${S.w} ${def.en}`, zh: `${S.zh}${def.zh}`, system: 'arterial', kind: 'artery', parent: `External carotid artery.${S.s}`,   // as the other branches of eca-branches.mjs: the external carotid artery is drawn at load time, not a structure of the table, so no path is listed above it
        geometry: [roundTube(path, r0, r1, SIDES_OF_TUBE, flare)], cap: 1e9, card: def.card, refs: [], note: NOTE});
    }
    // ascending cervical artery: the first ring sits inside the inferior thyroid artery (the centre of its cross-section at originY)
    const ita = U.mesh(`${S.w} inferior thyroid artery`), y = ASCENDING_CERVICAL.originY / 1000, ring = [];
    for (const t of ita.tris) for (const p of [t.a, t.b, t.c]) if (Math.abs(p[1] - y) < .001) ring.push(p);
    if (!ring.length) throw new Error(`headneck-small-arteries: no inferior thyroid artery at y ${y}`);
    const origin = [0, 1, 2].map(k => ring.reduce((s, p) => s + p[k], 0) / ring.length);
    const pts = ASCENDING_CERVICAL.pts.map(p => mirror(p, S.sx).map(v => v / 1000)), r0 = ASCENDING_CERVICAL.r[0] / 1000, r1 = ASCENDING_CERVICAL.r[1] / 1000;
    const path = relax(U, spline([origin, ...pts]), r0, r1, [...SOLIDS(S), ...VERTEBRAE]);
    out.push({name: `${S.w} ascending cervical artery`, zh: `${S.zh}升頸動脈`, system: 'arterial', kind: 'artery', parent: `${S.w} inferior thyroid artery`,
      geometry: [roundTube(path, r0, r1, SIDES_OF_TUBE)], cap: 1e9, card: ASCENDING_CERVICAL_CARD, refs: [], note: NOTE});
  }
  return out;
}
