// The crus of the penis (male), left and right: a solid schematic model of the posterior part of each corpus cavernosum. A solid that widens from the back to the front, laid along the
// middle line of the atlas corpus cavernosum of this side (measured on the mesh in slices from behind forwards), with its back end on the inner surface of the ischiopubic ramus and its front
// end running into the shaft where the two crura meet; the ischiocavernosus of the perineal muscles lies over it. Radius: measured on the atlas mesh (mean distance of the slice
// vertices from the slice centre) plus 0.5 mm, never decreasing from behind forwards, so the solid lies just outside the atlas surface and does not share a plane with it.
import {sub, add, mul, unit, len, lerp, dot} from '../lib/paokao-util.mjs';
import {belly} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
const CARD = {
  origin: ['Inner surface of the ischiopubic ramus (the ischial and pubic part), under the ischiocavernosus', '坐骨恥骨支內面（坐骨與恥骨部分），在坐骨海綿體肌之下'],
  course: ['The posterior, tapering end of the corpus cavernosum: a column that widens as it runs forwards and medially along the ramus, covered by the ischiocavernosus, and joins its fellow in front of the pubic arch to form the two corpora cavernosa of the shaft. Schematic model built along the atlas corpus cavernosum', '陰莖海綿體後端、由後向前逐漸變粗的柱狀部分，沿坐骨恥骨支向前向內走，被坐骨海綿體肌覆蓋，在恥骨弓前方與對側會合，成為陰莖體的兩條陰莖海綿體。示意模型，沿圖譜的陰莖海綿體中線建成'],
  supply: ['Deep artery of the penis (from the internal pudendal artery) runs inside it; the ischiocavernosus contraction compresses it to keep the erection', '陰莖深動脈（來自內陰部動脈）走在其中；坐骨海綿體肌收縮時壓迫它，維持勃起'],
  nerve: ['Cavernous nerves (autonomic) for erection; the pudendal nerve for sensation', '海綿體神經（自主神經）控制勃起；陰部神經負責感覺'],
};

export default function crusPenis(U) {
  const out = [], cav = Array.from(U.mesh('Corpus cavernosum of penis').positions);
  for (const S of SIDES) {
    // vertices of this side behind the shaft, in 8 slices from the back end to z = -4 mm
    const V = []; for (let i = 0; i < cav.length; i += 3) if (cav[i] * S.sx > .002 && cav[i + 2] < -.004) V.push([cav[i], cav[i + 1], cav[i + 2]]);
    if (V.length < 30) throw new Error(`crus of penis: ${S.w}: only ${V.length} vertices`);
    const zs = V.map(v => v[2]), z0 = Math.min(...zs), z1 = -.004, N = 6, ctrl = [], rad = [];
    for (let k = 0; k < N; k++) {
      const a = z0 + (z1 - z0) * k / N, b = z0 + (z1 - z0) * (k + 1) / N, sl = V.filter(v => v[2] >= a && v[2] <= b); if (sl.length < 4) continue;
      const c = [0, 1, 2].map(j => sl.reduce((t, v) => t + v[j], 0) / sl.length);
      ctrl.push(c); rad.push(sl.reduce((t, v) => t + Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]), 0) / sl.length + .0005);
    }
    for (let pass = 0; pass < 2; pass++) for (let k = 1; k < ctrl.length - 1; k++) ctrl[k] = [0, 1, 2].map(j => (ctrl[k - 1][j] + 2 * ctrl[k][j] + ctrl[k + 1][j]) / 4);   // the slice centres of a sparse mesh jitter: smooth the middle line (ends stay)
    for (let k = 1; k < rad.length; k++) rad[k] = Math.max(rad[k], rad[k - 1] * 1.04);   // widens from behind forwards, never narrows
    // the back end starts 2 mm behind the first slice (on the ramus); the front end runs 4 mm into the shaft
    // the back end rests on the inner surface of the ischiopubic ramus: the nearest vertex of the hip bone of this side, 1 mm inside the bone
    const H = U.find(`${S.w} hip bone`).filter(e => !/^HRAF-|^PK/.test(e.id ?? ''))[0].load().positions; let hb = null, hd = 1e9;
    for (let i = 0; i < H.length; i += 3) { const d = Math.hypot(H[i] - ctrl[0][0], H[i + 1] - ctrl[0][1], H[i + 2] - ctrl[0][2]); if (d < hd) { hd = d; hb = [H[i], H[i + 1], H[i + 2]]; } }
    const back = hd < .012 ? add(hb, mul(unit(sub(ctrl[0], hb)), -.001)) : add(ctrl[0], mul(unit(sub(ctrl[0], ctrl[1])), .002)), front = add(ctrl.at(-1), mul(unit(sub(ctrl.at(-1), ctrl.at(-2))), .004));
    if (process.env.CRUS_DEBUG) console.log(S.w, 'ctrl mm', ctrl.map(c => c.map(v => (v * 1000).toFixed(0)).join(',')).join(' | '), 'radius mm', rad.map(r => (r * 1000).toFixed(1)).join(' '), 'back-to-bone mm', (hd * 1000).toFixed(1));
    // rounded ends: each end is a dome (half a sphere of the end radius) instead of a flat disc
    const dome = (from, dir, r) => [[.0, 1], [.5, .87], [.87, .5], [1, .08]].map(([d, f]) => ({p: add(from, mul(dir, d * r)), w: r * f}));
    const dF = unit(sub(front, ctrl.at(-1))), dB = unit(sub(back, ctrl[0])), rF = rad.at(-1), rB = rad[0] * .8;
    const head = dome(back, dB, rB).reverse(), tail = dome(front, dF, rF);
    const path = [...head.map(q => q.p), ...ctrl, ...tail.map(q => q.p)], width = [...head.map(q => q.w), ...rad, ...tail.map(q => q.w)];
    out.push({name: `${S.w} crus of penis`, zh: `${S.zh}陰莖腳`, system: 'reproductive', kind: 'organ', sex: 'male', geometry: [belly(path, width, width, {n: 64, sides: 18, ref: [S.sx * .3, 1, 0]})], card: CARD, refs: []});
  }
  return out;
}
