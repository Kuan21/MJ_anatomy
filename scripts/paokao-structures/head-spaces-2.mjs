// Spaces of the head, second batch (2026-12): the posterior cranial fossa and the nasal cavity (right and left). Same method and the same storage as head-spaces.mjs (translucent solids found from the
// skull meshes, stored with kind 'sheath' so that the viewer draws them while they are picked):
//   - posterior cranial fossa: the skull-base height field read from inside the cranial cavity (rays down from y = 1.64), the part behind the petrous ridge (z < -0.012), lifted 28 mm above the floor and
//     kept below the vault; the foramen magnum is a hole in it (no floor there);
//   - nasal cavity: a loft of star-shaped slices along each side of the cavity from the choana (z = 0) to the piriform aperture (z = 0.078), centred between the septum and the lateral wall; the slice stops
//     0.8-1.2 mm short of the bone (lateral wall, conchae, floor, roof) so it does not lie on the surfaces of the meatuses inside it.
import {sub, len} from '../lib/paokao-util.mjs';
import {spaceBody} from '../lib/organ-space.mjs';
import {taubin, orient, loft} from './head-spaces.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const card = (origin, course, supply) => ({origin, course, supply});

export default function headSpaces2(U) {
  const out = [];
  const space = (name, zh, geometry, c) => out.push({name, zh, system: 'connective', kind: 'sheath', cap: 1e9, geometry: [orient(geometry)], card: c, refs: []});

  // ---- posterior cranial fossa
  {
    const bones = ['Frontal bone', 'Sphenoid bone', 'Ethmoid', 'Right temporal bone', 'Left temporal bone', 'Occipital bone', 'Right parietal bone', 'Left parietal bone'];
    const hit = (o, d) => { let best = null; for (const b of bones) { const h = U.rayHit(b, o, d); if (h) { const t = len(sub(h.point, o)); if (!best || t < best.t) best = {t, p: h.point}; } } return best; };
    const sp = {x0: -.07, y0: -.118, h: .0015, nx: 94, ny: 100}, N = sp.nx * sp.ny, Y0 = 1.64;
    const floor = new Float32Array(N).fill(NaN), vault = new Float32Array(N).fill(NaN);
    const wallZ = x => { const h = hit([x, Y0, -.02], [0, 0, -1]); return h ? h.p[2] : 1; }, wallX = z => { const a = hit([0, Y0, z], [1, 0, 0]), b = hit([0, Y0, z], [-1, 0, 0]); return [b ? b.p[0] : 1, a ? a.p[0] : -1]; };
    const zmin = Array.from({length: sp.nx}, (_, i) => wallZ(sp.x0 + i * sp.h)), xr = Array.from({length: sp.ny}, (_, j) => wallX(sp.y0 + j * sp.h));
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) {
      const x = sp.x0 + i * sp.h, z = sp.y0 + j * sp.h; if (!(z > zmin[i] + .0015 && x > xr[j][0] + .0015 && x < xr[j][1] - .0015)) continue;
      const o = [x, Y0, z], dn = hit(o, [0, -1, 0]), up = hit(o, [0, 1, 0]); if (dn && up && dn.t < .13) { floor[j * sp.nx + i] = dn.p[1]; vault[j * sp.nx + i] = up.p[1]; }
    }
    const front = new Float32Array(N).fill(NaN), back = new Float32Array(N).fill(NaN);
    for (let j = 0; j < sp.ny; j++) for (let i = 0; i < sp.nx; i++) { const c = j * sp.nx + i, z = sp.y0 + j * sp.h; if (z < -.012 && floor[c] > 1.5 && floor[c] < 1.645) { back[c] = floor[c] + .0006; front[c] = Math.min(floor[c] + .028, vault[c] - .002); } }
    const b = spaceBody({...sp, front, back}, {round: .008, passes: 3}), P = Float32Array.from(b.positions);
    for (let k = 0; k < P.length; k += 3) { const bb = P[k + 1], cc = P[k + 2]; P[k + 1] = cc; P[k + 2] = bb; }
    space('Posterior cranial fossa', '後顱窩', taubin({positions: P, indices: b.indices}, 8), card(
      ['The back and lowest part of the floor of the cranial cavity: formed by the occipital bone (with the foramen magnum), the petrous and mastoid parts of the temporal bones and the back of the body of the sphenoid (the clivus); it begins behind the petrous ridges', '顱腔底最後、最低的部分：由枕骨（含枕骨大孔）、顳骨岩部與乳突部及蝶骨體後部（斜坡）組成；前界是岩嵴'],
      ['It is the deepest of the three fossae and holds the cerebellum, the pons and the medulla oblongata; the foramen magnum, the internal acoustic meatus, the jugular foramen and the hypoglossal canal open in it. Drawn here as a schematic solid lifted about 28 mm above the floor, with the foramen magnum as a hole', '三個顱窩中最深的一個，容納小腦、橋腦與延髓；枕骨大孔、內耳道、頸靜脈孔與舌下神經管開口在其中。這裡畫成高出顱底約 28 mm 的示意立體，枕骨大孔處留空'],
      ['Through its foramina the medulla and the vertebral arteries, the facial, vestibulocochlear, glossopharyngeal, vagus, accessory and hypoglossal nerves and the internal jugular vein pass; a mass or swelling here can push the cerebellar tonsils down through the foramen magnum', '延髓與椎動脈、顏面神經、前庭耳蝸神經、舌咽神經、迷走神經、副神經、舌下神經與頸內靜脈經它的孔洞通過；這裡的腫塊或腫脹可把小腦扁桃向下擠入枕骨大孔']));
  }

  // ---- nasal cavity (each side): between the septum and the lateral wall, from the choana to the piriform aperture
  for (const S of SIDES) {
    const nb = ['*maxilla', '*palatine bone', '*inferior nasal concha', 'Ethmoid', 'Vomer', 'Sphenoid bone', '*lacrimal bone', '*nasal bone', 'Frontal bone'].map(n => n.startsWith('*') ? `${S.w} ${n.slice(1)}` : n);
    const zs = Array.from({length: 22}, (_, i) => .006 + (.078 - .006) * i / 21);
    const g = taubin(loft(U, nb, zs, () => [S.sx * .0085, 1.578], {cap: .005, rmax: .014, inset: .001, M: 36, minR: .0035, passes: 9}), 14);
    space(`${S.w} nasal cavity`, `${S.zh}鼻腔`, g, card(
      ['The space on each side of the nasal septum, between the nostril in front and the choana behind: bounded medially by the nasal septum (the perpendicular plate of the ethmoid, the vomer and the septal cartilage), laterally by the lateral wall with the conchae (maxilla, ethmoid, inferior concha, lacrimal and palatine bones), above by the nasal bone and the cribriform plate and below by the hard palate', '鼻中隔兩側、前起鼻孔、後至後鼻孔的空間：內側界是鼻中隔（篩骨垂直板、犁骨與鼻中隔軟骨），外側界是帶有鼻甲的外側壁（上頜骨、篩骨、下鼻甲、淚骨與顎骨），上界是鼻骨與篩板，下界是硬顎'],
      ['The superior, middle and inferior nasal conchae divide the lateral wall into the superior, middle and inferior meatuses; the paranasal sinuses and the nasolacrimal duct open into them. Drawn here as a schematic solid that stops about 1 mm short of the walls, from the choana to the piriform aperture', '上、中、下鼻甲把外側壁分成上、中、下鼻道；鼻竇與鼻淚管開口於這些鼻道。這裡畫成離壁約 1 mm 的示意立體，由後鼻孔畫到梨狀孔'],
      ['It warms, moistens and filters the air; the roof carries the olfactory mucosa, and the front of the septum (Little area) is a common bleeding site because several arteries meet there', '負責使吸入的空氣變暖、潮濕並過濾；頂部有嗅黏膜，鼻中隔前部（利特爾區）有多條動脈會合，是常見的鼻出血處']));
  }
  // the nasal cavity is a special space (app/mj-spaces.ts): its body only places the space and is never drawn; the bones and cartilages that bound it are shown
  for (const o of out) if (/nasal cavity$/.test(o.name)) o.kind = 'space';
  return out;
}
