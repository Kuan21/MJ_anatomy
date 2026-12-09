// Small nerves and arteries of the neck that the atlas does not carry (使用者 2026-12-08, ② 頸部丙級): the transverse cervical nerve and the supraclavicular nerves of
// the cervical plexus, the superior laryngeal and cricothyroid arteries (superior thyroid artery), the submental artery (facial artery) and the suprahyoid, dorsal lingual, sublingual and deep lingual arteries (lingual artery). Left and right.
// Each is a schematic round tube along the standard course (Gray's Anatomy 1918; OpenStax Anatomy and Physiology). Waypoints are in millimetres for the left side (mirrored
// for the right) and are placed on landmarks measured on this atlas:
//   [x, y, z]                  absolute point
//   {s: '% mesh', near, off}   the point of a mesh nearest to `near`, moved `off` mm along its outward normal (negative: inside); % = Left/Right, $ = left/right
//   {scm: [y, t], off}         on sternocleidomastoid at height y, a fraction t of the way from its posterior (0) to its anterior (1) border, `off` mm along its normal
//   {under: '% mesh', at: [x, z], depth}   below the under surface of a mesh (a ray from below)
//   {skin: [x, y], depth}      under the skin of the front of the neck and chest, `depth` mm deep (a ray from the front)
// The arteries start inside their parent, the superior thyroid, facial and lingual arteries of the external carotid branches (eca-branches.mjs, schematic, rebuilt here
// from their tubes). The superficial and deep branches of the transverse cervical artery are in the atlas as the superficial cervical and dorsal scapular arteries
// (required-structure aliases, docs/required-structures/aliases.json). The nerves start at the nerve point of the neck (behind the middle of the posterior border of
// sternocleidomastoid), where the great auricular and lesser occipital nerves of the atlas come out. Every path is moved out of bone by the stability check's own measure
// (scripts/lib/path-bone-clear.mjs).
import {sub, add, mul, unit, len} from '../lib/paokao-util.mjs';
import ecaBranches, {spline, roundTube} from './eca-branches.mjs';
import {loadWorld} from '../lib/paokao-world.mjs';
import {boneGrid, clearPath} from '../lib/path-bone-clear.mjs';

const SIDES = [{w: 'Left', l: 'left', zh: '左', sx: 1, s: 'l'}, {w: 'Right', l: 'right', zh: '右', sx: -1, s: 'r'}];
const NOTE = ['Schematic model: a tube along the standard course, placed on landmarks measured on the atlas; the calibre is a typical value.', '示意模型：沿標準走向、依圖譜量測的標誌放置的圓管；粗細為典型值。'];
const mm = v => v / 1000;
const card = (origin, course, supply) => ({origin, course, supply});
// the nerve point of the neck: deep to the posterior border of sternocleidomastoid, where the great auricular (lowest point 39.3, 1457.9, -2.8) and lesser occipital
// (36.8, 1461.9, -4.0) nerves come out
const ERB = [38.5, 1459, -5.5];

