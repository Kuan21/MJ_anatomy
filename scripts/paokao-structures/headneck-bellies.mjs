// Parts of two neck muscles that the atlas has only as part of a larger structure, marked on the surface of the atlas meshes (kind 'region', lifted
// LIFT along their normals; the marks keep the meshes' own triangles and vertices, so they move with the head rig exactly like the structure they lie on):
//  - the anterior and posterior bellies of digastric: BodyParts3D already draws each belly as its own mesh under the name of the whole muscle (BELLIES.digastric); the small
//    piece between them is the intermediate tendon and belongs to neither belly;
//  - the superior and inferior bellies of omohyoid: one BodyParts3D mesh; the intermediate tendon is where the muscle is narrowest, beneath sternocleidomastoid (OMOHYOID.SPLIT_Y);
//    the triangles above it are the superior belly, those below the inferior belly.
// Positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only; the final check is the user's.
import {meshOf, patch} from '../lib/heart-geom.mjs';

export const LIFT = .0005;
/** A belly drawn as its own mesh is marked whole, less END (m) at each end of its long axis: lifted along the
 * normals, the full mesh would come out longer than the structure it lies on. */
export const END = .0015;
/** BodyParts3D meshes of each belly of digastric (each one already a separate mesh). */
export const BELLIES = {Left: {anterior: 'FJ1555', posterior: 'FJ1578'}, Right: {anterior: 'FJ1556', posterior: 'FJ1579'}};
/** Height (m) of the intermediate tendon of omohyoid: the muscle is narrowest at y 1448–1456 mm, at the level of the cricoid cartilage beneath sternocleidomastoid. */
export const OMOHYOID = {SPLIT_Y: 1.452};

const NOTE_MUSCLE = ['A part of the muscle marked on its surface in this atlas.', '在本圖譜肌肉表面標示的部分。'];
const MUSCLE_CARD = {origin: ['', ''], insertion: ['', ''], nerve: ['', ''], action: ['', '']};   // the card shown is the muscle card of the part (app/mj-muscle-facts-parts.ts)

export default function headneckBellies(U) {
  const out = [], byId = (name, id) => { const e = U.find(name).find(x => x.id === id); if (!e) throw new Error(`headneck-bellies: ${name} has no mesh ${id}`); return e.load(); };
  // a whole mesh (or meshes) marked, less END at both ends of the long axis of its box
  const whole = (m, P = m.positions) => {
    const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
    const ax = [0, 1, 2].reduce((a, k) => hi[k] - lo[k] > hi[a] - lo[a] ? k : a, 0);
    return patch(m, tr => [tr.a, tr.b, tr.c].every(v => v[ax] > lo[ax] + END && v[ax] < hi[ax] - END), LIFT);
  };
  const wholeOf = g => whole(meshOf(g.positions, g.indices));
  const cy = tr => (tr.a[1] + tr.b[1] + tr.c[1]) / 3;
  for (const [W, zh] of [['Left', '左'], ['Right', '右']]) {
    const muscle = (key, mzh, host, geometry, hostIds) => out.push({name: `${W} ${key}`, zh: zh + mzh, system: 'muscular', kind: 'region', errorAbs: .0004, cap: 1e9, geometry: [geometry], card: MUSCLE_CARD, refs: [], note: NOTE_MUSCLE, parent: `${W} ${host}`, ...(hostIds ? {hostIds} : {})});
    muscle('anterior belly of digastric', '二腹肌前腹', 'digastric', wholeOf(byId(`${W} digastric`, BELLIES[W].anterior)), [BELLIES[W].anterior]);
    muscle('posterior belly of digastric', '二腹肌後腹', 'digastric', wholeOf(byId(`${W} digastric`, BELLIES[W].posterior)), [BELLIES[W].posterior]);
    const omo = meshOf(U.mesh(`${W} omohyoid`).positions, U.mesh(`${W} omohyoid`).indices);
    muscle('superior belly of omohyoid', '肩胛舌骨肌上腹', 'omohyoid', patch(omo, tr => cy(tr) >= OMOHYOID.SPLIT_Y, LIFT));
    muscle('inferior belly of omohyoid', '肩胛舌骨肌下腹', 'omohyoid', patch(omo, tr => cy(tr) < OMOHYOID.SPLIT_Y, LIFT));
  }
  return out;
}
