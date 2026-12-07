// The paranasal sinuses, which BodyParts3D does not have.
//  - Frontal, sphenoid and ethmoidal sinuses (anterior, middle and posterior ethmoidal cells of each side): the Z-Anatomy skeletal model (CC BY-SA 4.0), vendored in
//    scripts/data/zanatomy-head-neck.json.gz by scripts/extract-zanatomy-headneck.mjs and registered to this atlas on the bones around the nasal cavity.
//  - Maxillary sinus: not in that model. The maxilla of this atlas is drawn as a closed solid with no cavity, so each sinus is built from the inside of its body (schematic):
//    the solid is voxelised (MAXILLARY.CELL), a wall of MAXILLARY.WALL is left all round, the alveolar process below MAXILLARY.Y[0], the frontal process above MAXILLARY.Y[1] and
//    the part medial to the lateral wall of the nasal cavity (|x| below MAXILLARY.X_MEDIAL) are left out; the pits and spikes the tooth roots and canals leave are removed
//    (closing by MAXILLARY.CLOSE, then opening by MAXILLARY.OPEN) and the largest piece that remains is meshed as a smooth closed surface.
// The texts are written for this atlas; positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only, and the final check is the user's.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {chamfer, boxBlur, tetraSurface} from '../lib/voxel-field.mjs';

const data = JSON.parse(gunzipSync(fs.readFileSync(new URL('../data/zanatomy-head-neck.json.gz', import.meta.url))));
const f32 = (s, T) => { const buf = Buffer.from(s, 'base64'); return new T(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.length)); };
const MODEL = ['The shape follows an open anatomical model of this structure, placed on the bones of this atlas.', '形狀依開放解剖模型的對應構造，並對位到本圖譜的骨骼。'];
/** Maxillary sinus from the solid of each maxilla (m): voxel size, wall left all round, height range of the body (above the alveolar process, below the frontal process)
 * the distance from the midline of the lateral wall of the nasal cavity, and the closing and opening radii. */
export const MAXILLARY = {CELL: .001, WALL: .001, Y: [1.548, 1.590], X_MEDIAL: .012, CLOSE: .004, OPEN: .003};

const ETHMOID = (which, zhWhich, where, drain) => [`${zhWhich}篩竇`, {
  origin: [`The ${which} group of the air cells in each labyrinth of the ethmoid bone, between the orbit laterally and the upper nasal cavity medially; ${where[0]}`, `篩骨迷路內的${zhWhich}組氣房，外側為眼眶、內側為鼻腔上部；${where[1]}`],
  course: [`Thin-walled air cells lined by mucosa continuous with that of the nose; they open into the ${drain[0]}. The thin lateral wall (lamina papyracea) separates them from the orbit`, `由薄骨壁圍成、內襯與鼻腔相連黏膜的氣房，開口於${drain[1]}；外側薄骨板（紙板）把它們與眼眶分開`],
  supply: ['Anterior and posterior ethmoidal arteries (from the ophthalmic artery); anterior and posterior ethmoidal nerves (from the nasociliary nerve) and branches of the maxillary nerve', '前、後篩動脈（眼動脈的分支）；前、後篩神經（鼻睫神經的分支）與上頜神經的分支']}];
