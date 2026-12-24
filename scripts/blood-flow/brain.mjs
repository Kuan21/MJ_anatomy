// The vessels of the brain detail mode (public/models/brain.glb), named as its viewer names them (app/organ/brain-catalogue.ts). Model frame: the one of the body.
import assert from 'node:assert/strict';
import {quizModule} from '../quiz-modules.mjs';
import {loadBrainVessels} from '../lib/brain-artery-source.mjs';

/** Id of a structure in the flow data: the viewer numbers its parts while it loads, so the side and the English name are used (flowId in app/organ/brain-flow.ts). */
const idOf = part => `${part.side}|${part.en}`;
/** structure name ('Left middle cerebral artery (M1-segment)') -> [{id, zh, positions, indices}]; vertebral arteries are in the model but not drawn, so they have no id the viewer knows */
export async function brainVesselMeshes() {
  const [{describeBrainNode, zhOfBrain}, {midlineKind}] = await Promise.all([quizModule('app/organ/brain-catalogue.ts'), quizModule('app/organ/brain-midline.ts')]), out = new Map();
  for (const v of await loadBrainVessels(['arteries', 'veins_sinuses'])) {
    const kind = midlineKind(v.label); assert.ok(!kind || kind === 'join', `${v.label}: the viewer changes its shape, the centreline would not fit`);
    const part = describeBrainNode({name: v.name, cat: v.cat, region: v.region, label: v.label, side: kind ? 'median' : v.side}, 0) ?? {en: v.label, side: v.side === 'left' || v.side === 'right' ? v.side : 'mid', zh: ''};
    const name = part.side === 'mid' ? part.en : `${part.side === 'left' ? 'Left' : 'Right'} ${/^[A-Z][a-z]/.test(part.en) ? part.en[0].toLowerCase() + part.en.slice(1) : part.en}`;
    (out.get(name) ?? out.set(name, []).get(name)).push({id: idOf(part), zh: part.zh || zhOfBrain(part.en), positions: v.positions, indices: v.index});
  }
  return out;
}
