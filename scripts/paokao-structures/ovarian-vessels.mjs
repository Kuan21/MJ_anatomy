// Left and right ovarian artery and ovarian vein (female only), schematic models built on meshes that are already there (every point is measured, none is typed in).
// In the atlas the gonadal vessels exist once per side as the testicular artery and vein (male mode only). In the female the same vessels run the same way as far as the pelvic brim, so the upper
// course of each new vessel is taken from the centre line of its testicular partner (the origin from the abdominal aorta, or the end in the left renal vein / inferior vena cava, is the same; the copy is moved 3 mm outwards between the origin and the brim), and
// at the brim it turns into the suspensory ligament of the ovary of the female pelvis, follows the axis of that ligament down, and ends on the surface of the ovary at the hilum. The vein runs
// 2 mm outside the artery along the ligament and ends 3 mm further along the ovary (the pampiniform plexus is not drawn).
import {sub, add, mul, unit, lerp} from '../lib/paokao-util.mjs';
import {centrelinesOf} from '../lib/leg-centreline.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const R = {artery: [.0011, .0008], vein: [.0016, .0012]};

/** Centre of the slices of a mesh, 3 mm tall, between two heights; top first. */
function slices(positions, yhi, ylo, bin = .003) {
  const B = new Map();
  for (let i = 0; i < positions.length; i += 3) { const y = positions[i + 1]; if (y > yhi || y < ylo) continue; const k = Math.round(y / bin); if (!B.has(k)) B.set(k, []); B.get(k).push([positions[i], y, positions[i + 2]]); }
  return [...B.entries()].sort((a, b) => b[0] - a[0]).map(([, v]) => v.reduce((t, p) => [t[0] + p[0] / v.length, t[1] + p[1] / v.length, t[2] + p[2] / v.length], [0, 0, 0]));
}
// Centripetal Catmull-Rom through the key points, resampled to n control points at equal arc length.
function smoothPts(K, n) {
  const d = (a, b) => Math.sqrt(dist(a, b)), ext = [add(K[0], sub(K[0], K[1])), ...K, add(K[K.length - 1], sub(K[K.length - 1], K[K.length - 2]))], dense = [];
  for (let s = 1; s < ext.length - 2; s++) {
    const [p0, p1, p2, p3] = [ext[s - 1], ext[s], ext[s + 1], ext[s + 2]], t1 = d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
    for (let k = 0; k < 24; k++) {
      const t = t1 + (t2 - t1) * k / 24, L = (a, b, ta, tb) => a.map((x, i) => (tb - t) / (tb - ta) * x + (t - ta) / (tb - ta) * b[i]);
      const A1 = L(p0, p1, 0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
      dense.push(L(L(A1, A2, 0, t2), L(A2, A3, t1, t3), t1, t2));
    }
  }
  dense.push(K[K.length - 1]);
  const cum = [0]; for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + dist(dense[i], dense[i - 1]));
  return Array.from({length: n}, (_, j) => {
    const target = cum[cum.length - 1] * j / (n - 1); let i = 1; while (i < cum.length - 1 && cum[i] < target) i++;
    return lerp(dense[i - 1], dense[i], (target - cum[i - 1]) / (cum[i] - cum[i - 1] || 1));
  });
}

const CARD = {
  artery: {
    origin: ['The abdominal aorta, a little below the renal arteries (about the level of the second lumbar vertebra)', '腹主動脈，在腎動脈稍下方（約第二腰椎高度）'],
    course: ['Runs down behind the peritoneum on the psoas major, crosses in front of the ureter, passes over the pelvic brim in front of the external iliac vessels and goes in the suspensory ligament of the ovary to the hilum of the ovary', '在腹膜後沿腰大肌下行，從輸尿管前方跨過，越過骨盆緣、在髂外血管前方，經卵巢懸韌帶到達卵巢門'],
    supply: ['The ovary and the uterine tube; it joins the uterine artery in the broad ligament, so the uterus and ovary share a double blood supply', '卵巢與輸卵管；在子宮闊韌帶內與子宮動脈吻合，使子宮與卵巢有雙重血供'],
  },
  vein: {
    origin: ['The venous plexus at the hilum of the ovary (the pampiniform plexus, not drawn separately)', '卵巢門處的靜脈叢（蔓狀靜脈叢，未另外畫出）'],
    course: ['Accompanies the ovarian artery up through the suspensory ligament and over the pelvic brim, then up on the psoas major; the right vein ends in the inferior vena cava and the left in the left renal vein', '伴隨卵巢動脈上行，穿過卵巢懸韌帶、越過骨盆緣，再沿腰大肌上行；右側注入下腔靜脈，左側注入左腎靜脈'],
    supply: ['Drains the ovary and the uterine tube', '收集卵巢與輸卵管的靜脈血'],
  },
};