/** Parents: atlas meshes or external carotid branches. `parent` names one; `at` is the waypoint the branch leaves nearest to (or 'end': continues from its last ring). */
const ITEMS = [
  // ---------- cervical plexus, cutaneous branches
  {key: 'transverse cervical nerve', zh: '橫頸神經', system: 'nervous', kind: 'nerve',
    tubes: [
      {pts: [ERB, [42.5, 1460.5, -1], {scm: [1461, .08], off: -1.3}, {scm: [1461, .18], off: -1.8}, {scm: [1461.5, .3], off: -1.4}, {scm: [1462, .5], off: .8}, {scm: [1463, .7], off: .8}, {scm: [1463.5, .9], off: .8}, [24.5, 1464, 27]], r: [.7, .5]},
      {pts: [[24.5, 1464, 27], {skin: [19, 1478], depth: 3}, {skin: [14, 1490], depth: 3}], r: [.45, .3]},
      {pts: [[24.5, 1464, 27], {skin: [21, 1450], depth: 3}, {skin: [15, 1436], depth: 3}], r: [.45, .3]}],
    card: card(['Cervical plexus (C2 and C3), at the nerve point of the neck behind the middle of the posterior border of sternocleidomastoid', '頸神經叢（C2、C3），在胸鎖乳突肌後緣中點後方的頸部神經點'],
      ['Turns round the posterior border of sternocleidomastoid and runs forwards across the muscle, deep to the external jugular vein and platysma; at the front border it divides into ascending and descending branches', '繞過胸鎖乳突肌後緣，橫越肌肉表面向前，走在外頸靜脈與頸闊肌深面；到肌肉前緣分成升支與降支'],
      ['Skin of the front of the neck, from the mandible to the sternum', '頸前部皮膚，從下頜骨到胸骨'])},
  // The branches cross the clavicle to the skin of the chest and shoulder: bound like the other soft tissue of the shoulder (the 'path' field of the arm rig), so the part on and
  // beyond the clavicle goes with it when the arm is raised (unbound, it stayed 4–5 cm behind the clavicle in shoulder abduction).
  {key: 'supraclavicular nerves', zh: '鎖骨上神經', system: 'nervous', kind: 'nerve', binding: S => ({name: `${S.w} supraclavicular nerves`, side: S.l, profile: 'path'}),
    tubes: [
      {pts: [ERB, [42, 1452, -6], [46, 1442, -3.5]], r: [.8, .65]},
      {pts: [[46, 1442, -3.5], [44.5, 1440, 1.5], {scm: [1437, .45], off: 1.8}, {scm: [1428, .75], off: 2.5}, {s: '% clavicle', near: [27, 1418, 50], off: 3}, {skin: [25, 1388], depth: 3}], r: [.5, .3]},
      {pts: [[46, 1442, -3.5], [54, 1436, 0], [64, 1430, 9], {s: '% clavicle', near: [69, 1420, 35], off: 3}, {skin: [68, 1392], depth: 3}], r: [.5, .3]},
      {pts: [[46, 1442, -3.5], [58, 1441, 3], [78, 1436, -2], {s: '% clavicle', near: [96, 1440, -8], off: 3}, {skin: [102, 1408], depth: 3}], r: [.5, .3]}],
    card: card(['Cervical plexus (C3 and C4), as one trunk at the nerve point of the neck behind the posterior border of sternocleidomastoid', '頸神經叢（C3、C4），在胸鎖乳突肌後緣的頸部神經點以一總幹發出'],
      ['Descends across the posterior triangle under platysma and divides into medial, intermediate and lateral branches that cross in front of the clavicle', '在頸闊肌深面經頸後三角下行，分成內側、中間、外側三支，越過鎖骨前面'],
      ['Skin over the clavicle, the upper chest down to the second rib, and the shoulder', '鎖骨表面、上胸部（到第二肋）與肩部皮膚'])},
  // ---------- superior thyroid artery
  {key: 'superior laryngeal artery', zh: '上喉動脈', system: 'arterial', kind: 'artery', parent: '% superior thyroid artery',
    tubes: [{from: 'superior thyroid artery', pts: [[30, 1497.5, 8], [25, 1499.5, 5], [21.5, 1499.8, 4], {s: '% thyrohyoid membrane', near: [18, 1499.3, 4.5], off: 1}, {s: '% thyrohyoid membrane', near: [18, 1499.3, 4.5], off: -2}], r: [.6, .4]}],
    card: card(['Superior thyroid artery, near its origin below the greater horn of the hyoid', '上甲狀腺動脈起始段附近，舌骨大角下方'],
      ['Runs forwards with the internal branch of the superior laryngeal nerve, below it, and pierces the thyrohyoid membrane into the larynx', '與上喉神經內支同行（在神經下方）向前，穿過甲狀舌骨膜進入喉'],
      ['Mucosa and muscles of the larynx above the vocal folds', '聲帶以上的喉黏膜與喉肌'])},
  {key: 'cricothyroid artery', zh: '環甲動脈', system: 'arterial', kind: 'artery', parent: '% superior thyroid artery',
    tubes: [{from: 'superior thyroid artery', pts: [[18.5, 1479, 14.5], {s: 'Straight part of $ cricothyroid', near: [12, 1478, 25], off: .8}, {s: 'Median cricothyroid ligament', near: [4, 1477.5, 25], off: .9}, [1.5, 1478, 17.9]], r: [.4, .3]}],
    card: card(['Superior thyroid artery, beside the thyroid cartilage', '上甲狀腺動脈，在甲狀軟骨外側'],
      ['Runs medially across the upper part of the cricothyroid muscle to the median cricothyroid ligament, where it meets the artery of the other side', '向內橫越環甲肌上部到環甲正中韌帶，與對側同名動脈相接'],
      ['Cricothyroid muscle and the mucosa below the vocal folds; it lies in the way of an emergency cricothyrotomy', '環甲肌與聲帶以下的黏膜；緊急環甲膜切開時位於切口路徑上'])},
  // ---------- facial artery
  {key: 'submental artery', zh: '頦下動脈', system: 'arterial', kind: 'artery', parent: '% facial artery',
    tubes: [{from: 'facial artery', pts: [[24, 1506.5, 40], {under: '% mylohyoid', at: [12, 47], depth: 1.4}, {under: '% mylohyoid', at: [8, 53], depth: 1.6}, [6.5, 1498.5, 61], [6, 1497.2, 66.5]], r: [.9, .5]}],
    card: card(['Facial artery, where it leaves the submandibular gland below the mandible', '顏面動脈，在下頜骨下方離開頜下腺處'],
      ['Runs forwards on the superficial surface of mylohyoid below the body of the mandible, then turns up over the chin', '在下頜體下方、下頜舌骨肌表面向前，再繞過下頜下緣到頦部'],
      ['Mylohyoid, the anterior belly of digastric, the submandibular and sublingual glands and the skin and muscles of the chin', '下頜舌骨肌、二腹肌前腹、頜下腺與舌下腺，以及頦部的皮膚與肌肉'])},
  // ---------- lingual artery
  {key: 'suprahyoid artery', zh: '舌骨上動脈', system: 'arterial', kind: 'artery', parent: '% lingual artery',
    tubes: [{from: 'lingual artery', pts: [[21, 1518.5, 12], [17, 1517.6, 20], {s: 'Hyoid bone', near: [10, 1522, 30], off: 1.1}, [2.5, 1520.4, 26.5]], r: [.4, .28]}],
    card: card(['Lingual artery, above the greater horn of the hyoid', '舌動脈，在舌骨大角上方'],
      ['Runs forwards along the upper border of the hyoid bone, superficial to hyoglossus, and meets the artery of the other side', '沿舌骨上緣、在舌骨舌肌淺面向前，與對側同名動脈相接'],
      ['Muscles attached to the upper border of the hyoid', '附著於舌骨上緣的肌肉'])},
  {key: 'dorsal lingual artery', zh: '舌背動脈', system: 'arterial', kind: 'artery', parent: '% lingual artery',
    tubes: [{from: 'lingual artery', pts: [[12, 1525, 24.5], [11.2, 1532, 25.5], [10, 1538.5, 28], [8.5, 1541.5, 31]], r: [.6, .35]}],
    card: card(['Lingual artery, deep to hyoglossus (usually two or three small branches)', '舌動脈，在舌骨舌肌深面（通常兩到三條小支）'],
      ['Ascend deep to hyoglossus to the back of the dorsum of the tongue', '在舌骨舌肌深面上行到舌背後部'],
      ['Mucosa of the back of the tongue, the palatine tonsil, the soft palate and the epiglottis', '舌後部黏膜、顎扁桃體、軟顎與會厭'])},
  {key: 'sublingual artery', zh: '舌下動脈', system: 'arterial', kind: 'artery', parent: '% lingual artery',
    tubes: [{from: 'lingual artery', pts: [[7.6, 1523.5, 45], [8.2, 1522, 51], [8, 1522, 57], [7.5, 1522.5, 62]], r: [.65, .4]}],
    card: card(['Lingual artery, at the anterior border of hyoglossus', '舌動脈，在舌骨舌肌前緣'],
      ['Runs forwards between genioglossus and mylohyoid, beside the sublingual gland', '在頦舌肌與下頜舌骨肌之間、舌下腺旁向前'],
      ['Sublingual gland, mylohyoid, the floor of the mouth and the gums of the lower jaw', '舌下腺、下頜舌骨肌、口腔底與下頜牙齦'])},
  {key: 'deep lingual artery', zh: '舌深動脈', system: 'arterial', kind: 'artery', parent: '% lingual artery',
    tubes: [{from: 'lingual artery', end: true, pts: [[4.8, 1527.5, 56], [4, 1526, 62], [3.2, 1525.2, 67]], r: [.8, .45]}],
    card: card(['Lingual artery: its terminal part, beyond the anterior border of hyoglossus', '舌動脈：越過舌骨舌肌前緣之後的終末段'],
      ['Runs forwards on the under surface of the tongue beside the frenulum, between genioglossus and the inferior longitudinal muscle, to the tip', '在舌下面、舌繫帶兩旁，於頦舌肌與下縱肌之間向前到舌尖'],
      ['Body and tip of the tongue', '舌體與舌尖'])},
];

