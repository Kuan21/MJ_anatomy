// Two parts of the neck that the atlas has only as part of a larger structure:
//  - the sternal and clavicular heads of sternocleidomastoid: regions of the atlas muscle (BodyParts3D) marked on its surface. Near its lower end the mesh is already two bands,
//    one coming down to the manubrium close to the midline and one to the clavicle further out; below the level where they meet (HEADS.MEET_Y) the triangles nearer the midline
//    than HEADS.SPLIT_X are the sternal head and the others the clavicular head, lifted HEADS.LIFT along their normals (marks, kind 'region').
//  - the superior, middle and inferior cervical sympathetic ganglia: the sympathetic trunk of the atlas (Z-Anatomy nervous model) carries one small identical bead per segment,
//    not ganglia of their own shape, so each ganglion is a schematic ovoid (GANGLIA) on the trunk, its long axis along it (see GANGLIA for where each one sits).
// Positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only; the final check is the user's.
import {sub, add, mul, unit, cross, len} from '../lib/paokao-util.mjs';
import {meshOf, patch} from '../lib/heart-geom.mjs';

export const HEADS = {MEET_Y: 1.442, SPLIT_X: .026, LIFT: .0005};
/** The three cervical sympathetic ganglia (schematic). Middle and inferior: centred on the bead of the trunk nearest Y (m), axis between the beads above and below it.
 * Superior: the trunk of the atlas stops at the level of the fourth cervical vertebra, below this ganglion, so the spindle is put on the upper end of the trunk and continues
 * it upwards (its lower pole on the end of the trunk). Semi-axes (m) along the trunk and across it. */
export const GANGLIA = [
  {key: 'superior', zh: '上頸交感神經節', top: true, ALONG: .013, ACROSS: .0032},
  {key: 'middle', zh: '中頸交感神經節', Y: 1.4733, ALONG: .0028, ACROSS: .0018},
  {key: 'inferior', zh: '下頸交感神經節', Y: 1.4427, ALONG: .0045, ACROSS: .0026},
];
export const GANGLION = {RINGS: 18, SIDES: 16};

