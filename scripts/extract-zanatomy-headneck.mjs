// Maintainer tool (not run by the build): extracts head-and-neck structures that BodyParts3D does not have (thyroid gland, parathyroid glands, parotid gland with its
// accessory gland and duct, the frontal, sphenoid and ethmoidal sinuses) from the Z-Anatomy models and vendors them in scripts/data/zanatomy-head-neck.json.gz, registered to
// the BodyParts3D frame of this atlas, so that an upstream change or outage can never break a deploy.
//   node scripts/extract-zanatomy-headneck.mjs <directory holding VisceralSystem100.fbx and SkeletalSystem100.fbx>
// Source: https://github.com/LluisV/Z-Anatomy, commit 6c7f9016bd5899ac8edafd31b9900c151df42ed6, Resources/Models/FBX/VisceralSystem100.fbx and SkeletalSystem100.fbx
// (CC BY-SA 4.0; Z-Anatomy's own License.txt also asks for the BodyParts3D credit, CC BY-SA 2.1 Japan). Units are cm. One similarity transform per region (scale, rotation,
// translation) fitted on the bones and cartilages both models share (centre of each) brings them into the atlas frame: 'neck' on the hyoid, the laryngeal cartilages and the
// cervical vertebrae; 'face' on the mandible, the maxillae, the atlas and the axis; 'skull' on the bones around the nasal cavity (frontal, sphenoid, ethmoid, maxillae, nasal,
// zygomatic and palatine bones, vomer), for the paranasal sinuses inside them.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';
import {weldByPosition, simplify} from './lib/stream-writer.mjs';
import {atlasParts} from './lib/tendon-set.mjs';

