// Vessels that lie along a bone or a wall and must move with it (see boneFollow in app/biomechanics-v2/soft-tissue.ts). For each vertex, in the rest frame:
//   distance  - to the surface of the bone it lies along (null: the whole vessel follows the frame, fading in by its distance from the join only),
//   fromJoin  - to the place where the vessel joins the vessel that carries it (the trunk of the artery; the proximal cap of the dorsal scapular artery).
// `frame` is the frame it follows (0 thorax, 1 clavicle, 2 scapula). Needs the generated streams (npm run regen). Usage: node scripts/fit-bone-follow.mjs
import fs from 'node:fs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
const {atlas, geometry} = loadFullAtlas(), parts = {}, scapularBranches = JSON.parse(fs.readFileSync(new URL('../app/biomechanics-v2/scapular-branches.json', import.meta.url), 'utf8')).parts;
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
const specs = side => {
  const S = side === 'left' ? 'Left' : 'Right';
  return [
    {name: `Clavicular branch of ${side} thoraco-acromial artery`, bone: `${S} clavicle`, join: `Trunk of ${side} thoraco-acromial artery`, frame: 1},
    {name: `${S} suprascapular artery`, bone: `${S} scapula`, join: `${S} subclavian artery`, frame: 2},
    {name: `${S} superior thoracic artery`, bone: null, join: `${S} axillary artery`, frame: 0},
  ];
};
for (const side of ['left', 'right']) for (const spec of specs(side)) {
  const p = atlas.parts.find(q => q.name === spec.name && !q.id.endsWith('-END'));
  if (!p) throw new Error(`missing ${spec.name}`);
  const P = geometry(p).positions, find = n => { const q = atlas.parts.find(r => r.name === n && !r.id.endsWith('-END')); if (!q) throw new Error(`missing ${n}`); return geometry(q).positions; };
  const distance = spec.bone ? nearest(P, find(spec.bone), .004) : null;
  let fromJoin;
  if (spec.join) fromJoin = nearest(P, find(spec.join), .004);
  else { // the dorsal scapular artery joins at the proximal cap that scapular-branches.json records as its root
    const root = scapularBranches[spec.name].roots[0];
    fromJoin = nearest(P, Float32Array.from(root), .004);
  }
  let hash = 2166136261; for (const v of P) hash = Math.imul(hash ^ Math.round(v * 1e7), 16777619);
  parts[spec.name] = {side, vertexCount: P.length / 3, positionHash: hash >>> 0, frame: spec.frame, distance, fromJoin};
  console.log(spec.name, P.length / 3, 'vertices;', distance ? distance.filter(d => d <= .004).length + ' within 4 mm of the bone; ' : '', fromJoin.filter(d => d <= .0015).length, 'within 1.5 mm of the join');
}
fs.writeFileSync(new URL('../app/biomechanics-v2/bone-follow.json', import.meta.url), JSON.stringify({method: 'Nearest surface vertex of the bone and of the carrying vessel, rest frame (BodyParts3D atlas). Approximate; not clinical validation.', parts}) + '\n');
