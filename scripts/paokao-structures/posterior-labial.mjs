// Left and right posterior labial nerve and posterior labial artery (female only), schematic continuous tubes built on meshes that are already there (every point is measured, none is typed in).
// The nerve is the perineal branch of the pudendal nerve: it starts at the cut end of the pudendal nerve of its side (the front end of the pudendal canal, scripts/lib/nerve-trim.mjs), joins the internal
// pudendal artery 20 mm in front of that end and follows it forward on its outer side, then runs forward in the superficial perineal pouch just below the bulb of the vestibule. The artery is the branch of the internal pudendal artery (the superficial perineal artery) that follows the same way a little
// closer to the bulb. The labia themselves are not modelled in the atlas, so both end beside the front half of the bulb, where they turn out into the labia. Both are kept clear of the hip bone.
import {sub, add, mul, unit, smoothPts} from '../lib/paokao-util.mjs';
import {catMesh} from './perineal-muscles.mjs';
import {trimFor} from '../lib/nerve-trim.mjs';

const SIDES = [{w: 'Right', s: 'r', sx: -1, zh: '右'}, {w: 'Left', s: 'l', sx: 1, zh: '左'}];
const KEEP = .0009;
export const R_NERVE = [.0010, .0005], R_ARTERY = [.0010, .0005];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CARD_N = {
  origin: ['Perineal nerve, a branch of the pudendal nerve (S2–S4), given off in the pudendal canal', '會陰神經（陰部神經 S2–S4 的分支），在陰部管內分出'],
  course: ['Runs forward beside the internal pudendal artery into the superficial perineal pouch, passes below the bulb of the vestibule and turns out into the labia', '沿內陰部動脈前行進入淺會陰囊，經前庭球下方，再轉向外進入陰唇'],
  supply: ['Skin of the labia majora and minora (their back part) and the lower vestibule', '大、小陰唇（後部）與前庭下部的皮膚感覺'],
};
const CARD_A = {
  origin: ['Superficial perineal artery, a branch of the internal pudendal artery', '會陰淺動脈（內陰部動脈的分支）'],
  course: ['Leaves the internal pudendal artery near the pudendal canal, runs forward in the superficial perineal pouch below the bulb of the vestibule and turns out into the labia', '在陰部管附近離開內陰部動脈，於淺會陰囊內經前庭球下方向前，再轉向外進入陰唇'],
  supply: ['Skin and fat of the labia majora and minora (their back part) and the bulb of the vestibule', '大、小陰唇（後部）的皮膚與脂肪，以及前庭球'],
};

export default function posteriorLabial(U, prior) {
  const out = [], find = (name, sex) => prior.find(q => q.name === name && (!sex || q.sex === sex));
  const verts = P => { const v = []; for (let i = 0; i < P.length; i += 3) v.push([P[i], P[i + 1], P[i + 2]]); return v; };
  for (const S of SIDES) {
    const ipa = find(`${S.w} internal pudendal artery`), bulb = find(`${S.w} bulb of vestibule`, 'female');
    if (!ipa) throw new Error(`posterior labial: no ${S.w} internal pudendal artery`);
    if (!bulb) throw new Error(`posterior labial: no ${S.w} bulb of vestibule`);
    const BV = verts(catMesh(bulb.geometry).positions);
    let zlo = 9, zhi = -9; for (const v of BV) { zlo = Math.min(zlo, v[2]); zhi = Math.max(zhi, v[2]); }
    // below the bulb, slice by slice from its back end to the middle of its length: the lowest vertex of the slice, shifted down by `drop` and out by `side`
    const lowest = (a, b) => { let best = null; for (const v of BV) if (v[2] >= a && v[2] < b && (!best || v[1] < best[1])) best = v; return best; };
    const route = (drop, side) => { const r = []; const N = 4; for (let k = 0; k < N; k++) { const a = zlo + (zhi - zlo) * .6 * k / N, b = zlo + (zhi - zlo) * .6 * (k + 1) / N, v = lowest(a, b); if (v) r.push(add(v, [S.sx * side, -drop, 0])); } return r; };
    const aPts = ipa.tubes[0].pts, i0 = aPts.findIndex(p => p[1] < .873);
    const bones = [`${S.w} hip bone @female`, `${S.w} hip bone @male`];
    const signed = (b, q) => { const c = U.onSurface(b, q, 0), o = U.onSurface(b, q, .004), n = unit(sub(o, c)), d = U.dist(b, q), side = (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] + (q[2] - c[2]) * n[2]; return {d: side < 0 ? -d : d, n}; };
    const near = q => Math.min(...bones.map(b => signed(b, q).d));
    const away = q => bones.map(b => signed(b, q)).reduce((m, x) => x.d < m.d ? x : m).n;
    const clear = pts0 => {
      for (let pass = 0; pass < 30; pass++) {
        for (let i = 1; i < pts0.length; i++) { const p = pts0[i], d = near(p); if (d >= KEEP) continue; pts0[i] = add(p, mul(away(p), KEEP - d + .0002)); }
        for (let i = 1; i < pts0.length - 1; i++) pts0[i] = mul(add(add(pts0[i - 1], mul(pts0[i], 2)), pts0[i + 1]), .25);
      }
      for (let again = 0; again < 12; again++) for (let i = 1; i < pts0.length; i++) { const p = pts0[i], d = near(p); if (d < KEEP - .0002) pts0[i] = add(p, mul(away(p), KEEP - d + .0002)); }
      return pts0;
    };
    const build = keys => clear(smoothPts(keys.filter((p, i) => i === 0 || dist(p, keys[i - 1]) > .002), 44));
    // nerve: from the cut end of the pudendal nerve, along the artery (3 mm to its outer side and 2 mm down), then below the bulb 4 mm down and 2.5 mm out
    // the nerve leaves the cut end of the pudendal nerve (scripts/lib/nerve-trim.mjs; it starts 0.8 mm inside the end, so the two touch) and joins the artery 20 mm in front of that end
    const trim = trimFor(`Pudendal nerve.${S.s}.001`), start = sub(trim.c, mul(trim.n, .0008)), iN = aPts.findIndex(p => p[2] > trim.c[2] + .020);
    const alongN = aPts.slice(iN).filter((_, i, a) => i % 3 === 0 || i === a.length - 1).map(p => add(p, [S.sx * .003, -.002, 0]));
    const nerve = build([start, ...alongN, ...route(.004, .0025)]);
    // artery: leaves the internal pudendal artery where it passes below the pudendal canal (on its centre line), then below the bulb 2.5 mm down and 1 mm out
    const alongA = aPts.slice(i0).filter((_, i, a) => i % 3 === 0 || i === a.length - 1);
    const artery = build([...alongA, ...route(.0025, .001)]);
    out.push({name: `${S.w} posterior labial nerve`, zh: `${S.zh}後陰唇神經`, system: 'nervous', kind: 'nerve', parent: `Pudendal nerve.${S.s}`, sex: 'female', tubes: [{pts: nerve, r: R_NERVE, samples: 70}], card: CARD_N, refs: []});
    out.push({name: `${S.w} posterior labial artery`, zh: `${S.zh}後陰唇動脈`, system: 'arterial', kind: 'artery', parent: `${S.w} internal pudendal artery`, sex: 'female', tubes: [{pts: artery, r: R_ARTERY, samples: 70}], card: CARD_A, refs: []});
  }
  return out;
}
