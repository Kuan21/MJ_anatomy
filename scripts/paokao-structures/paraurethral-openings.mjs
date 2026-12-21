// The opening of the paraurethral ducts (female only, left and right), a schematic model: the paraurethral (Skene) duct, a thin tube along the lower urethral wall that widens into the mouth where it
// opens on the vestibule beside the external urethral orifice. Both ends are measured on the surface of the female urethra that is already there, none is typed in.
import {sub, add, mul, unit, lerp, len, smoothPts} from '../lib/paokao-util.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
export const R_DUCT = .0004, R_MOUTH = .0009;
const CARD = {
  origin: ['Paraurethral glands (Skene glands), small glands in the wall of the lower urethra of the same side', '同側尿道下段壁內的旁尿道腺（斯基恩腺）'],
  course: ['The paraurethral duct, about 1–2 cm long, runs down beside the urethra and opens on the vestibule on either side of the external urethral orifice', '旁尿道腺導管長約 1–2 公分，沿尿道旁下行，開口於外尿道口兩側的前庭'],
  supply: ['Carries the mucus of the paraurethral glands onto the vestibule, which moistens the area around the urethral orifice', '把旁尿道腺分泌的黏液送到前庭，潤滑外尿道口周圍'],
};

export default function paraurethralOpenings(U) {
  const out = [], ur = U.V('Female urethra');
  const lowY = Math.min(...ur.map(v => v[1])), upH = Math.min(.014, .7 * (Math.max(...ur.map(v => v[1])) - lowY)), ring = ur.filter(v => v[1] < lowY + .003), cx = ring.reduce((t, v) => t + v[0], 0) / ring.length, cz = ring.reduce((t, v) => t + v[2], 0) / ring.length;
  for (const S of SIDES) {
    // the mouth: the lowest urethral vertices of this side, then 1.5 mm out of the wall on the lateral side so the mouth lies on the vestibule beside the orifice
    const side = ring.filter(v => S.sx * (v[0] - cx) > 0), base = (side.length ? side : ring).reduce((a, v) => S.sx * v[0] > S.sx * a[0] ? v : a);
    const mouth = add(base, [S.sx * .0015, .0003, 0]);
    // the duct begins 14 mm up the wall on the same side (the vertex of the wall furthest to that side at that height), 1.5 mm out; on a shorter urethra (the tube stops at the vestibule plane, about 12 mm) 70 % of its height
    const band = ur.filter(v => Math.abs(v[1] - (lowY + upH)) < .002), top = band.reduce((a, v) => S.sx * v[0] > S.sx * a[0] ? v : a);
    const g0 = add(top, [S.sx * .0012, 0, 0]);
    const pts = smoothPts([g0, lerp(g0, mouth, .35), lerp(g0, mouth, .7), mouth], 18);
    out.push({name: `${S.w} opening of paraurethral duct`, zh: `${S.zh}旁尿道腺開口`, system: 'reproductive', kind: 'duct', parent: 'Female urethra', sex: 'female', tubes: [{pts, r: [R_DUCT, R_MOUTH], samples: 30}], card: CARD, refs: []});
  }
  void sub; void mul; void unit; void len; void cz;
  return out;
}