/** Centre line of a tube built by roundTube (12 sides, two cap centres last) with the mean radius of each ring. */
function tubeLine(g, sides = 12) {
  const P = g.positions, n = (P.length / 3 - 2) / sides, c = [], r = [];
  for (let i = 0; i < n; i++) {
    const q = [0, 0, 0]; for (let j = 0; j < sides; j++) for (let a = 0; a < 3; a++) q[a] += P[(i * sides + j) * 3 + a] / sides;
    let d = 0; for (let j = 0; j < sides; j++) d += Math.hypot(P[(i * sides + j) * 3] - q[0], P[(i * sides + j) * 3 + 1] - q[1], P[(i * sides + j) * 3 + 2] - q[2]) / sides;
    c.push(q); r.push(d);
  }
  return {c, r};
}

export default function neckSmallBranches(U, w = loadWorld()) {
  const out = [], bones = boneGrid(w, {lo: [-.16, 1.24, -.13], hi: [.16, 1.56, .1]});
  const eca = ecaBranches(U);
  for (const S of SIDES) {
    const X = p => [mm(p[0] * S.sx), mm(p[1]), mm(p[2])], name = n => n.replace('%', S.w).replace('$', S.l), scmV = U.V(`${S.w} sternocleidomastoid`);
    const P = p => {
      if (Array.isArray(p)) return X(p);
      if (p.s) return U.onSurface(name(p.s), X(p.near), mm(p.off));
      if (p.scm) {   // across the muscle at a height: between its back and front borders, on its superficial (lateral) face (as the external jugular vein, neck-schematic.mjs)
        const sl = scmV.filter(q => Math.abs(q[1] - mm(p.scm[0])) < .003), z0 = Math.min(...sl.map(q => q[2])), z1 = Math.max(...sl.map(q => q[2]));
        const h = U.rayHit(`${S.w} sternocleidomastoid`, [mm(120) * S.sx, mm(p.scm[0]), z0 + (z1 - z0) * p.scm[1]], [-S.sx, 0, 0]); if (!h) throw new Error(`neck-small-branches: no sternocleidomastoid at ${p.scm}`);
        const nl = Math.hypot(...h.normal), out = h.normal[0] * S.sx > 0 ? 1 : -1;   // the side facing the ray is the superficial face
        return add(h.point, mul(h.normal, out * mm(p.off) / nl));
      }
      if (p.under) { const h = U.rayHit(name(p.under), [mm(p.at[0] * S.sx), 1.40, mm(p.at[1])], [0, 1, 0]); if (!h) throw new Error(`neck-small-branches: nothing above ${p.at}`); return [h.point[0], h.point[1] - mm(p.depth), h.point[2]]; }
      if (p.skin) { const h = U.rayHit('Skin', [mm(p.skin[0] * S.sx), mm(p.skin[1]), .4], [0, 0, -1]); if (!h) throw new Error(`neck-small-branches: no skin at ${p.skin}`); return [h.point[0], h.point[1], h.point[2] - mm(p.depth)]; }
      throw new Error('neck-small-branches: bad waypoint');
    };
    const parents = {};
    for (const k of ['superior thyroid artery', 'facial artery', 'lingual artery']) parents[k] = tubeLine(eca.find(e => e.name === `${S.w} ${k}`).geometry[0]);
    for (const d of ITEMS) {
      const geometry = d.tubes.map(t => {
        let pts = t.pts.map(P);
        if (t.from) {   // the first point lies inside the parent: on its centre line nearest to the first waypoint (or at its end), moved halfway to the wall towards the branch
          const b = parents[t.from];
          if (t.end) { const i = Math.max(0, b.c.length - 4); pts = [b.c[i], ...pts]; }
          else {
            let i = 0, best = Infinity; for (let k = 2; k < b.c.length - 2; k++) { const e = len(sub(b.c[k], pts[0])); if (e < best) { best = e; i = k; } }
            pts = [add(b.c[i], mul(unit(sub(pts[0], b.c[i])), b.r[i] * .5)), ...pts];
          }
        }
        const r0 = mm(t.r[0]), r1 = mm(t.r[1]);
        let path = spline(pts);
        path = clearPath(path, i => r0 + (r1 - r0) * i / (path.length - 1), bones);
        return roundTube(path, r0, r1);
      });
      // `parent` only documents the source vessel here: the carotid tree (#509 branches, neck vessels) is not in the viewer's path-from-the-root table
      // (app/mj-vessel-parents.json), so a parent link would end the chain at a stray vessel (scripts/test-vessel-path.mjs). The tube still starts inside its parent.
      out.push({name: `${S.w} ${d.key}`, zh: S.zh + d.zh, system: d.system, kind: d.kind, ...(d.binding ? {binding: d.binding(S)} : {}), geometry, cap: 1e9, card: d.card, refs: [], note: NOTE});
    }
  }
  return out;
}
