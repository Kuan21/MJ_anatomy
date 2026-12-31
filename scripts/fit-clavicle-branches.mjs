// Distance (m) of every vertex of the clavicular branches of the thoraco-acromial arteries to the clavicle surface, in the rest frame. The branch lies along the clavicle, so
// bindTissue gives the vertices that touch the bone the clavicle's own frame, except near the trunk (see clavicleBranches in app/biomechanics-v2/soft-tissue.ts).
// Needs the generated streams (npm run regen). Usage: node scripts/fit-clavicle-branches.mjs
import fs from 'node:fs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
const {atlas, geometry} = loadFullAtlas(), parts = {};
const nearest = (P, B, cellSize) => { // distance of every point of P to the nearest vertex of B
  const grid = new Map(), out = [];
  for (let j = 0; j < B.length / 3; j++) { const k = [Math.floor(B[j * 3] / cellSize), Math.floor(B[j * 3 + 1] / cellSize), Math.floor(B[j * 3 + 2] / cellSize)].join(); (grid.get(k) ?? grid.set(k, []).get(k)).push(j); }
  for (let i = 0; i < P.length / 3; i++) {
    let best = Infinity;
    for (let r = 1; r <= 12 && best === Infinity; r++) {
      const kx = Math.floor(P[i * 3] / cellSize), ky = Math.floor(P[i * 3 + 1] / cellSize), kz = Math.floor(P[i * 3 + 2] / cellSize);
      for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) for (let dz = -r; dz <= r; dz++) for (const j of grid.get([kx + dx, ky + dy, kz + dz].join()) ?? []) best = Math.min(best, Math.hypot(P[i * 3] - B[j * 3], P[i * 3 + 1] - B[j * 3 + 1], P[i * 3 + 2] - B[j * 3 + 2]));
    }
    out.push(Math.round(Math.min(best, .05) * 1e5) / 1e5);
  }
  return out;
};
for (const side of ['left', 'right']) {
  const p = atlas.parts.find(q => q.name === `Clavicular branch of ${side} thoraco-acromial artery`), bone = atlas.parts.find(q => q.name === `${side === 'left' ? 'Left' : 'Right'} clavicle`);
  if (!p || !bone) throw new Error(`missing part for ${side}`);
  const P = geometry(p).positions, trunk = atlas.parts.find(q => q.name === `Trunk of ${side} thoraco-acromial artery`);
  if (!trunk) throw new Error(`missing trunk for ${side}`);
  const distance = nearest(P, geometry(bone).positions, .004), fromTrunk = nearest(P, geometry(trunk).positions, .004);
  let hash = 2166136261; for (const v of P) hash = Math.imul(hash ^ Math.round(v * 1e7), 16777619);
  parts[p.name] = {side, vertexCount: P.length / 3, positionHash: hash >>> 0, distance, fromTrunk};
  console.log(p.name, P.length / 3, 'vertices;', distance.filter(d => d <= .004).length, 'within 4 mm of the clavicle,', distance.filter(d => d >= .010).length, 'at 10 mm or more;',fromTrunk.filter(d => d <= .004).length, 'within 4 mm of the trunk');
}
fs.writeFileSync(new URL('../app/biomechanics-v2/clavicle-branches.json', import.meta.url), JSON.stringify({method: 'Nearest clavicle surface vertex, rest frame (BodyParts3D atlas). Approximate; not clinical validation.', parts}) + '\n');
