// Two small structures of the perineum that the atlas lacks, built as schematic models on the meshes that are already there (every point is measured, none is typed in):
//   membranous urethra        the short part of the urethra that passes through the perineal membrane and is wrapped by the external urethral sphincter. It is marked on the surface of the atlas
//                             urethra (male: 'Urethra'; female: 'Female urethra') over the height of the sphincter sleeve of the same sex (a patch, like the bulb of the penis), so it moves with
//                             the urethra and lies in its place. In the male the atlas has the bulb of the penis touching the prostate apex, so the segment is drawn compressed, as the sphincter is.
//   deep artery of clitoris   (left and right, female only) the artery that runs inside the crus of the clitoris. A round tube along the middle line of the crus from its back end to about
//                             three quarters of its length, moved off the middle only as far as needed to keep clear of the hip bone (the female one and the atlas male one, which the stability check measures against) (the atlas crus lies against the bone and in places touches
//                             it), with a short stub behind the back end towards the ischiopubic ramus. Its parent is the internal pudendal artery; the atlas draws that artery's lower end outside
//                             the ischium, so the two are not joined here (see docs/review-log).
import {sub, add, mul, unit, len} from '../lib/paokao-util.mjs';
import {catMesh, insideMesh} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
const BONE_CLEAR = .0028;   // path to the bone surface: tube radius plus the wall plus a little air
const KEEP = .0027;         // the middle line of the artery stays at least this far from the bone (the crus itself lies against the bone and in places touches it)
export const R_START = .0008, R_END = .0005;

const URETHRA = {
  origin: ['The urethra between the prostate (male) or the bladder neck region (female) and the bulb of the penis or the vestibule; the stretch that lies in the deep perineal pouch', '位於會陰深袋內的一段尿道（男性在前列腺尖與陰莖球之間，女性在膀胱頸與前庭之間）'],
  course: ['Passes through the perineal membrane and is encircled by the external urethral sphincter; in the male it is the narrowest and least distensible part of the urethra, in the female it is the middle of the short urethra', '穿過會陰膜，被尿道外括約肌環繞；男性此段最窄、最不易擴張，女性則是短尿道的中段'],
  supply: ['Voluntary control from the pudendal nerve (perineal branch) through the sphincter; blood from branches of the internal pudendal artery', '隨意控制來自陰部神經（會陰支）透過括約肌；血液由內陰動脈分支供應'],
};
const MALE_NOTE = ['In this atlas the bulb of the penis touches the prostate apex, so this part is marked in a short stretch of the urethra (compressed)', '本圖譜中陰莖球緊貼前列腺尖，因此此段只在一小段尿道上示意（壓縮）'];
const ARTERY = {
  origin: ['Internal pudendal artery, at the end of the pudendal canal (it divides into the deep and the dorsal artery of the clitoris)', '內陰動脈，在陰部管末端（分成陰蒂深動脈與陰蒂背動脈）'],
  course: ['Runs forwards and medially along the inner surface of the ischiopubic ramus above the perineal membrane, pierces the membrane and enters the crus of the clitoris, then runs inside it', '沿坐骨恥骨支內面向前內側走，位於會陰膜上方，穿過會陰膜進入陰蒂腳，並在其中前行'],
  supply: ['The erectile tissue of the crus and body of the clitoris (the cavernous spaces fill with blood in arousal)', '陰蒂腳與陰蒂體的勃起組織（性興奮時海綿體腔充血）'],
};

