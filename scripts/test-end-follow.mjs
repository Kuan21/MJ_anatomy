// Vessel-end pieces beside their vessel (alignEndPiece): where the weight field is steep (a raised arm turns a weight difference of a few hundredths between two points a millimetre apart into a centimetre), the piece takes the weights of the vessel vertex nearest to it. The thoracodorsal vessels used to part from their main vessel by 12-15 mm at shoulder flexion 180.
import {build} from 'esbuild';
import fs from 'node:fs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
const root = new URL('../', import.meta.url).pathname, out = root + '.sites-runtime/end-follow.mjs';
fs.mkdirSync(root + '.sites-runtime', {recursive: true});
fs.writeFileSync(root + '.sites-runtime/end-follow-entry.ts', "export {makeSoftRig, bindTissue, makePalette, deformTissue, tissueBindings, resolveNeurovascularProfile, alignEndPiece} from '../app/biomechanics-v2/soft-tissue';\nexport {buildUpperLimbMotion, NEUTRAL_POSE} from '../app/mj-motion';\n");
await build({entryPoints: [root + '.sites-runtime/end-follow-entry.ts'], bundle: true, format: 'esm', platform: 'node', outfile: out, loader: {'.json': 'json'}, logLevel: 'error', external: ['three'], absWorkingDir: root});
const m = await import(out);
const {atlas, geometry} = loadFullAtlas(), byId = new Map(atlas.parts.map(p => [p.id, p])), fail = [];
// largest allowed distance between a piece and its vessel, in mm, at each pose (rest is 1.5 mm); the thoracodorsal pieces were 12-15 mm
const limit = [[/thoracodorsal/i, 6], [/./, 7]];
const poses = [['flexion 180', {shoulderFlexion: 180}], ['abduction 180', {shoulderAbduction: 180}], ['rotation -80', {shoulderRotation: -80}], ['rotation 80', {shoulderRotation: 80}]];
const names = /^(Left|Right) (thoracodorsal|axillary|brachial|subscapular|circumflex scapular|anterior circumflex humeral|posterior circumflex humeral|lateral thoracic|deep brachial|subclavian) (artery|vein)$/i;
let checked = 0;
for (const side of ['left', 'right']) {
  const rig = m.makeSoftRig(atlas, side), pals = poses.map(([, pose]) => m.makePalette(rig, m.buildUpperLimbMotion(atlas, side, {...m.NEUTRAL_POSE, ...pose}).transforms));
  for (const p of atlas.parts) {
    if (!p.id.endsWith('-END') || !names.test(p.name)) continue;
    const mp = byId.get(p.id.slice(0, -4)), b = m.tissueBindings[p.id], mb = mp && m.tissueBindings[mp.id];
    if (!b || !mb || b.side !== side) continue;
    const ge = geometry(p), gm = geometry(mp);
    const E = m.bindTissue(rig, m.resolveNeurovascularProfile(p.name, b.profile), ge.positions, p, '', ge.indices), M = m.bindTissue(rig, m.resolveNeurovascularProfile(mp.name, mb.profile), gm.positions, mp, '', gm.indices);
    m.alignEndPiece(E, ge.positions, M, gm.positions, undefined, ge.indices);
    const cell = .003, h = new Map();
    for (let j = 0; j < gm.positions.length / 3; j++) { const k = [Math.floor(gm.positions[j * 3] / cell), Math.floor(gm.positions[j * 3 + 1] / cell), Math.floor(gm.positions[j * 3 + 2] / cell)].join(); (h.get(k) ?? h.set(k, []).get(k)).push(j); }
    const join = [];
    for (let i = 0; i < ge.positions.length / 3; i++) { const x = ge.positions[i * 3], y = ge.positions[i * 3 + 1], z = ge.positions[i * 3 + 2]; let best = 1e9, bj = -1; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (let dz = -1; dz <= 1; dz++) for (const j of h.get([Math.floor(x / cell) + dx, Math.floor(y / cell) + dy, Math.floor(z / cell) + dz].join()) ?? []) { const d = Math.hypot(x - gm.positions[j * 3], y - gm.positions[j * 3 + 1], z - gm.positions[j * 3 + 2]); if (d < best) { best = d; bj = j; } } if (bj >= 0 && best < .0015) join.push([i, bj]); }
    if (!join.length) continue;
    checked++;
    poses.forEach(([label], k) => {
      const mo = new Float32Array(gm.positions.length), eo = new Float32Array(ge.positions.length);
      m.deformTissue(M, gm.positions, pals[k], mo); m.deformTissue(E, ge.positions, pals[k], eo);
      let g = 0; for (const [i, j] of join) g = Math.max(g, Math.hypot(eo[i * 3] - mo[j * 3], eo[i * 3 + 1] - mo[j * 3 + 1], eo[i * 3 + 2] - mo[j * 3 + 2]));
      const max = limit.find(([re]) => re.test(p.name))[1];
      if (g * 1000 > max) fail.push(`${p.name} at ${label}: ${(g * 1000).toFixed(1)} mm from its vessel (limit ${max} mm)`);
    });
  }
}
if (!checked) fail.push('no shoulder vessel-end pieces were checked');
if (fail.length) { console.error(fail.slice(0, 10).join('\n')); process.exit(1); }
console.log(`vessel-end follow passed: ${checked} shoulder pieces, ${poses.length} poses each`);
