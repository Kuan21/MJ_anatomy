// Neck veins and nerves that neither atlas carries (使用者 2026-12-05, assigned to 示意模型 from the 頭頸模型 list): the external and anterior jugular veins, the ansa
// cervicalis with its superior and inferior roots, and the superior laryngeal nerve with its internal and external branches. Continuous schematic tubes that taper
// from trunk to branch, placed on landmarks measured on the atlas meshes (mandible, sternocleidomastoid, sternohyoid, hyoid, thyrohyoid membrane, inferior
// constrictor, cricothyroid, subclavian vein, vagus, hypoglossal nerve) and on the internal jugular vein and carotid arteries of the neck-vessel stream
// (public/models/neck-vessels.json.gz). Positions follow the standard textbook course; the cards say schematic model.
// The superior, middle and inferior cervical sympathetic ganglia are not here: the 頭頸模型 session builds them (PR #545).
import fs from 'node:fs';
import zlib from 'node:zlib';
import {add, sub, mul, lerp, len} from '../lib/paokao-util.mjs';

const root = new URL('../../', import.meta.url);
const SIDES = [{w: 'Left', zh: '左', sx: 1, s: 'l'}, {w: 'Right', zh: '右', sx: -1, s: 'r'}];

/** Centre line of a vessel of the neck-vessel stream: the mean of its vertices in 3 mm slices of height, with the mean radius. */
function centreline(name) {
  const data = JSON.parse(zlib.gunzipSync(fs.readFileSync(new URL('public/models/neck-vessels.json.gz', root))));
  const v = data.vessels.find(x => x.name === name); if (!v) throw new Error(`neck-schematic: no ${name} in the neck-vessel stream`);
  const P = []; for (let i = 0; i < v.positions.length; i += 3) P.push([v.positions[i], v.positions[i + 1], v.positions[i + 2]]);
  const at = y => { const s = P.filter(p => Math.abs(p[1] - y) < .003); if (!s.length) return null; const c = mul(s.reduce(add, [0, 0, 0]), 1 / s.length); return {c, r: s.reduce((a, p) => a + Math.hypot(p[0] - c[0], p[2] - c[2]), 0) / s.length}; };
  const ys = P.map(p => p[1]);
  return {at, lo: Math.min(...ys), hi: Math.max(...ys)};
}

