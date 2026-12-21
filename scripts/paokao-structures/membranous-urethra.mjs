// The membranous urethra, a small structure of the perineum that the atlas lacks, built as a schematic model on the mesh that is already there (every point is measured, none is typed in):
//   the short part of the urethra that passes through the perineal membrane and is wrapped by the external urethral sphincter. It is marked on the surface of the atlas urethra (male: 'Urethra';
//   female: 'Female urethra') over the height of the sphincter sleeve of the same sex (a patch, like the bulb of the penis), so it moves with the urethra and lies in its place. In the male the
//   atlas has the bulb of the penis touching the prostate apex, so the segment is drawn compressed, as the sphincter is.
import {catMesh} from './perineal-muscles.mjs';

const URETHRA = {
  origin: ['The urethra between the prostate (male) or the bladder neck region (female) and the bulb of the penis or the vestibule; the stretch that lies in the deep perineal pouch', '位於會陰深袋內的一段尿道（男性在前列腺尖與陰莖球之間，女性在膀胱頸與前庭之間）'],
  course: ['Passes through the perineal membrane and is encircled by the external urethral sphincter; in the male it is the narrowest and least distensible part of the urethra, in the female it is the middle of the short urethra', '穿過會陰膜，被尿道外括約肌環繞；男性此段最窄、最不易擴張，女性則是短尿道的中段'],
  supply: ['Voluntary control from the pudendal nerve (perineal branch) through the sphincter; blood from branches of the internal pudendal artery', '隨意控制來自陰部神經（會陰支）透過括約肌；血液由內陰動脈分支供應'],
};
const MALE_NOTE = ['In this atlas the bulb of the penis touches the prostate apex, so this part is marked in a short stretch of the urethra (compressed)', '本圖譜中陰莖球緊貼前列腺尖，因此此段只在一小段尿道上示意（壓縮）'];
export default function membranousUrethra(U, prior) {
  const out = [], spec = (name, sex) => prior.find(q => q.name === name && q.sex === sex);

  // ---- membranous urethra: the height of the sphincter sleeve of this sex, on the urethra of this sex
  for (const female of [true, false]) {
    const sex = female ? 'female' : 'male', sph = spec('External urethral sphincter', sex);
    if (!sph) throw new Error(`membranous urethra: no ${sex} external urethral sphincter`);
    const P = catMesh(sph.geometry).positions; let y0 = 9, y1 = -9, x0 = 9, x1 = -9, z0 = 9, z1 = -9;
    for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, host = female ? 'Female urethra' : 'Urethra';
    // the urethra runs in front of the sphincter too (the penile part): keep to the stretch within 12 mm of the sphincter axis
    // (in the female the patch lies 1.3 mm off the urethra, above the distal half of the urethra of scripts/paokao-structures/pelvis-organ-regions.mjs (0.7 mm off), which it overlaps along the sphincter; the sphincter (and with it the patch) stops above the external urethral orifice of that file (a ball 4 mm round the lower end))
    const near = p => Math.hypot(p[0] - cx, p[2] - cz) < .012;
    // The female sleeve is a short, tilted ring stack: its extent in y is much larger than its height along the axis (the rings are 5 mm across and the axis slants), so the stretch of the urethra it covers is taken along the axis:
    // the axis is the direction in which the sleeve is thinnest (the smallest principal axis of its vertices), the stretch is its extent along that direction.
    let axial = null;
    if (female) {
      const n = P.length / 3, m = [0, 1, 2].map(k => { let t = 0; for (let i = 0; i < P.length; i += 3) t += P[i + k] / n; return t; }), C = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
      for (let i = 0; i < P.length; i += 3) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) C[a][b] += (P[i + a] - m[a]) * (P[i + b] - m[b]) / n;
      const tr = C[0][0] + C[1][1] + C[2][2]; let v = [.3, .9, .3];
      for (let it = 0; it < 200; it++) { const w = [0, 1, 2].map(a => tr * v[a] - C[a][0] * v[0] - C[a][1] * v[1] - C[a][2] * v[2]), l = Math.hypot(...w); v = w.map(q => q / l); }   // power iteration on (trace * I - C): its largest direction is the smallest direction of C
      if (v[1] < 0) v = v.map(q => -q);
      let s0 = 9, s1 = -9; for (let i = 0; i < P.length; i += 3) { const s = (P[i] - m[0]) * v[0] + (P[i + 1] - m[1]) * v[1] + (P[i + 2] - m[2]) * v[2]; s0 = Math.min(s0, s); s1 = Math.max(s1, s); }
      axial = {m, v, s0, s1, along: p => (p[0] - m[0]) * v[0] + (p[1] - m[1]) * v[1] + (p[2] - m[2]) * v[2]};
    }
    const geo = female
      ? U.patchWhere(host, tr => { const s = axial.along(tr.mid); return s >= axial.s0 && s <= axial.s1 && Math.hypot(tr.mid[0] - axial.m[0], tr.mid[1] - axial.m[1], tr.mid[2] - axial.m[2]) < .02; }, .0013, p => { const s = axial.along(p); return s > axial.s0 - .004 && s < axial.s1 + .004 && Math.hypot(p[0] - axial.m[0], p[1] - axial.m[1], p[2] - axial.m[2]) < .02; }, .0012)
      : U.patchWhere(host, tr => tr.mid[1] >= y0 && tr.mid[1] <= y1 && near(tr.mid), .0004, p => p[1] > y0 - .004 && p[1] < y1 + .004 && Math.hypot(p[0] - cx, p[2] - cz) < .02, .0012);
    out.push({name: 'Membranous urethra', zh: '膜性尿道', system: 'urinary', kind: 'surface', parent: host, sex, geometry: [geo],
      card: {...URETHRA, ...(female ? {} : {note: MALE_NOTE})}, refs: []});
  }

  return out;
}