const dir = process.argv[2]; if (!dir) { console.error('usage: node scripts/extract-zanatomy-headneck.mjs <directory with the Z-Anatomy FBX files>'); process.exit(1); }
const COMMIT = '6c7f9016bd5899ac8edafd31b9900c151df42ed6';
const load = f => { const b = fs.readFileSync(`${dir}/${f}`); const g = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength), ''); g.updateMatrixWorld(true); const m = new Map(); g.traverse(o => { if (!o.isMesh) return; const geo = o.geometry.clone(); geo.applyMatrix4(o.matrixWorld); m.set(o.name, {positions: Float64Array.from(geo.attributes.position.array), indices: geo.index ? Uint32Array.from(geo.index.array) : Uint32Array.from({length: geo.attributes.position.count}, (_, i) => i)}); }); return {m, sha: createHash('sha256').update(b).digest('hex')}; };
const sk = load('SkeletalSystem100.fbx'), vi = load('VisceralSystem100.fbx');
const {parts, read} = atlasParts(), atlasBone = name => { const p = parts.find(q => q.name === name); if (!p) throw new Error('atlas bone ' + name); return read(p).positions; };
const centre = p => { const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[i + k]); hi[k] = Math.max(hi[k], p[i + k]); } return lo.map((v, k) => (v + hi[k]) / 2); };
/** Similarity transform (Horn's quaternion method for the rotation) taking the points src onto dst; returns apply, rms and scale. */
function fit(src, dst) {
  const n = src.length, mean = a => a.reduce((s, v) => v.map((x, k) => s[k] + x / n), [0, 0, 0]), sm = mean(src), dm = mean(dst);
  const A = src.map(v => v.map((x, k) => x - sm[k])), B = dst.map(v => v.map((x, k) => x - dm[k]));
  const H = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; for (let i = 0; i < n; i++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) H[a][b] += A[i][a] * B[i][b];
  const [Sxx, Sxy, Sxz] = H[0], [Syx, Syy, Syz] = H[1], [Szx, Szy, Szz] = H[2];
  const N = [[Sxx + Syy + Szz, Syz - Szy, Szx - Sxz, Sxy - Syx], [Syz - Szy, Sxx - Syy - Szz, Sxy + Syx, Szx + Sxz], [Szx - Sxz, Sxy + Syx, -Sxx + Syy - Szz, Syz + Szy], [Sxy - Syx, Szx + Sxz, Syz + Szy, -Sxx - Syy + Szz]];
  let q = [1, 0, 0, 0]; for (let it = 0; it < 200; it++) { const shift = 1e6; const r = N.map((row, i) => row.reduce((s, v, j) => s + (v + (i === j ? shift : 0)) * q[j], 0)); const l = Math.hypot(...r); q = r.map(v => v / l); }
  const [w, x, y, z] = q, R = [[1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y)], [2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x)], [2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y)]];
  const rot = v => R.map(r => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  let num = 0, den = 0; for (let i = 0; i < n; i++) { const r = rot(A[i]); num += r[0] * B[i][0] + r[1] * B[i][1] + r[2] * B[i][2]; den += A[i][0] ** 2 + A[i][1] ** 2 + A[i][2] ** 2; }
  const s = num / den, t = dm.map((v, k) => v - s * rot(sm)[k]);
  const apply = v => rot(v).map((xx, k) => xx * s + t[k]);
  const rms = Math.sqrt(src.reduce((a, v, i) => a + apply(v).reduce((c, xx, k) => c + (xx - dst[i][k]) ** 2, 0), 0) / n);
  return {apply, rms, scale: s};
}
// [Z-Anatomy bone, atlas bone] per region
const PAIRS = {
  neck: [['Hyoid_bone', 'Hyoid bone'], ['Thyroid_cartilage', 'Thyroid cartilage'], ['Cricoid_cartilage', 'Cricoid cartilage'], ['Vertebra_C3', 'Third cervical vertebra'], ['Vertebra_C4', 'Fourth cervical vertebra'],
    ['Vertebra_C5', 'Fifth cervical vertebra'], ['Vertebra_C6', 'Sixth cervical vertebra'], ['Vertebra_C7', 'Seventh cervical vertebra']],
  face: [['Mandible', 'Mandible'], ['Maxillar', 'Right maxilla'], ['Maxillal', 'Left maxilla'], ['Atlas_(C1)', 'Atlas'], ['Axis_(C2)', 'Axis'], ['Hyoid_bone', 'Hyoid bone']],
  skull: [['Frontal_bone', 'Frontal bone'], ['Sphenoid_bone', 'Sphenoid bone'], ['Ethmoid_bone', 'Ethmoid'], ['Maxillar', 'Right maxilla'], ['Maxillal', 'Left maxilla'], ['Nasal_boner', 'Right nasal bone'],
    ['Nasal_bonel', 'Left nasal bone'], ['Zygomatic_boner', 'Right zygomatic bone'], ['Zygomatic_bonel', 'Left zygomatic bone'], ['Palatine_boner', 'Right palatine bone'], ['Palatine_bonel', 'Left palatine bone'],
    ['Vomer', 'Vomer']],
  pharynx: [['Occipital_bone', 'Occipital bone'], ['Sphenoid_bone', 'Sphenoid bone'], ['Atlas_(C1)', 'Atlas'], ['Axis_(C2)', 'Axis'], ['Vertebra_C3', 'Third cervical vertebra'],
    ['Vertebra_C4', 'Fourth cervical vertebra'], ['Vertebra_C5', 'Fifth cervical vertebra'], ['Vertebra_C6', 'Sixth cervical vertebra'], ['Mandible', 'Mandible'], ['Hyoid_bone', 'Hyoid bone'],
    ['Thyroid_cartilage', 'Thyroid cartilage'], ['Cricoid_cartilage', 'Cricoid cartilage'], ['Maxillar', 'Right maxilla'], ['Maxillal', 'Left maxilla']],
};
// [Z-Anatomy mesh, name in this atlas, region of the fit]
const WANTED = [
  ['Thyroid_gland', 'Thyroid gland', 'neck'],
  ['Superior_parathyroid_glandr', 'Right superior parathyroid gland', 'neck'], ['Superior_parathyroid_glandl', 'Left superior parathyroid gland', 'neck'],
  ['Inferior_parathyroid_glandr', 'Right inferior parathyroid gland', 'neck'], ['Inferior_parathyroid_glandl', 'Left inferior parathyroid gland', 'neck'],
  ['Parotid_glandr', 'Right parotid gland', 'face'], ['Parotid_glandl', 'Left parotid gland', 'face'],
  ['(Accessory_parotid_gland)r', 'Right accessory parotid gland', 'face'], ['(Accessory_parotid_gland)l', 'Left accessory parotid gland', 'face'],
  ['Parotid_ductr', 'Right parotid duct', 'face'], ['Parotid_ductl', 'Left parotid duct', 'face'],
  // the maxillary sinus is not in the model: it is built from this atlas's maxilla (scripts/paokao-structures/headneck-sinuses.mjs)
  ['Sinus_of_frontal_bone', 'Frontal sinus', 'skull'], ['Sinus_of_sphenoid_bone', 'Sphenoid sinus', 'skull'],
  ['Anterior_cells_of_ethmoid_boner', 'Right anterior ethmoidal sinus', 'skull'], ['Anterior_cells_of_ethmoid_bonel', 'Left anterior ethmoidal sinus', 'skull'],
  ['Middle_cells_of_ethmoid_boner', 'Right middle ethmoidal sinus', 'skull'], ['Middle_cells_of_ethmoid_bonel', 'Left middle ethmoidal sinus', 'skull'],
  ['Posterior_cells_of_ethmoid_boner', 'Right posterior ethmoidal sinus', 'skull'], ['Posterior_cells_of_ethmoid_bonel', 'Left posterior ethmoidal sinus', 'skull'],
  ['Mucosa_of_nasal_cavity', 'Nasal mucosa', 'skull'],
  ['Nasopharynx', 'Nasopharynx', 'pharynx'], ['Oropharynx', 'Oropharynx', 'pharynx'], ['Laryngopharynx', 'Laryngopharynx', 'pharynx'],
];
const fits = {};
for (const [region, pairs] of Object.entries(PAIRS)) {
  const src = [], dst = [];
  for (const [zn, an] of pairs) { const m = sk.m.get(zn); if (!m) { console.warn('no Z bone', zn); continue; } src.push(centre(m.positions)); dst.push(centre(atlasBone(an))); }
  fits[region] = fit(src, dst); console.log(region, src.length, 'bones, scale', fits[region].scale.toFixed(5), 'rms', (fits[region].rms * 1000).toFixed(2), 'mm');
}
const out = {source: 'Z-Anatomy (LluisV/Z-Anatomy)', commit: COMMIT, license: 'CC BY-SA 4.0 (Z-Anatomy), with the BodyParts3D credit CC BY-SA 2.1 Japan as required by its License.txt', files: {'SkeletalSystem100.fbx': sk.sha, 'VisceralSystem100.fbx': vi.sha}, fits: Object.fromEntries(Object.entries(fits).map(([k, f]) => [k, {rmsMm: +(f.rms * 1000).toFixed(2), scale: +f.scale.toFixed(6)}])), meshes: []};
for (const [zname, name, region] of WANTED) {
  const m = vi.m.get(zname) ?? sk.m.get(zname); if (!m) { console.warn('missing', zname); continue; }
  const pos = new Float32Array(m.positions.length), f = fits[region];
  for (let i = 0; i < m.positions.length; i += 3) { const v = f.apply([m.positions[i], m.positions[i + 1], m.positions[i + 2]]); pos[i] = v[0]; pos[i + 1] = v[1]; pos[i + 2] = v[2]; }
  let w = weldByPosition(pos, m.indices); w = await simplify(w.positions, w.indices, 8000, .002, ['LockBorder']);
  out.meshes.push({name, zname, region, fitRmsMm: +(f.rms * 1000).toFixed(2), positions: Buffer.from(w.positions.buffer, w.positions.byteOffset, w.positions.byteLength).toString('base64'), indices: Buffer.from(w.indices.buffer, w.indices.byteOffset, w.indices.byteLength).toString('base64')});
  console.log(name, w.positions.length / 3, 'vertices');
}
fs.mkdirSync(new URL('./data/', import.meta.url), {recursive: true});
fs.writeFileSync(new URL('./data/zanatomy-head-neck.json.gz', import.meta.url), gzipSync(Buffer.from(JSON.stringify(out)), {level: 9}));
console.log(out.meshes.length, 'meshes vendored');
