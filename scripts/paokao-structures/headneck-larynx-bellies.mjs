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
import {fieldPatch} from '../lib/paokao-util.mjs';

export const LIFT = .0005;
/** A belly drawn as its own mesh (and the vocal fold on the vocal ligament and vocalis) is marked whole, less END (m) at each end of its long axis: lifted along the
 * normals, the full mesh would come out longer than the structure it lies on. */
export const END = .0015;
/** BodyParts3D meshes of each belly of digastric (each one already a separate mesh). */
export const BELLIES = {Left: {anterior: 'FJ1555', posterior: 'FJ1578'}, Right: {anterior: 'FJ1556', posterior: 'FJ1579'}};
/** Height (m) of the intermediate tendon of omohyoid: the muscle is narrowest at y 1448–1456 mm, at the level of the cricoid cartilage beneath sternocleidomastoid. */
export const OMOHYOID = {SPLIT_Y: 1.452};
/** Heights (m) on thyro-arytenoid that face the cavity of the larynx (normal pointing to the midline more than MEDIAL): the ventricle between the folds, the vestibular fold above.
 * These two marks are lifted WALL_LIFT (about the thickness of the mucosa over the muscle) instead of LIFT: the medial surface of thyro-arytenoid is gently curved, and at LIFT the
 * marks stay within the coincident-face gap of the muscle's own neighbouring faces (scripts/lib/stability-static.mjs, zfight). */
export const LARYNX = {VENTRICLE: [1.4835, 1.4860], VESTIBULAR: [1.4860, 1.4905], MEDIAL: .5, WALL_LIFT: .0012, ERROR: .0001};
/** The two wall marks are cut along a smooth border (fieldPatch, as the regions of the thyroid gland): inside where the height is within the band and the vertex normal
 * points to the midline more than MEDIAL; FIELD_SCALE (m) turns the normal term into a distance like the height terms. The laryngeal marks are 1 to 2 mm across, so they are
 * simplified to LARYNX.ERROR instead of the .4 mm of the larger marks. */
export const FIELD_SCALE = .004;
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

/** The connected pieces of a mesh with at least KEEP of the vertices of its largest piece (drops the small stray pieces a field cut leaves on a thin, folded mesh). */
const KEEP = .1;
function largePieces(m) {
  const n = m.positions.length / 3, up = Int32Array.from({length: n}, (_, i) => i), root = i => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; };
  for (let t = 0; t < m.indices.length; t += 3) { up[root(m.indices[t])] = root(m.indices[t + 1]); up[root(m.indices[t + 1])] = root(m.indices[t + 2]); }
  const size = new Map(); for (let i = 0; i < n; i++) size.set(root(i), (size.get(root(i)) ?? 0) + 1);
  const big = Math.max(...size.values()), I = [];
  for (let t = 0; t < m.indices.length; t += 3) if (size.get(root(m.indices[t])) >= KEEP * big) I.push(m.indices[t], m.indices[t + 1], m.indices[t + 2]);
  return {positions: m.positions, indices: Uint32Array.from(I)};
}

export default function headneckLarynxBellies(U) {
  const out = [], byId = (name, id) => { const e = U.find(name).find(x => x.id === id); if (!e) throw new Error(`headneck-larynx-bellies: ${name} has no mesh ${id}`); return e.load(); };
  // a whole mesh (or meshes) marked, less END at both ends of the long axis of its box
  const whole = (m, P = m.positions) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
    const ax = [0, 1, 2].reduce((a, k) => hi[k] - lo[k] > hi[a] - lo[a] ? k : a, 0);
    return patch(m, tr => [tr.a, tr.b, tr.c].every(v => v[ax] > lo[ax] + END && v[ax] < hi[ax] - END), LIFT);
  };
  const wholeOf = g => whole(meshOf(g.positions, g.indices));
  const join = gs => { const P = [], I = []; for (const g of gs) { const b = P.length / 3; P.push(...g.positions); for (const i of g.indices) I.push(i + b); } return meshOf(Float32Array.from(P), Uint32Array.from(I)); };
  const cy = tr => (tr.a[1] + tr.b[1] + tr.c[1]) / 3;
  for (const [W, zh, sx] of [['Left', '左', 1], ['Right', '右', -1]]) {
    const muscle = (key, mzh, host, geometry, hostIds) => out.push({name: `${W} ${key}`, zh: zh + mzh, system: 'muscular', kind: 'region', errorAbs: .0004, cap: 1e9, geometry: [geometry], card: MUSCLE_CARD, refs: [], note: NOTE_MUSCLE, parent: `${W} ${host}`, ...(hostIds ? {hostIds} : {})});
    muscle('anterior belly of digastric', '二腹肌前腹', 'digastric', wholeOf(byId(`${W} digastric`, BELLIES[W].anterior)), [BELLIES[W].anterior]);
    muscle('posterior belly of digastric', '二腹肌後腹', 'digastric', wholeOf(byId(`${W} digastric`, BELLIES[W].posterior)), [BELLIES[W].posterior]);
    const omo = meshOf(U.mesh(`${W} omohyoid`).positions, U.mesh(`${W} omohyoid`).indices);
    muscle('superior belly of omohyoid', '肩胛舌骨肌上腹', 'omohyoid', patch(omo, tr => cy(tr) >= OMOHYOID.SPLIT_Y, LIFT));
    muscle('inferior belly of omohyoid', '肩胛舌骨肌下腹', 'omohyoid', patch(omo, tr => cy(tr) < OMOHYOID.SPLIT_Y, LIFT));
    const L = LARYNX_MESHES[W], vocal = join(L.vocal.map((id, i) => byId(`${W} ${i ? 'vocalis' : 'vocal ligament'}`, id))), wall = join(L.wall.map(id => byId(`${W} thyro-arytenoid`, id)));
    const band = ([lo, hi]) => (p, n) => Math.min(p[1] - lo, hi - p[1], n ? (-sx * n[0] - LARYNX.MEDIAL) * FIELD_SCALE : 1);
    const wallMark = range => largePieces(fieldPatch(wall, band(range), {off: LARYNX.WALL_LIFT}));
    // each mark follows the mesh it is cut from (parent) and is checked against those meshes (hostIds)
    for (const [key, geometry, parent, hostIds] of [['vocal fold', whole(vocal), 'vocal ligament', L.vocal], ['vestibular fold', wallMark(LARYNX.VESTIBULAR), 'thyro-arytenoid', L.wall], ['laryngeal ventricle', wallMark(LARYNX.VENTRICLE), 'thyro-arytenoid', L.wall]]) {
      const [lzh, card] = LARYNX_CARDS[key];
      out.push({name: `${W} ${key}`, zh: zh + lzh, system: 'respiratory', kind: 'region', errorAbs: LARYNX.ERROR, cap: 1e9, geometry: [geometry], card, refs: [], note: NOTE_LARYNX, parent: `${W} ${parent}`, hostIds});
    }
  }
  return out;
}
