// Left and right dorsal nerve of the clitoris (female only), a schematic continuous tube built on the meshes that are already there (every point is measured, none is typed in).
// The nerve starts at the cut end of the pudendal nerve of its side (the front end of the pudendal canal, scripts/lib/nerve-trim.mjs), joins the internal pudendal artery 20 mm in front of that end
// and follows it forward on its inner (midline) side to the deep perineal pouch, runs forward along the upper face of the crus of the clitoris, passes onto the upper (dorsal) face of the body of the clitoris, one side of the midline each,
// and ends on the upper face of the glans. Every slice of the path is a point of the mesh it runs on, lifted by the radius of the tube; the stretch near the hip bone is pushed off the bone
// in the same way as the deep artery of the clitoris, so nothing enters the bone.
import {sub, add, mul, unit, lerp, smoothPts} from '../lib/paokao-util.mjs';
import {catMesh} from './perineal-muscles.mjs';
import {trimFor} from '../lib/nerve-trim.mjs';

const SIDES = [{w: 'Right', s: 'r', sx: -1, zh: '右'}, {w: 'Left', s: 'l', sx: 1, zh: '左'}];
const KEEP = .0009;                       // centre line stays at least this far outside the hip bones (about the radius of the tube)
export const R_START = .0011, R_END = .0006;
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const CARD = {
  origin: ['Terminal branch of the pudendal nerve (S2–S4), given off in the pudendal canal', '陰部神經（S2–S4）的終末支，在陰部管內分出'],
  course: ['Runs forward beside the internal pudendal artery, then along the upper face of the crus of the clitoris and under the pubic arch onto the back (dorsum) of the clitoris, where it lies on either side of the midline and ends in the glans', '與內陰動脈並行向前，沿陰蒂腳上面、經恥骨弓下方上到陰蒂背側，位於正中線兩旁，終止於陰蒂頭'],
  supply: ['Sensation of the glans and body of the clitoris (the main sensory nerve of the clitoris)', '陰蒂頭與陰蒂體的感覺（陰蒂主要的感覺神經）'],
};

