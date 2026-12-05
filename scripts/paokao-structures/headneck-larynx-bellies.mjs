// Parts of the larynx and of two neck muscles that the atlas has only as part of a larger structure, marked on the surface of the atlas meshes (kind 'region', lifted
// LIFT along their normals; the marks keep the meshes' own triangles and vertices, so they move with the head rig exactly like the structure they lie on):
//  - the anterior and posterior bellies of digastric: BodyParts3D already draws each belly as its own mesh under the name of the whole muscle (BELLIES.digastric); the small
//    piece between them is the intermediate tendon and belongs to neither belly;
//  - the superior and inferior bellies of omohyoid: one BodyParts3D mesh; the intermediate tendon is where the muscle is narrowest, beneath sternocleidomastoid (OMOHYOID.SPLIT_Y);
//    the triangles above it are the superior belly, those below the inferior belly;
//  - the vocal fold, the vestibular fold and the laryngeal ventricle: the atlas has the vocal ligament, vocalis and thyro-arytenoid but no mucosa. The vocal fold is marked on the
//    vocal ligament and vocalis; the vestibular fold and the ventricle on the surface of thyro-arytenoid that faces the cavity of the larynx, above (LARYNX.VESTIBULAR) and
//    between (LARYNX.VENTRICLE) the folds. These three are schematic: they show where the structure lies, not its own shape.
// Positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only; the final check is the user's.
import {meshOf, patch} from '../lib/heart-geom.mjs';

export const LIFT = .0005;
/** BodyParts3D meshes of each belly of digastric (each one already a separate mesh). */
export const BELLIES = {Left: {anterior: 'FJ1555', posterior: 'FJ1578'}, Right: {anterior: 'FJ1556', posterior: 'FJ1579'}};
/** Height (m) of the intermediate tendon of omohyoid: the muscle is narrowest at y 1448–1456 mm, at the level of the cricoid cartilage beneath sternocleidomastoid. */
export const OMOHYOID = {SPLIT_Y: 1.452};
/** Heights (m) on thyro-arytenoid that face the cavity of the larynx (normal pointing to the midline more than MEDIAL): the ventricle between the folds, the vestibular fold above. */
export const LARYNX = {VENTRICLE: [1.4835, 1.4860], VESTIBULAR: [1.4860, 1.4905], MEDIAL: .5};
/** BodyParts3D meshes of the larynx the folds are marked on, per side. */
export const LARYNX_MESHES = {Left: {vocal: ['FJ2787', 'FJ2788'], wall: ['FJ2784', 'FJ2785']}, Right: {vocal: ['FJ2805', 'FJ2806'], wall: ['FJ2802', 'FJ2803']}};

const NOTE_MUSCLE = ['A part of the muscle marked on its surface in this atlas.', '在本圖譜肌肉表面標示的部分。'];
const NOTE_LARYNX = ['Schematic: a region marked on the surface of the laryngeal muscles and ligament of this atlas, which has no mucosa of the larynx; it shows where the structure lies, not its own shape.', '示意：本圖譜沒有喉黏膜，此區域標示在喉內肌與韌帶表面，表示構造所在位置，不是它本身的形狀。'];
const MUSCLE_CARD = {origin: ['', ''], insertion: ['', ''], nerve: ['', ''], action: ['', '']};   // the card shown is the muscle card of the part (app/mj-muscle-facts-parts.ts)
const LARYNX_CARDS = {
  'vocal fold': ['聲帶襞', {
    origin: ['Larynx', '喉'],
    course: ['The lower pair of folds in the cavity of the larynx, running from the inner surface of the thyroid cartilage near the angle back to the vocal process of the arytenoid cartilage; the vocal ligament (upper free edge of the conus elasticus) and vocalis covered by thin mucosa; the gap between the two folds is the rima glottidis', '喉腔內下方的一對皺襞，由甲狀軟骨角內面向後到杓狀軟骨聲帶突；由聲帶韌帶（彈性圓錐的上游離緣）與聲帶肌構成，外覆薄黏膜；兩側聲帶襞之間的裂隙是聲門裂'],
    supply: ['Vestibular fold above it, separated by the laryngeal ventricle; recurrent laryngeal nerve (all intrinsic muscles except cricothyroid; sensation below the folds); inferior laryngeal artery', '上方為前庭襞，兩者之間隔著喉室；喉返神經（除環甲肌外的喉內肌，及聲帶以下的感覺）；下喉動脈']}],
  'vestibular fold': ['前庭襞', {
    origin: ['Larynx', '喉'],
    course: ['The upper pair of folds (false vocal cords), thicker and softer than the vocal folds and set further from the midline; each covers the vestibular ligament, from the thyroid cartilage near the angle to the anterolateral surface of the arytenoid cartilage; the gap between them is the rima vestibuli', '上方的一對皺襞（假聲帶），比聲帶襞厚而軟、離中線較遠；內含前庭韌帶，由甲狀軟骨角附近到杓狀軟骨前外側面；兩側之間的裂隙是前庭裂'],
    supply: ['Laryngeal ventricle below it, then the vocal fold; internal branch of the superior laryngeal nerve (sensation above the vocal folds); superior laryngeal artery', '下方為喉室，再下為聲帶襞；喉上神經內支（聲帶以上的感覺）；上喉動脈']}],
  'laryngeal ventricle': ['喉室', {
    origin: ['Larynx', '喉'],
    course: ['The recess on each side of the cavity of the larynx between the vestibular fold above and the vocal fold below; it extends laterally and, in front, up between the vestibular fold and the thyroid cartilage as the laryngeal saccule, whose glands moisten the vocal folds', '喉腔兩側、位於上方前庭襞與下方聲帶襞之間的隱窩；向外側延伸，前部向上伸入前庭襞與甲狀軟骨之間形成喉小囊，其腺體分泌黏液濕潤聲帶'],
    supply: ['Vestibular fold above, vocal fold below, thyro-arytenoid lateral to it; internal branch of the superior laryngeal nerve', '上為前庭襞，下為聲帶襞，外側為甲杓肌；喉上神經內支']}],
};