const CARDS = {
  'Frontal sinus': ['額竇', {
    origin: ['In the frontal bone above the root of the nose and the medial part of each orbit, usually as two unequal halves divided by a bony septum', '位於額骨內、鼻根與兩側眼眶內側部的上方，通常由骨性中隔分成大小不一的左右兩半'],
    course: ['Each half drains downward through the frontonasal duct into the middle meatus (the front of the semilunar hiatus); the anterior cranial fossa lies behind it and the orbit below', '每半向下經額鼻管引流到中鼻道（半月裂孔前部）；後方為前顱窩，下方為眼眶'],
    supply: ['Supraorbital and supratrochlear arteries and the anterior ethmoidal artery; supraorbital nerve (from the ophthalmic nerve)', '眶上動脈、滑車上動脈與前篩動脈；眶上神經（眼神經的分支）']}],
  'Sphenoid sinus': ['蝶竇', {
    origin: ['In the body of the sphenoid bone, behind the upper part of the nasal cavity, usually as two unequal halves divided by a septum', '位於蝶骨體內、鼻腔上部的後方，通常由中隔分成大小不一的左右兩半'],
    course: ['Opens into the sphenoethmoidal recess above the superior concha; the pituitary gland in the hypophysial fossa lies above it, and the cavernous sinus with the internal carotid artery on each side', '開口於上鼻甲上方的蝶篩隱窩；上方為垂體窩內的腦下垂體，兩側為海綿竇與內頸動脈'],
    supply: ['Posterior ethmoidal artery and branches of the sphenopalatine artery; posterior ethmoidal nerve and branches of the maxillary nerve', '後篩動脈與蝶腭動脈的分支；後篩神經與上頜神經的分支']}],
  'anterior ethmoidal sinus': ETHMOID('anterior', '前', ['the front of the labyrinth', '位於迷路前部'], ['middle meatus (the semilunar hiatus and ethmoidal infundibulum)', '中鼻道（半月裂孔與篩漏斗）']),
  'middle ethmoidal sinus': ETHMOID('middle', '中', ['the middle of the labyrinth, raising the ethmoidal bulla', '位於迷路中部，形成篩泡'], ['middle meatus (on or above the ethmoidal bulla)', '中鼻道（篩泡上或其上方）']),
  'posterior ethmoidal sinus': ETHMOID('posterior', '後', ['the back of the labyrinth, next to the sphenoid sinus and the optic canal', '位於迷路後部，靠近蝶竇與視神經管'], ['superior meatus', '上鼻道']),
  'maxillary sinus': ['上頜竇', {
    origin: ['The largest paranasal sinus, filling the body of each maxilla: below the orbit, above the roots of the upper premolar and molar teeth, lateral to the nasal cavity', '最大的副鼻竇，填滿上頜骨體：上為眼眶，下為上排小臼齒與臼齒的牙根，內側為鼻腔'],
    course: ['A pyramid with its base on the lateral wall of the nasal cavity; it opens into the middle meatus through the semilunar hiatus, high on its medial wall, so it drains poorly when upright. The infra-orbital nerve runs in its roof', '呈錐體形，底朝鼻腔外側壁；經內側壁高處的開口通入中鼻道的半月裂孔，直立時引流不易；眶下神經走在其頂壁'],
    supply: ['Branches of the maxillary artery (infra-orbital and superior alveolar arteries); superior alveolar and infra-orbital nerves (from the maxillary nerve)', '上頜動脈的分支（眶下動脈、上齒槽動脈）；上齒槽神經與眶下神經（上頜神經的分支）']}],
};