const SCM = {
  'sternal head of sternocleidomastoid': ['胸鎖乳突肌胸骨頭', {
    origin: ['Sternocleidomastoid', '胸鎖乳突肌'],
    course: ['The medial head: arises by a rounded tendon from the front of the manubrium of the sternum and runs up and back to join the clavicular head; the whole muscle inserts on the lateral surface of the mastoid process and the lateral half of the superior nuchal line', '內側的頭：以圓形肌腱起自胸骨柄前面，向後上與鎖骨頭會合；整塊肌肉止於乳突外側面與上項線外側半'],
    supply: ['Clavicular head (the other head); accessory nerve (spinal root) supplies the muscle; the small gap between the two heads above the sternoclavicular joint lies over the internal jugular vein', '鎖骨頭（另一個頭）；肌肉由副神經（脊髓根）支配；兩頭之間、胸鎖關節上方的小空隙深面是內頸靜脈']}],
  'clavicular head of sternocleidomastoid': ['胸鎖乳突肌鎖骨頭', {
    origin: ['Sternocleidomastoid', '胸鎖乳突肌'],
    course: ['The lateral head: arises as a broad flat band from the upper surface of the medial third of the clavicle and runs up, behind the sternal head, to join it; the whole muscle inserts on the lateral surface of the mastoid process and the lateral half of the superior nuchal line', '外側的頭：以寬扁肌束起自鎖骨內側三分之一的上面，向上走到胸骨頭後方與之會合；整塊肌肉止於乳突外側面與上項線外側半'],
    supply: ['Sternal head (the other head); accessory nerve (spinal root) supplies the muscle; the small gap between the two heads above the sternoclavicular joint lies over the internal jugular vein', '胸骨頭（另一個頭）；肌肉由副神經（脊髓根）支配；兩頭之間、胸鎖關節上方的小空隙深面是內頸靜脈']}],
};
const GANGLION_CARDS = {
  superior: {
    origin: ['Upper end of the sympathetic trunk, in front of the transverse processes of the second and third cervical vertebrae; the largest of the three cervical ganglia (about 2.5–3 cm, spindle-shaped)', '交感神經幹上端，位於第二、三頸椎橫突前方；三個頸交感神經節中最大（約 2.5–3 公分，紡錘形）'],
    course: ['Lies behind the internal carotid artery and the carotid sheath, on longus capitis; its upper end sends the internal carotid nerve up along the artery into the skull', '位於內頸動脈與頸動脈鞘後方、頭長肌前面；上端發出內頸動脈神經，沿動脈進入顱內'],
    supply: ['Grey rami to the upper four cervical nerves; branches along the internal and external carotid arteries (to the head: pupil dilator, sweat glands, blood vessels), to the pharyngeal plexus and the superior cardiac nerve', '灰交通支到上四對頸神經；沿內、外頸動脈的分支（到頭部：瞳孔放大肌、汗腺、血管）、到咽叢的分支與上心神經'],
  },
  middle: {
    origin: ['Sympathetic trunk at the level of the sixth cervical vertebra, often near the loop of the inferior thyroid artery; the smallest of the three and sometimes absent', '交感神經幹上，約在第六頸椎高度，常靠近下甲狀腺動脈的彎曲處；三者中最小，有時不存在'],
    course: ['Joined to the inferior ganglion by the trunk and by the ansa subclavia, a loop that passes in front of the subclavian artery', '經交感神經幹與繞過鎖骨下動脈前方的鎖骨下袢連到下頸交感神經節'],
    supply: ['Grey rami to the fifth and sixth cervical nerves, branches to the thyroid gland and the middle cardiac nerve', '灰交通支到第五、六頸神經，到甲狀腺的分支與中心神經'],
  },
  inferior: {
    origin: ['Sympathetic trunk, in front of the transverse process of the seventh cervical vertebra and the neck of the first rib; it often fuses with the first thoracic ganglion into the cervicothoracic (stellate) ganglion', '交感神經幹上，位於第七頸椎橫突與第一肋頸前方；常與第一胸神經節融合成頸胸（星狀）神經節'],
    course: ['Lies behind the origin of the vertebral artery from the subclavian artery and above the dome of the pleura; joined to the middle cervical ganglion by the trunk and by the ansa subclavia around the subclavian artery', '位於鎖骨下動脈發出椎動脈處的後方、胸膜頂上方；經交感神經幹與繞過鎖骨下動脈的鎖骨下袢連到中頸交感神經節'],
    supply: ['Grey rami to the C7 and C8 spinal nerves, branches along the vertebral and subclavian arteries, and the inferior cardiac nerve to the cardiac plexus', '灰交通支到第七、第八頸神經，沿椎動脈與鎖骨下動脈的分支，以及到心叢的下心神經'],
  },
};
const NOTE_MARK = ['A region marked on the surface of sternocleidomastoid of this atlas.', '在本圖譜胸鎖乳突肌表面標示的區域。'];
const NOTE_SCHEMATIC = ['Schematic model: an ovoid placed on the sympathetic trunk at the level of the ganglion; size is a typical value.', '示意模型：在神經節所在高度、交感神經幹上放置的卵圓形；大小為典型值。'];

/** Closed ovoid (ellipsoid) around c with long axis `ax`. */
function ovoid(c, ax, a, b, rings, sides) {
  const z = unit(ax), x = unit(cross(Math.abs(z[1]) < .9 ? [0, 1, 0] : [1, 0, 0], z)), y = cross(z, x), positions = [], indices = [];
  for (let i = 0; i <= rings; i++) { const t = Math.PI * i / rings, r = Math.sin(t) * b, h = -Math.cos(t) * a;
    for (let j = 0; j < sides; j++) { const p = 2 * Math.PI * j / sides; positions.push(...add(add(c, mul(z, h)), add(mul(x, Math.cos(p) * r), mul(y, Math.sin(p) * r)))); } }
  for (let i = 0; i < rings; i++) for (let j = 0; j < sides; j++) { const p = i * sides + j, q = i * sides + (j + 1) % sides, s = p + sides, u = q + sides; indices.push(p, s, q, q, s, u); }
  return {positions: new Float32Array(positions), indices: new Uint32Array(indices)};
}

