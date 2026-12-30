// The clavicular branch of the thoraco-acromial artery lies along the clavicle. At shoulder flexion and abduction 180 it used to leave the bone by 39-46 mm (the field carried it with the humerus); now at most 36 mm (the part that joins the trunk of the artery still follows the trunk), and it stays within 1 mm more than before of the trunk (2.6 mm).
import {build} from 'esbuild';
import fs from 'node:fs';
import {loadFullAtlas} from './lib/full-atlas.mjs';
const root = new URL('../', import.meta.url).pathname, out = root + '.sites-runtime/clavicle-branch.mjs';
fs.mkdirSync(root + '.sites-runtime', {recursive: true});
fs.writeFileSync(root + '.sites-runtime/clavicle-branch-entry.ts', "export {makeSoftRig, bindTissue, makePalette, deformTissue, deformPoint, tissueBindings, resolveNeurovascularProfile} from '../app/biomechanics-v2/soft-tissue';\nexport {buildUpperLimbMotion, NEUTRAL_POSE} from '../app/mj-motion';\n");
await build({entryPoints: [root + '.sites-runtime/clavicle-branch-entry.ts'], bundle: true, format: 'esm', platform: 'node', outfile: out, loader: {'.json': 'json'}, logLevel: 'error', external: ['three'], absWorkingDir: root});
const m = await import(out), {atlas, geometry} = loadFullAtlas(), fail = [];
const poses = [['flexion 180', {shoulderFlexion: 180}], ['abduction 180', {shoulderAbduction: 180}]];
for (const side of ['left', 'right']) {
  const rig = m.makeSoftRig(atlas, side), pals = poses.map(([, pose]) => m.makePalette(rig, m.buildUpperLimbMotion(atlas, side, {...m.NEUTRAL_POSE, ...pose}).transforms));
  const find = n => atlas.parts.find(p => p.name === n), name = `Clavicular branch of ${side} thoraco-acromial artery`;
  const p = find(name), trunk = find(`Trunk of ${side} thoraco-acromial artery`), clav = find(`${side === 'left' ? 'Left' : 'Right'} clavicle`);
  const bind = q => { const g = geometry(q); return {g, sk: m.bindTissue(rig, m.resolveNeurovascularProfile(q.name, m.tissueBindings[q.id].profile), g.positions, q, '', g.indices)}; };
  const B = bind(p), T = bind(trunk), C = geometry(clav).positions;
  const near = (A, X, limit) => { const r = []; for (let i = 0; i < A.length / 3; i += 2) { let best = 1e9, bj = -1; for (let j = 0; j < X.length / 3; j++) { const d = Math.hypot(A[i * 3] - X[j * 3], A[i * 3 + 1] - X[j * 3 + 1], A[i * 3 + 2] - X[j * 3 + 2]); if (d < best) { best = d; bj = j; } } if (best < limit) r.push([i, bj]); } return r; };
  const onBone = near(B.g.positions, C, .004), toTrunk = near(B.g.positions, T.g.positions, .0015);
  if (onBone.length < 20 || toTrunk.length < 10) fail.push(`${side}: too few vertices to check (${onBone.length} on the bone, ${toTrunk.length} on the trunk)`);
  poses.forEach(([label], k) => {
    const bo = new Float32Array(B.g.positions.length), to = new Float32Array(T.g.positions.length);
    m.deformTissue(B.sk, B.g.positions, pals[k], bo); m.deformTissue(T.sk, T.g.positions, pals[k], to);
    let bone = 0, tr = 0;
    for (const [i, j] of onBone) { const c = m.deformPoint({x: C[j * 3], y: C[j * 3 + 1], z: C[j * 3 + 2]}, [0, 1, 0, 0, 0, 0, 0], pals[k]); bone = Math.max(bone, Math.hypot(bo[i * 3] - c.x, bo[i * 3 + 1] - c.y, bo[i * 3 + 2] - c.z)); }
    for (const [i, j] of toTrunk) tr = Math.max(tr, Math.hypot(bo[i * 3] - to[j * 3], bo[i * 3 + 1] - to[j * 3 + 1], bo[i * 3 + 2] - to[j * 3 + 2]));
    if (bone * 1000 > 36) fail.push(`${name} at ${label}: ${(bone * 1000).toFixed(1)} mm from the clavicle (limit 36 mm)`);
    if (tr * 1000 > 3.6) fail.push(`${name} at ${label}: ${(tr * 1000).toFixed(1)} mm from the trunk (limit 3.6 mm)`);
  });
}
if (fail.length) { console.error(fail.join('\n')); process.exit(1); }
console.log('clavicular branch passed: both sides, flexion and abduction 180');
