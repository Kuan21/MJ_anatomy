// The neck vessels as the viewer draws them: public/models/neck-vessels.json.gz with the same two corrections app/biomechanics-v2/neck-vessels.ts makes when it loads them.
import fs from 'node:fs';
import path from 'node:path';
import {gunzipSync} from 'node:zlib';
import {quizModule} from '../quiz-modules.mjs';

/** 'External carotid artery.l' is shown as 'Left external carotid artery' */
export const sided = name => { const m = /^(.*)\.([lr])$/.exec(name); return m ? `${m[2] === 'l' ? 'Left' : 'Right'} ${m[1][0].toLowerCase()}${m[1].slice(1)}` : name; };
/** structure name -> [{id: mesh name in the scene, alias: the part it is picked and shown by (the external carotid has none of its own: a click on it picks the common carotid), positions, indices}] */
export async function neckVesselMeshes(root) {
  const [{smoothCarotids}, {alignJugulars}] = await Promise.all(['carotid-bifurcation', 'jugular-align'].map(m => quizModule(`app/biomechanics-v2/${m}.ts`)));
  const {vessels} = JSON.parse(gunzipSync(fs.readFileSync(path.join(root, 'public/models/neck-vessels.json.gz'))));
  smoothCarotids(vessels); alignJugulars(vessels);
  return new Map(vessels.map(v => [sided(v.name), [{id: v.name, ...(/^External/.test(v.name) ? {} : {alias: [v.parentId]}), positions: Float32Array.from(v.positions), indices: Uint32Array.from(v.indices)}]]));
}