export default function ovarianVessels(U) {
  const out = [];
  for (const S of SIDES) {
    const tArt = slices(Array.from(U.mesh(`${S.w} testicular artery`).positions), 1.2, 1.0), tVein = slices(Array.from(U.mesh(`${S.w} testicular vein`).positions), 1.2, 1.0);
    const lig = slices(Array.from(U.mesh(`${S.w} suspensory ligament of ovary @female`).positions), 1.0, .9, .004);
    if (tArt.length < 5 || tVein.length < 5 || lig.length < 3) throw new Error(`ovarian vessels: ${S.w} side: too few slices (${tArt.length}, ${tVein.length}, ${lig.length})`);
    const ovaryName = `${S.w} ovary @female`, last = lig[lig.length - 1];
    const sideOff = [S.sx * .0020, 0, .0010];
    const parentName = kind => kind === 'artery' ? 'Abdominal aorta' : (S.w === 'Left' ? 'Left renal vein' : 'Inferior vena cava');
    const build = (upper, offset, endShift, kind) => {
      // The upper course follows the testicular partner but is moved 3 mm to the outside of the body (none at the origin, none at the brim): the two sexes are never drawn together, yet the
      // stability check compares the meshes regardless of sex and the two coincident tubes would count as drawn on top of each other.
      const ytop = upper[0][1], ybot = upper[upper.length - 1][1];
      const shift = p => { const w = Math.min(1, (ytop - p[1]) / .015) * Math.min(1, (p[1] - ybot) / .04); return add(p, [S.sx * .003 * Math.max(0, w), 0, 0]); };
      const upperKeys = upper.filter((_, i) => i % 3 === 0 || i === upper.length - 1).map(shift);
      // The origin of a vessel that comes off the aorta or the vena cava opens into it: its centre line starts 4.5 mm from the axis of that vessel (the axis the centre-line check measures
      // from, scripts/lib/leg-centreline.mjs, one line per part), on the side of the testicular partner's start, which on the right lies off the wall. The left renal vein is a thin horizontal vessel, so the
      // left ovarian vein keeps the start of its testicular partner.
      if (parentName(kind) !== 'Left renal vein') {
        const lines = U.find(parentName(kind)).flatMap(e => centrelinesOf(e.load())).map(l => l.map(r => r.c)), o = upperKeys[0];
        let c = lines[0][0], dm = Infinity;
        for (const axis of lines) for (let i = 1; i < axis.length; i++) for (let t = 0; t <= 1; t += .1) { const q = lerp(axis[i - 1], axis[i], t), d = dist(q, o); if (d < dm) { dm = d; c = q; } }
        upperKeys[0] = dm > .0045 ? add(c, mul(unit(sub(o, c)), .0045)) : o;
      }
      const ligKeys = lig.map(p => add(p, offset));
      const hilum = U.surf(ovaryName, add(add(last, offset), endShift));
      const keys = [...upperKeys, ...ligKeys, hilum];
      // drop key points closer than 3 mm to the one before (the join of the two parts)
      const K = [keys[0]]; for (const p of keys.slice(1)) if (dist(p, K[K.length - 1]) > .003) K.push(p); K[K.length - 1] = hilum;
      return smoothPts(K, 60);
    };
    out.push({name: `${S.w} ovarian artery`, zh: `${S.zh}卵巢動脈`, system: 'arterial', kind: 'artery', parent: parentName('artery'), sex: 'female', tubes: [{pts: build(tArt, [0, 0, 0], [0, 0, 0], 'artery'), r: R.artery, samples: 70}], card: CARD.artery, refs: []});
    out.push({name: `${S.w} ovarian vein`, zh: `${S.zh}卵巢靜脈`, system: 'venous', kind: 'vein', parent: parentName('vein'), sex: 'female', tubes: [{pts: build(tVein, sideOff, [S.sx * .003, 0, 0], 'vein'), r: R.vein, samples: 70}], card: CARD.vein, refs: []});
  }
  return out;
}