/** Centres of the connected pieces of a mesh (the beads of the sympathetic trunk). */
function pieces(m) {
  const P = m.positions, I = m.indices, nv = P.length / 3, par = Int32Array.from({length: nv}, (_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); par[f(I[i + 1])] = a; par[f(I[i + 2])] = a; }
  const sum = new Map(); for (let v = 0; v < nv; v++) { const r = f(v), s = sum.get(r) ?? [0, 0, 0, 0]; s[0] += P[v * 3]; s[1] += P[v * 3 + 1]; s[2] += P[v * 3 + 2]; s[3]++; sum.set(r, s); }
  return [...sum.values()].map(s => [s[0] / s[3], s[1] / s[3], s[2] / s[3]]).sort((a, b) => b[1] - a[1]);
}

export default function headneckNeckParts(U) {
  const out = [];
  for (const [W, zh, sx] of [['Left', '左', 1], ['Right', '右', -1]]) {
    // whole triangles of the muscle (not a refined patch): the mark keeps the muscle's own vertices, so the skin weights of the head rig move it exactly like the muscle
    // (a refined patch with a smooth border had sub-millimetre edges that the soft neck field pulled apart in head flexion and extension)
    const mesh = meshOf(U.mesh(`${W} sternocleidomastoid`).positions, U.mesh(`${W} sternocleidomastoid`).indices), cy = tr => (tr.a[1] + tr.b[1] + tr.c[1]) / 3, cx = tr => Math.abs((tr.a[0] + tr.b[0] + tr.c[0]) / 3);
    for (const [key, keep] of [['sternal head of sternocleidomastoid', tr => cy(tr) < HEADS.MEET_Y && cx(tr) < HEADS.SPLIT_X], ['clavicular head of sternocleidomastoid', tr => cy(tr) < HEADS.MEET_Y && cx(tr) >= HEADS.SPLIT_X]]) {
      const [hz, card] = SCM[key];
      out.push({name: `${W} ${key}`, zh: zh + hz, system: 'muscular', kind: 'region', errorAbs: .0004, cap: 1e9, geometry: [patch(mesh, keep, HEADS.LIFT)], card, refs: [], note: NOTE_MARK, parent: `${W} sternocleidomastoid`});
    }
    const trunkName = `${W === 'Left' ? 'l' : 'r'}`, beads = pieces(U.mesh(`Ganglia of sympathetic trunk.${trunkName}`)).filter(c => c[0] * sx > 0);
    for (const g of GANGLIA) {
      let c, axis;
      if (g.top) {
        // upper end of the trunk and its direction over the last 15 mm; the spindle's lower pole sits on the end
        const T = U.V(`Sympathetic trunk.${trunkName}`).filter(p => p[0] * sx > 0), top = T.reduce((a, p) => p[1] > a[1] ? p : a), below = T.filter(p => Math.abs(p[1] - (top[1] - .015)) < .002);
        const b = [0, 1, 2].map(k => below.reduce((s2, p) => s2 + p[k], 0) / below.length); axis = unit(sub(top, b)); c = add(top, mul(axis, g.ALONG * .9));
      } else {
        let k = 0; for (let i = 1; i < beads.length; i++) if (Math.abs(beads[i][1] - g.Y) < Math.abs(beads[k][1] - g.Y)) k = i;
        c = beads[k]; axis = sub(beads[Math.max(0, k - 1)], beads[Math.min(beads.length - 1, k + 1)]);
        if (Math.abs(c[1] - g.Y) > .004 || len(axis) < .005) throw new Error(`headneck-neck-parts: no trunk bead near ${g.Y} on the ${W} side`);
      }
      out.push({name: `${W} ${g.key} cervical ganglion`, zh: zh + g.zh, system: 'nervous', kind: 'ganglion', cap: 1e9, geometry: [ovoid(c, axis, g.ALONG, g.ACROSS, GANGLION.RINGS, GANGLION.SIDES)], card: GANGLION_CARDS[g.key], refs: [], note: NOTE_SCHEMATIC});
    }
  }
  return out;
}
