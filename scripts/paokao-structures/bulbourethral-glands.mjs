// The bulbourethral glands (male), a pair of pea-sized glands of the deep perineal pouch that the atlas lacks, built as schematic ellipsoids. Placed from the male external urethral sphincter that is
// already in the atlas (every figure is measured on it, none is typed in): one gland on each side of the membranous urethra, in the lower part of the sphincter sleeve just above the perineal
// membrane and a little behind the urethra, mirrored about the axis of the sleeve so the two sides are symmetrical. The ducts (about 3 cm, through the perineal membrane into the bulbar
// urethra) are not drawn: they are described on the card.
import {catMesh} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', sx: -1, zh: '右'}, {w: 'Left', sx: 1, zh: '左'}];
const CARD = {
  origin: ['A pea-sized gland on each side of the membranous urethra, in the deep perineal pouch, embedded in the external urethral sphincter just above the perineal membrane and a little behind the urethra',
    '位於會陰深隙內、膜性尿道兩側的豌豆大小腺體，嵌在尿道外括約肌內、會陰膜上方，略在尿道後方'],
  course: ['Its duct, about 3 cm long, leaves the gland, passes down through the perineal membrane and opens into the bulbar (proximal) part of the spongy urethra; the duct is not drawn',
    '腺體的導管約 3 公分長，向下穿過會陰膜，開口於尿道海綿體部的近端（球部）；導管未畫出'],
  supply: ['Blood from branches of the internal pudendal artery (through the artery of the bulb of the penis); the nerve supply is from the perineal branches of the pudendal nerve and the pelvic plexus',
    '血液來自陰部內動脈的分支（經陰莖球動脈）；神經來自陰部神經的會陰支與骨盆神經叢'],
  note: ['Schematic: the glands are shown as two small ovoids at their usual place; their exact size and the course of the ducts are not modelled', '示意模型：以兩個小卵圓體表示腺體的一般位置，確切大小與導管走向未建模'],
};

export default function bulbourethralGlands(U, prior) {
  const sph = prior.find(q => q.name === 'External urethral sphincter' && q.sex === 'male');
  if (!sph) throw new Error('bulbourethral glands: no male external urethral sphincter');
  const P = catMesh(sph.geometry).positions; let x0 = 9, x1 = -9, y0 = 9, y1 = -9, z0 = 9, z1 = -9;
  for (let i = 0; i < P.length; i += 3) { x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]); z0 = Math.min(z0, P[i + 2]); z1 = Math.max(z1, P[i + 2]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ro = Math.min(x1 - x0, z1 - z0) / 2;
  const R = {x: .0035, y: .0033, z: .0035}, off = ro * .75, y = y0 + (y1 - y0) * .35, z = cz - ro * .3;
  const out = [];
  for (const S of SIDES) out.push({name: `${S.w} bulbourethral gland`, zh: `${S.zh}尿道球腺`, system: 'reproductive', kind: 'gland', sex: 'male', geometry: [U.ellipsoid([cx + S.sx * off, y, z], R.x, R.y, R.z)], card: CARD, refs: []});
  return out;
}