export default function clitoralDorsalNerve(U, prior) {
  const out = [], find = (name, sex) => prior.find(q => q.name === name && (!sex || q.sex === sex));
  const part = n => { const q = find(n, 'female'); if (!q) throw new Error(`dorsal nerve of clitoris: no ${n}`); return catMesh(q.geometry).positions; };
  const body = part('Body of clitoris'), glans = part('Glans of clitoris');
  const verts = P => { const v = []; for (let i = 0; i < P.length; i += 3) v.push([P[i], P[i + 1], P[i + 2]]); return v; };
  const bodyV = verts(body), glansV = verts(glans);
  const mean = (V, k) => V.reduce((t, v) => t + v[k], 0) / V.length, midX = (mean(bodyV, 0) + mean(glansV, 0)) / 2;
  // the highest point of the vertices of `V` with z in [a, b) that lie on side `sx` of x = cx, between `lo` and `hi` away from it (so the two nerves never share a vertex on the body or the glans)
  const topIn = (V, a, b, cx, sx, lo, hi) => { let best = null; for (const v of V) { const off = sx * (v[0] - cx); if (v[2] >= a && v[2] < b && off >= lo && off < hi && (!best || v[1] > best[1])) best = v; } return best; };
  for (const S of SIDES) {
    const ipa = find(`${S.w} internal pudendal artery`), crus = find(`${S.w} crus of clitoris`, 'female');
    if (!ipa) throw new Error(`dorsal nerve of clitoris: no ${S.w} internal pudendal artery`);
    if (!crus) throw new Error(`dorsal nerve of clitoris: no ${S.w} crus of clitoris`);
    // the nerve leaves the cut end of the pudendal nerve (scripts/lib/nerve-trim.mjs; it starts 0.8 mm inside the end, so the two touch)
    const trim = trimFor(`Pudendal nerve.${S.s}.001`), start = sub(trim.c, mul(trim.n, .0008));
    // along the internal pudendal artery from the point 20 mm in front of the cut end of the pudendal nerve, moved 3 mm towards the midline and 2 mm down (the nerve lies medial to the artery)
    const aPts = ipa.tubes[0].pts; let i0 = aPts.findIndex(p => p[2] > trim.c[2] + .020);
    const along = aPts.slice(i0).filter((_, i, a) => i % 3 === 0 || i === a.length - 1).map(p => add(p, [-S.sx * .003, -.002, 0]));
    const CV = verts(catMesh(crus.geometry).positions);
    let zlo = 9, zhi = -9; for (const v of CV) { zlo = Math.min(zlo, v[2]); zhi = Math.max(zhi, v[2]); }
    // on the crus: the upper face, slice by slice from its back end to its front end (the nerve follows the middle of the crus' width)
    const cx = mean(CV, 0), crusTop = [], N = 7;
    for (let k = 0; k < N; k++) { const a = zlo + (zhi - zlo) * k / N, b = zlo + (zhi - zlo) * (k + 1) / N, v = topIn(CV, a, b, cx, S.sx, -.012, .012); if (v) crusTop.push(add(v, [0, R_START * .6, 0])); }
    // on the body: the upper face, one side of the midline each (1.8 mm)
    let bz0 = 9, bz1 = -9; for (const v of bodyV) { bz0 = Math.min(bz0, v[2]); bz1 = Math.max(bz1, v[2]); }
    const bodyTop = [], M = 5;
    for (let k = 0; k < M; k++) { const a = bz0 + (bz1 - bz0) * k / M, b = bz0 + (bz1 - bz0) * (k + 1) / M, v = topIn(bodyV, a, b, midX, S.sx, .0012, .006); if (v) bodyTop.push(add(v, [0, R_END * .8, 0])); }
    const gEnd = topIn(glansV, -9, 9, midX, S.sx, .0008, .005);
    const end = add(gEnd, [0, R_END * .5, 0]);
    const keys = [start, ...along, ...crusTop, ...bodyTop, end];
    const bones = [`${S.w} hip bone @female`, `${S.w} hip bone @male`];
    // signed distance to a hip bone: negative inside it (the nearest face's outward normal decides); `away` is the direction out of the nearest bone
    const signed = (b, q) => { const c = U.onSurface(b, q, 0), o = U.onSurface(b, q, .004), n = unit(sub(o, c)), d = U.dist(b, q), side = (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1] + (q[2] - c[2]) * n[2]; return {d: side < 0 ? -d : d, n}; };
    const near = q => Math.min(...bones.map(b => signed(b, q).d));
    const away = q => bones.map(b => signed(b, q)).reduce((m, x) => x.d < m.d ? x : m).n;
    // drop points that go back on the previous (a slice of the body may lie behind the last slice of the crus)
    const pts0 = smoothPts(keys.filter((p, i) => i === 0 || dist(p, keys[i - 1]) > .002), 44);
    // every point nearer the bone than KEEP is moved off it along the direction away from the nearest bone face (a few passes, the path smoothed between them, the first point stays put)
    for (let pass = 0; pass < 30; pass++) {
      for (let i = 1; i < pts0.length; i++) { const p = pts0[i], d = near(p); if (d >= KEEP) continue; pts0[i] = add(p, mul(away(p), KEEP - d + .0002)); }
      for (let i = 1; i < pts0.length - 1; i++) pts0[i] = mul(add(add(pts0[i - 1], mul(pts0[i], 2)), pts0[i + 1]), .25);
    }
    for (let again = 0; again < 12; again++) for (let i = 1; i < pts0.length; i++) { const p = pts0[i], d = near(p); if (d < KEEP - .0002) pts0[i] = add(p, mul(away(p), KEEP - d + .0002)); }
    out.push({name: `${S.w} dorsal nerve of clitoris`, zh: `${S.zh}陰蒂背神經`, system: 'nervous', kind: 'nerve', parent: `Pudendal nerve.${S.s}`, sex: 'female',
      tubes: [{pts: pts0, r: [R_START, R_END], samples: 90}], card: CARD, refs: []});
  }
  return out;
}