export default function urethraClitoralArtery(U, prior) {
  const out = [], spec = (name, sex) => prior.find(q => q.name === name && q.sex === sex);

  // ---- membranous urethra: the height of the sphincter sleeve of this sex, on the urethra of this sex
  for (const female of [true, false]) {
    const sex = female ? 'female' : 'male', sph = spec('External urethral sphincter', sex);
    if (!sph) throw new Error(`membranous urethra: no ${sex} external urethral sphincter`);
    const P = catMesh(sph.geometry).positions; let y0 = 9, y1 = -9, x0 = 9, x1 = -9, z0 = 9, z1 = -9;
    for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, host = female ? 'Female urethra' : 'Urethra';
    // the urethra runs in front of the sphincter too (the penile part): keep to the stretch within 12 mm of the sphincter axis
    const near = p => Math.hypot(p[0] - cx, p[2] - cz) < .012;
    const geo = U.patchWhere(host, tr => tr.mid[1] >= y0 && tr.mid[1] <= y1 && near(tr.mid), .0004, p => p[1] > y0 - .004 && p[1] < y1 + .004 && Math.hypot(p[0] - cx, p[2] - cz) < .02, .0012);
    out.push({name: 'Membranous urethra', zh: '膜性尿道', system: 'urinary', kind: 'surface', parent: host, sex, geometry: [geo],
      card: {...URETHRA, ...(female ? {} : {note: MALE_NOTE})}, refs: []});
  }

  // ---- deep artery of the clitoris, left and right
  for (const S of SIDES) {
    const crus = spec(`${S.w} crus of clitoris`, 'female'); if (!crus) throw new Error(`deep artery of clitoris: no ${S.w} crus of clitoris`);
    const CP = catMesh(crus.geometry).positions; let zlo = 9, zhi = -9; for (let i = 2; i < CP.length; i += 3) { zlo = Math.min(zlo, CP[i]); zhi = Math.max(zhi, CP[i]); }
    // the artery lies inside the crus, along its middle line, from its back end to 72 % of its length (it ends before it meets the body of the clitoris). The atlas crus lies against the hip bone and
    // in places runs into it: in every slice the point is moved off the middle towards the surface of the crus (at most 60 % of the way) only as far as needed to keep KEEP from the bone
    const bones = [`${S.w} hip bone @female`, `${S.w} hip bone @male`], near = q => Math.min(...bones.map(b => U.dist(b, q))), bone = bones[0], z0 = zlo, z1 = zlo + (zhi - zlo) * .72, N = 14, route = [];
    for (let k = 0; k < N; k++) {
      const a = z0 + (z1 - z0) * k / N, b = z0 + (z1 - z0) * (k + 1) / N, vs = []; for (let i = 0; i < CP.length; i += 3) if (CP[i + 2] >= a && CP[i + 2] < b) vs.push([CP[i], CP[i + 1], CP[i + 2]]);
      if (vs.length < 4) continue; const c = vs.reduce((t, v) => [t[0] + v[0] / vs.length, t[1] + v[1] / vs.length, t[2] + v[2] / vs.length], [0, 0, 0]);
      let best = c, bestScore = -9;
      for (const v of vs) for (const t of [0, .2, .4, .6]) {
        const q = add(c, mul(sub(v, c), t)), d = near(q), score = (d >= KEEP ? 1 : d / KEEP) - t * .15;
        if (score > bestScore) { bestScore = score; best = q; }
      }
      route.push(best);
    }
    // smooth the slice points (the choice jumps a little from slice to slice), then give the path a short stub behind the back end, towards the ramus
    for (let pass = 0; pass < 2; pass++) for (let i = 1; i < route.length - 1; i++) route[i] = mul(add(add(route[i - 1], mul(route[i], 2)), route[i + 1]), .25);
    const dir = unit(sub(route[0], route[1])); let stub = route[0];
    for (let d = .0015; d <= .006; d += .0005) { const q = add(route[0], mul(dir, d)); if (near(q) < BONE_CLEAR) break; stub = q; }
    if (len(sub(stub, route[0])) > .001) route.unshift(stub);
    out.push({name: `${S.w} deep artery of clitoris`, zh: `${S.zh}陰蒂深動脈`, system: 'arterial', kind: 'artery', parent: `${S.w} internal pudendal artery`, sex: 'female',
      tubes: [{pts: route, r: [R_START, R_END], samples: 60}], card: ARTERY, refs: []});
  }
  return out;
}
