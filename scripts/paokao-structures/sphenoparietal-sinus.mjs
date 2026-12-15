// Sphenoparietal sinus (使用者 2026-12-08, ③): the small dural venous sinus along the under surface of the posterior border of the lesser wing of the sphenoid bone, from
// near the pterion medially to the front of the cavernous sinus. Left and right. The dural sinuses themselves are in the brain detail model only (public/models/brain.glb);
// in this atlas the sinus is a schematic round tube placed along the lesser wing as measured here (posterior border, rising laterally: 13, 1609, 8 at its root; 26.7, 1612.5,
// 20; 40.6, 1620.3, 24.5; 47.5, 1623.6, 23.1), clear of the nerves of the superior orbital fissure, and moved out of bone by the stability check's measure
// (scripts/lib/path-bone-clear.mjs). The brain of this atlas fills the cranial cavity up to the bone (no room for the dura), so the
// tube lies inside the temporal and frontal lobes where they touch the lesser wing; it shows with the brain hidden. Course: Gray's Anatomy 1918; OpenStax Anatomy and Physiology.
import {spline, roundTube} from './eca-branches.mjs';
import {loadWorld} from '../lib/paokao-world.mjs';
import {boneGrid, clearPath} from '../lib/path-bone-clear.mjs';

const SIDES = [{w: 'Left', zh: '左', sx: 1}, {w: 'Right', zh: '右', sx: -1}];
const mm = v => v / 1000;
// waypoints in millimetres for the left side, lateral to medial, under the posterior border of the lesser wing; past the ophthalmic and trochlear nerves of this atlas
// (above them, 2.5 mm clear) the tube ends on the internal carotid artery where it leaves the roof of the cavernous sinus below the anterior clinoid process: the sinus opens
// into the front of the cavernous sinus, which is not in this atlas, and the carotid artery runs through it, so the tube meets the vessel that marks it (and is not left
// floating: scripts/check-topology.mjs requires every vessel to touch another)
const PATH = [[51, 1619, 17.5], [46.5, 1620.5, 20.5], [40.5, 1617.5, 21.5], [34, 1613.5, 19.5], [27, 1610, 17], [23.5, 1608.8, 14.2], [21, 1610.5, 13.5], [16.8, 1609.8, 12]];
const R = [1.1, 1.5];

export default function sphenoparietalSinus(U, w = loadWorld()) {
  const bones = boneGrid(w, {lo: [-.08, 1.56, -.05], hi: [.08, 1.66, .06]}), out = [];
  for (const S of SIDES) {
    const r0 = mm(R[0]), r1 = mm(R[1]);
    let path = spline(PATH.map(p => [mm(p[0] * S.sx), mm(p[1]), mm(p[2])]));
    path = clearPath(path, i => r0 + (r1 - r0) * i / (path.length - 1), bones);
    out.push({name: `${S.w} sphenoparietal sinus`, zh: `${S.zh}蝶頂竇`, system: 'venous', kind: 'vein', geometry: [roundTube(path, r0, r1)], cap: 1e9, refs: [],
      card: {origin: ['Begins near the pterion, where it receives meningeal veins (the frontal branch of the middle meningeal veins) and sometimes the superficial middle cerebral vein', '起於翼點附近，接受腦膜靜脈（中腦膜靜脈額支），有時也接受大腦中淺靜脈'],
        course: ['Runs medially in the dura along the under surface of the posterior border of the lesser wing of the sphenoid bone', '在硬腦膜內，沿蝶骨小翼後緣的下面向內側走'],
        supply: ['Drains into the front of the cavernous sinus', '注入海綿竇前部']},
      note: ['Schematic model: a tube along the standard course, placed on the lesser wing of the sphenoid measured on the atlas; the calibre is a typical value. The cavernous sinus it drains into is not in this atlas (it is shown in the brain detail model); the tube ends on the internal carotid artery, which runs through that sinus.', '示意模型：沿標準走向、依圖譜量測的蝶骨小翼放置的圓管；粗細為典型值。所注入的海綿竇不在本圖譜（在腦部細節模型中），管子末端接到穿過海綿竇的頸內動脈。']});
  }
  return out;
}