export default function headneckLarynxBellies(U) {
  const out = [], byId = (name, id) => { const e = U.find(name).find(x => x.id === id); if (!e) throw new Error(`headneck-larynx-bellies: ${name} has no mesh ${id}`); return e.load(); };
  const whole = g => patch(meshOf(g.positions, g.indices), () => true, LIFT);
  const join = gs => { const P = [], I = []; for (const g of gs) { const b = P.length / 3; P.push(...g.positions); for (const i of g.indices) I.push(i + b); } return meshOf(Float32Array.from(P), Uint32Array.from(I)); };
  const normalX = tr => { const u = [tr.b[0] - tr.a[0], tr.b[1] - tr.a[1], tr.b[2] - tr.a[2]], v = [tr.c[0] - tr.a[0], tr.c[1] - tr.a[1], tr.c[2] - tr.a[2]], n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; return n[0] / Math.hypot(...n); };
  const cy = tr => (tr.a[1] + tr.b[1] + tr.c[1]) / 3;
  for (const [W, zh, sx] of [['Left', '左', 1], ['Right', '右', -1]]) {
    const muscle = (key, mzh, host, geometry) => out.push({name: `${W} ${key}`, zh: zh + mzh, system: 'muscular', kind: 'region', errorAbs: .0004, cap: 1e9, geometry: [geometry], card: MUSCLE_CARD, refs: [], note: NOTE_MUSCLE, parent: `${W} ${host}`});
    muscle('anterior belly of digastric', '二腹肌前腹', 'digastric', whole(byId(`${W} digastric`, BELLIES[W].anterior)));
    muscle('posterior belly of digastric', '二腹肌後腹', 'digastric', whole(byId(`${W} digastric`, BELLIES[W].posterior)));
    const omo = meshOf(U.mesh(`${W} omohyoid`).positions, U.mesh(`${W} omohyoid`).indices);
    muscle('superior belly of omohyoid', '肩胛舌骨肌上腹', 'omohyoid', patch(omo, tr => cy(tr) >= OMOHYOID.SPLIT_Y, LIFT));
    muscle('inferior belly of omohyoid', '肩胛舌骨肌下腹', 'omohyoid', patch(omo, tr => cy(tr) < OMOHYOID.SPLIT_Y, LIFT));
    const L = LARYNX_MESHES[W], vocal = join(L.vocal.map((id, i) => byId(`${W} ${i ? 'vocalis' : 'vocal ligament'}`, id))), wall = join(L.wall.map(id => byId(`${W} thyro-arytenoid`, id)));
    const medial = tr => -sx * normalX(tr) > LARYNX.MEDIAL, band = ([lo, hi]) => tr => medial(tr) && cy(tr) >= lo && cy(tr) < hi;
    for (const [key, geometry] of [['vocal fold', patch(vocal, () => true, LIFT)], ['vestibular fold', patch(wall, band(LARYNX.VESTIBULAR), LIFT)], ['laryngeal ventricle', patch(wall, band(LARYNX.VENTRICLE), LIFT)]]) {
      const [lzh, card] = LARYNX_CARDS[key];
      out.push({name: `${W} ${key}`, zh: zh + lzh, system: 'respiratory', kind: 'region', errorAbs: .0004, cap: 1e9, geometry: [geometry], card, refs: [], note: NOTE_LARYNX});
    }
  }
  return out;
}
