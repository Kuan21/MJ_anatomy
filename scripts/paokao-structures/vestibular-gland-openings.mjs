// The opening of the greater vestibular gland (female only, left and right), a schematic model: the duct of the gland, a thin tube that runs from the front-medial end of the gland to the
// side of the vaginal orifice and widens into the mouth where it opens (the groove beside the lower end of the vagina, at the back and side of the orifice). Both ends are measured on meshes that
// are already there (the surface of the gland, the surface of the vagina), none is typed in; the duct is kept clear of the vestibular bulb and the hip bone.
import {sub, add, mul, unit, lerp, len, smoothPts} from '../lib/paokao-util.mjs';
import {catMesh} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
export const R_DUCT = .0006, R_MOUTH = .0013;
const CARD = {
  origin: ['Front-medial end of the greater vestibular gland of the same side (the duct is the only outlet of the gland)', '同側大前庭腺的前內側端（導管是腺體唯一的出口）'],
  course: ['The duct, about 2 cm long, runs forwards and inwards from the gland and opens on the vestibule in the groove between the hymen (the edge of the vaginal opening) and the labium minus, at the back and side of the vaginal opening', '導管約 2 公分長，由腺體向前內側走，開口於前庭，位在處女膜（陰道口邊緣）與小陰唇之間的溝內、陰道口的後外側'],
  supply: ['Carries the mucus of the gland onto the vestibule, which moistens the vaginal opening', '把腺體分泌的黏液送到前庭，潤滑陰道口'],
};

export default function vestibularGlandOpenings(U, prior) {
  const out = [], find = (name, sex) => prior.find(q => q.name === name && (!sex || q.sex === sex));
  const vag = U.V('Vagina');
  for (const S of SIDES) {
    const gl = find(`${S.w} greater vestibular gland`, 'female'); if (!gl) throw new Error(`opening of greater vestibular gland: no ${S.w} gland`);
    const GP = catMesh(gl.geometry).positions, G = []; for (let i = 0; i < GP.length; i += 3) G.push([GP[i], GP[i + 1], GP[i + 2]]);
    // the lower end of the vagina: ring of vertices in the lowest 10 mm; the orifice margin lies at its back and side (the 5 and 7 o'clock positions)
    const lowY = Math.min(...vag.map(v => v[1])), ring = vag.filter(v => v[1] < lowY + .010), cx = ring.reduce((t, v) => t + v[0], 0) / ring.length, cz = ring.reduce((t, v) => t + v[2], 0) / ring.length;
    // the mouth: on the vagina's surface at the back and side of the orifice (direction 55° behind the side), where the ring is cut at 4 mm above its lowest point
    const dir = unit([Math.cos(.96), 0, -Math.sin(.96)]);
    let best = null, bs = -9; for (const v of ring) { const d = unit([v[0] - cx, 0, v[2] - cz]), s = d[0] * dir[0] + d[2] * dir[2] - Math.abs(v[1] - (lowY + .004)) * 40; if (s > bs) { bs = s; best = v; } }
    // the right mouth mirrors the left one about the middle of the orifice, then is put back on the surface of the vagina
    const mouth = S.sx > 0 ? best : U.surf('Vagina', [2 * cx - best[0], best[1], best[2]]);
    // the duct leaves the gland at its vertex nearest the mouth
    const g0 = G.reduce((a, q) => len(sub(q, mouth)) < len(sub(a, mouth)) ? q : a);
    const mid = lerp(g0, mouth, .5), bend = add(mid, [-S.sx * .002, .002, 0]);
    const pts = smoothPts([g0, lerp(g0, bend, .5), bend, lerp(bend, mouth, .5), mouth], 20);
    out.push({name: `${S.w} opening of greater vestibular gland`, zh: `${S.zh}大前庭腺開口`, system: 'reproductive', kind: 'duct', parent: `${S.w} greater vestibular gland`, sex: 'female',
      tubes: [{pts, r: [R_DUCT, R_MOUTH], samples: 40}], card: CARD, refs: []});
  }
  return out;
}
