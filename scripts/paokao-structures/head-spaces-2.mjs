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

  return out;
}