export default function neckSchematic(U) {
  const out = [], P = (x, y, z) => [x, y, z];
  const card = (origin, course, supply) => ({origin, course, supply});
  const NOTE = ['Schematic model: a tube along the standard course, placed on landmarks measured on the atlas; the calibre is a typical value.', '示意模型：沿標準走向、依圖譜量測的標誌放置的圓管；粗細為典型值。'];
  const nearestVertex = (name, p) => U.V(name).reduce((a, q) => len(sub(q, p)) < len(sub(a, p)) ? q : a);
  for (const S of SIDES) {
    const sx = S.sx, X = (x, y, z) => P(sx * x, y, z), nm = n => `${S.w} ${n}`, zz = z => `${S.zh}${z}`;
    const ijv = centreline(`Internal jugular vein.${S.s}`);
    const front = (y, gap = .003) => { const v = ijv.at(y); return add(v.c, P(0, 0, v.r + gap)); };   // on the front of the carotid sheath (the vein lies in front here)
    const lateral = (y, gap = .004) => { const v = ijv.at(y); return add(v.c, P(sx * (v.r + gap), 0, 0)); };
    const scm = nm('sternocleidomastoid'), subclavian = nm('subclavian vein');

    // ---------- external jugular vein: from behind the angle of the mandible (posterior auricular vein and posterior division of the retromandibular vein), down
    // and back across the superficial surface of sternocleidomastoid under platysma, through the deep fascia above the clavicle into the subclavian vein
    {
      const angle = U.extreme('Mandible', X(.3, -1, -.9), {x: sx > 0 ? [.02, .2] : [-.2, -.02]});
      const start = add(angle, X(.006, -.004, -.003));
      // across the muscle: at each height, from near its front edge (above) to behind its back edge (below), on its superficial (lateral) face
      const scmV = U.V(scm);
      const across = (y, t) => { const sl = scmV.filter(p => Math.abs(p[1] - y) < .003); const z0 = Math.max(...sl.map(p => p[2])), z1 = Math.min(...sl.map(p => p[2])); return U.onSurface(scm, X(.12, y, z0 + (z1 - z0) * t), .0022); };
      const onScm = [[1.508, .3], [1.488, .55], [1.468, .8], [1.45, 1.05]].map(([y, t]) => across(y, t));
      const end = U.surf(subclavian, X(.066, 1.44, .002));
      out.push({name: nm('external jugular vein'), zh: zz('外頸靜脈'), system: 'venous', kind: 'vein',
        tubes: [{pts: [start, ...onScm, add(end, P(0, .004, 0)), end], r: [.0017, .0026], samples: 48}], note: NOTE,
        card: card(['Formed behind the angle of the mandible, in or just below the parotid gland, by the posterior auricular vein and the posterior division of the retromandibular vein', '在下頜角後方、腮腺內或其下方，由耳後靜脈與下頜後靜脈後支匯合而成'],
          ['Runs down and back across the superficial surface of sternocleidomastoid, under platysma, towards the middle of the clavicle; pierces the deep fascia above the clavicle and ends in the subclavian vein (sometimes the internal jugular vein)', '在闊頸肌深面、胸鎖乳突肌淺面向後下斜行，朝鎖骨中點；於鎖骨上方穿過深筋膜，注入鎖骨下靜脈（有時注入內頸靜脈）'],
          ['Drains the scalp behind the ear and the side of the face; it swells when the venous pressure is raised, so it is looked at to judge the jugular venous pressure', '引流耳後頭皮與顏面側部；靜脈壓升高時會怒張，臨床上用來估計頸靜脈壓'])});
    }

    // ---------- anterior jugular vein: from the submental region near the hyoid, down near the midline on sternohyoid, then above the sternum it turns out deep to
    // sternocleidomastoid to end in the external jugular vein near its termination
    {
      const sh = nm('sternohyoid');
      const down = [[.012, 1.503], [.013, 1.48], [.014, 1.455], [.015, 1.432]].map(([x, y]) => U.onSurface(sh, X(x, y, .06), .0025));
      const turn = [X(.03, 1.427, .03), X(.048, 1.43, .02)];
      const end = U.surf(subclavian, X(.06, 1.44, .006));
      out.push({name: nm('anterior jugular vein'), zh: zz('前頸靜脈'), system: 'venous', kind: 'vein',
        tubes: [{pts: [...down, ...turn, end], r: [.001, .0017], samples: 44}], note: NOTE,
        card: card(['Small veins of the submental region, near the hyoid bone', '頦下區、舌骨附近的小靜脈'],
          ['Descends near the midline on the infrahyoid muscles; just above the sternum the two are usually joined by the jugular venous arch; it then turns laterally deep to sternocleidomastoid and ends in the external jugular vein (or the subclavian vein)', '在中線附近、舌骨下肌群表面下行；在胸骨上方兩側常以頸靜脈弓相連；之後轉向外側，經胸鎖乳突肌深面注入外頸靜脈（或鎖骨下靜脈）'],
          ['Drains the skin and superficial tissues of the front of the neck; lies in the line of a tracheostomy incision', '引流頸前部皮膚與淺層組織；位於氣管造口切口的路徑上'])});
    }

    // ---------- ansa cervicalis: the superior root leaves the hypoglossal nerve where it crosses the carotid arteries and descends on the front of the carotid
    // sheath; the inferior root (C2–C3) comes down lateral to the internal jugular vein; they meet in a loop on the front of the sheath at about the cricoid level
    {
      const yLoop = 1.466, yBottom = 1.458;
      // where the hypoglossal nerve, coming down superficial to the carotid arteries, bends forwards towards the tongue (a start higher up, under the skull, was
      // carried with the head: in head extension the root was stretched to over twice its length)
      const xii = nearestVertex(`Hypoglossal nerve (XII).${S.s}`, X(.027, 1.536, .015));
      const a1 = front(yLoop), a2 = add(lateral(yLoop, .003), P(0, 0, .004)), bottom = lerp(front(yBottom, .0035), add(lateral(yBottom, .003), P(0, 0, .004)), .5);
      const sup = [xii, front(1.505, .004), front(1.49), front(1.478), a1];
      const inf = [X(.046, 1.522, -.012), lateral(1.505), lateral(1.488), lateral(1.474), a2];
      out.push({name: nm('superior root of ansa cervicalis'), zh: zz('頸神經袢上根'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: sup, r: [.0008, .0007], samples: 48}], note: NOTE,
        card: card(['C1 fibres that run with the hypoglossal nerve and leave it where it crosses the carotid arteries (descendens hypoglossi)', '隨舌下神經走行的第一頸神經纖維，在舌下神經越過頸動脈處離開（舌下神經降支）'],
          ['Descends on the front of the carotid sheath to join the inferior root in the ansa cervicalis', '沿頸動脈鞘前面下行，與下根會合成頸神經袢'],
          ['Gives the branch to the superior belly of omohyoid; through the ansa, sternohyoid and sternothyroid', '發出至肩胛舌骨肌上腹的分支；並經頸神經袢支配胸骨舌骨肌與胸骨甲狀肌'])});
      out.push({name: nm('inferior root of ansa cervicalis'), zh: zz('頸神經袢下根'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: inf, r: [.0009, .0007], samples: 36}], note: NOTE,
        card: card(['Anterior rami of the second and third cervical nerves (cervical plexus)', '第二、三頸神經前支（頸神經叢）'],
          ['Descends lateral to (or behind) the internal jugular vein, then curves forwards to join the superior root on the front of the carotid sheath', '在內頸靜脈外側（或後方）下行，再繞向前，於頸動脈鞘前面與上根會合'],
          ['With the superior root, the infrahyoid muscles except thyrohyoid', '與上根一起支配舌骨下肌群（甲狀舌骨肌除外）'])});
      out.push({name: nm('ansa cervicalis'), zh: zz('頸神經袢'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: [a1, bottom, a2], r: [.0008, .0008], samples: 16}], note: NOTE,
        card: card(['The loop formed by the superior root (C1, with the hypoglossal nerve) and the inferior root (C2–C3)', '由上根（C1，隨舌下神經）與下根（C2–C3）合成的神經袢'],
          ['Lies on the front of the carotid sheath at about the level of the cricoid cartilage, superficial to the internal jugular vein', '位於頸動脈鞘前面、約環狀軟骨高度，在內頸靜脈淺面'],
          ['Motor to sternohyoid, sternothyroid and the inferior belly of omohyoid (the infrahyoid muscles except thyrohyoid, which has its own branch of C1 from the hypoglossal nerve)', '支配胸骨舌骨肌、胸骨甲狀肌與肩胛舌骨肌下腹（舌骨下肌群中的甲狀舌骨肌另由隨舌下神經的 C1 分支支配）'])});
    }

    // ---------- superior laryngeal nerve: from the inferior ganglion of the vagus, down and forwards deep to the internal carotid artery; at the level of the greater
    // horn of the hyoid it divides: the internal branch pierces the thyrohyoid membrane, the external branch runs down on the inferior constrictor to cricothyroid
    {
      const vagus = `Vagus nerve (X).${S.s}`, v0 = nearestVertex(vagus, X(.03, 1.548, -.015));
      const split = X(.021, 1.512, -.006), mid = X(.026, 1.53, -.012);
      const tm = nm('thyrohyoid membrane'), pierce = U.onSurface(tm, X(.026, 1.503, .006), .001), inside = U.onSurface(tm, X(.026, 1.503, .006), -.002);
      const con = nm('inferior pharyngeal constrictor'), ct = `Straight part of ${S.w.toLowerCase()} cricothyroid`;
      const ext = [split, U.onSurface(con, X(.03, 1.496, -.002), .0012), U.onSurface(con, X(.03, 1.483, .0), .0012), U.onSurface(ct, X(.02, 1.472, .012), .0008)];
      out.push({name: nm('superior laryngeal nerve'), zh: zz('上喉神經'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: [v0, mid, split], r: [.0011, .001], samples: 20}], note: NOTE,
        card: card(['Vagus nerve, at its inferior ganglion just below the base of the skull', '迷走神經，在顱底下方的下神經節處發出'],
          ['Runs down and forwards deep (medial) to the internal carotid artery to the level of the greater horn of the hyoid, where it divides into the internal and external branches', '在內頸動脈深面（內側）向前下行，至舌骨大角高度分成內支與外支'],
          ['Sensation of the larynx above the vocal folds (internal branch) and the cricothyroid muscle (external branch)', '聲帶以上喉黏膜的感覺（內支）與環甲肌（外支）'])});
      out.push({name: nm('internal branch of superior laryngeal nerve'), zh: zz('上喉神經內支'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: [split, X(.022, 1.506, -.001), pierce, inside], r: [.0009, .0007], samples: 20}], note: NOTE,
        card: card(['Superior laryngeal nerve, at the level of the greater horn of the hyoid', '上喉神經，於舌骨大角高度分出'],
          ['Runs forwards and pierces the thyrohyoid membrane above the superior laryngeal artery, then lies under the mucosa of the piriform recess', '向前走，在上喉動脈上方穿過甲狀舌骨膜，之後在梨狀隱窩黏膜下'],
          ['Sensory to the mucosa of the larynx above the vocal folds (and the epiglottis region); it carries the afferent limb of the cough reflex', '聲帶以上喉黏膜（及會厭附近）的感覺；為咳嗽反射的傳入路徑'])});
      out.push({name: nm('external branch of superior laryngeal nerve'), zh: zz('上喉神經外支'), system: 'nervous', kind: 'nerve',
        tubes: [{pts: ext, r: [.0006, .0004], samples: 24}], note: NOTE,
        card: card(['Superior laryngeal nerve, at the level of the greater horn of the hyoid', '上喉神經，於舌骨大角高度分出'],
          ['Descends on the inferior pharyngeal constrictor, close to the superior thyroid artery, deep to sternothyroid, to the cricothyroid muscle', '沿咽下縮肌表面下行，靠近上甲狀腺動脈，在胸骨甲狀肌深面，到環甲肌'],
          ['Cricothyroid (tenses the vocal folds; injury in thyroid surgery lowers the pitch of the voice) and part of the inferior constrictor', '環甲肌（拉緊聲帶；甲狀腺手術時受損會使聲調變低）及部分咽下縮肌'])});
    }
  }
  return out;
}