/** Inside of a closed mesh on a grid (parity of ray crossings along x); returns the mask, dimensions and origin. */
function solid({positions: P, indices: I}, cell, pad) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P[i + k]); hi[k] = Math.max(hi[k], P[i + k]); }
  for (let k = 0; k < 3; k++) { lo[k] -= pad * cell; hi[k] += pad * cell; }
  const dim = [0, 1, 2].map(k => Math.ceil((hi[k] - lo[k]) / cell) + 1), [nx, ny, nz] = dim, mask = new Uint8Array(nx * ny * nz);
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) {
    const Y = lo[1] + y * cell + 1e-7, Z = lo[2] + z * cell + 2e-7, xs = [];
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
      const d0 = (P[b + 1] - P[a + 1]) * (Z - P[a + 2]) - (P[b + 2] - P[a + 2]) * (Y - P[a + 1]), d1 = (P[c + 1] - P[b + 1]) * (Z - P[b + 2]) - (P[c + 2] - P[b + 2]) * (Y - P[b + 1]);
      const d2 = (P[a + 1] - P[c + 1]) * (Z - P[c + 2]) - (P[a + 2] - P[c + 2]) * (Y - P[c + 1]);
      if ((d0 > 0 && d1 > 0 && d2 > 0) || (d0 < 0 && d1 < 0 && d2 < 0)) xs.push((d1 * P[a] + d2 * P[b] + d0 * P[c]) / (d0 + d1 + d2));
    }
    xs.sort((p, q) => p - q);
    for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.max(0, Math.ceil((xs[i] - lo[0]) / cell)); x <= Math.min(nx - 1, Math.floor((xs[i + 1] - lo[0]) / cell)); x++) mask[(z * ny + y) * nx + x] = 1;
  }
  return {mask, dim, lo};
}
/** The largest 6-connected piece of a mask. */
function largest(mask, [nx, ny, nz]) {
  const lab = new Int32Array(mask.length).fill(-1), sizes = [];
  for (let i = 0; i < mask.length; i++) {
    if (!mask[i] || lab[i] >= 0) continue;
    const L = sizes.length, stack = [i]; let n = 0; lab[i] = L;
    while (stack.length) {
      const j = stack.pop(), x = j % nx, y = Math.floor(j / nx) % ny, z = Math.floor(j / (nx * ny)); n++;
      for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {
        const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue;
        const k = (Z * ny + Y) * nx + X; if (mask[k] && lab[k] < 0) { lab[k] = L; stack.push(k); }
      }
    }
    sizes.push(n);
  }
  const best = sizes.indexOf(Math.max(...sizes)), out = new Uint8Array(mask.length);
  for (let i = 0; i < mask.length; i++) out[i] = lab[i] === best ? 1 : 0;
  return out;
}
/** Points of a mask within r (metres) of it: dilation; erosion is the dilation of the outside. */
function grow(mask, dim, cell, r) { const d = chamfer(mask, dim), out = new Uint8Array(mask.length); for (let i = 0; i < mask.length; i++) out[i] = d[i] * cell <= r ? 1 : 0; return out; }
const flip = m => { const o = new Uint8Array(m.length); for (let i = 0; i < m.length; i++) o[i] = 1 - m[i]; return o; };
/** Closing (fills the pits and holes the tooth roots and canals leave), then opening (removes spikes), keeping one piece. */
function smooth(mask, dim, cell) {
  const {CLOSE, OPEN} = MAXILLARY;
  let m = flip(grow(flip(grow(mask, dim, cell, CLOSE)), dim, cell, CLOSE));
  m = grow(flip(grow(flip(m), dim, cell, OPEN)), dim, cell, OPEN);
  return largest(m, dim);
}
/** Maxillary sinus of one maxilla (see the header). */
export function maxillarySinus(maxilla) {
  const {CELL, WALL, Y, X_MEDIAL} = MAXILLARY, {mask, dim, lo} = solid(maxilla, CELL, 3), [nx, ny] = dim, N = mask.length;
  const outside = new Uint8Array(N); for (let i = 0; i < N; i++) outside[i] = 1 - mask[i];
  const depth = chamfer(outside, dim), keep = new Uint8Array(N);
  for (let i = 0; i < N; i++) {
    if (depth[i] * CELL <= WALL) continue;
    const x = lo[0] + (i % nx) * CELL, y = lo[1] + (Math.floor(i / nx) % ny) * CELL;
    if (y >= Y[0] && y <= Y[1] && Math.abs(x) >= X_MEDIAL) keep[i] = 1;
  }
  const inside = smooth(largest(keep, dim), dim, CELL), out = new Uint8Array(N); for (let i = 0; i < N; i++) out[i] = 1 - inside[i];
  const dIn = chamfer(inside, dim), dOut = chamfer(out, dim), field = new Float32Array(N);   // signed, metres: positive outside the sinus
  for (let i = 0; i < N; i++) field[i] = (inside[i] ? -(dOut[i] - .5) : (dIn[i] - .5)) * CELL;
  return tetraSurface(boxBlur(field, dim), dim, lo, CELL, 0);
}

export default function headneckSinuses(U) {
  const out = [], card = name => CARDS[name.replace(/^(Left|Right) /, '')] ?? CARDS[name];
  for (const m of data.meshes) {
    const c = card(m.name); if (!c || !/sinus/.test(m.name)) continue;
    const side = /^Left /.test(m.name) ? '左' : /^Right /.test(m.name) ? '右' : '';
    out.push({name: m.name, zh: side + c[0], system: 'respiratory', kind: 'organ', model: 'zanatomy', cap: 1e9, geometry: [{positions: f32(m.positions, Float32Array), indices: f32(m.indices, Uint32Array)}], card: c[1], refs: [], note: MODEL});
  }
  for (const [W, zh] of [['Right', '右'], ['Left', '左']]) {
    const [mzh, mcard] = CARDS['maxillary sinus'];
    out.push({name: `${W} maxillary sinus`, zh: zh + mzh, system: 'respiratory', kind: 'organ', errorAbs: .0004, geometry: [maxillarySinus(U.mesh(`${W} maxilla`))], card: mcard, refs: []});
  }
  return out;
}
