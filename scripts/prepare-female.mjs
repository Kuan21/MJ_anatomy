// Female reproductive anatomy from the Human Reference Atlas (CC BY 4.0), registered onto the BodyParts3D pelvis and packaged like the supplement
// structures. The pieces come from scripts/data/hra-female-pelvis.json.gz (extract-hra-female.mjs). The pelvic bones in the atlas stay the male
// BodyParts3D pelvis; the organs are scaled and placed so the uterus sits above the bladder and in front of the rectum. Educational placement only.
// The female pelvic bones (scripts/data/hra-female-pelvis-bones.json.gz, extract-hra-pelvis-bones.mjs) replace the male hip bones and sacrum when the sex is female.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {createStream, simplify, weldByPosition} from './lib/stream-writer.mjs';
import {atlasPositions, atlasIndices, atlasMeshById} from './lib/atlas-read.mjs';
import {PELVIC_FLOOR_IDS, femaleCopyId, placeClitorisComplex, buildLiftField, liftPositions} from './lib/pelvic-floor-female.mjs';
import {femaleSkin, femaleSkinIndices} from './lib/female-skin.mjs';
import {vaginaTube} from './lib/vagina-tube.mjs';

const root = new URL('../', import.meta.url), out = new URL('public/models/stream/', root), dir = new URL('public/models/female/', root);
fs.mkdirSync(out, {recursive: true}); fs.mkdirSync(dir, {recursive: true});
const source = JSON.parse(gunzipSync(fs.readFileSync(new URL('data/hra-female-pelvis.json.gz', import.meta.url))));
// HRA frame (metres, +y up, +z anterior) → BodyParts3D atlas frame. The similarity transform comes from scripts/fit-female-pelvis.mjs, which registers the HRA
// pelvic bones onto the atlas pelvis with the two femoral head centres as landmarks; the organs use the same transform so they stay inside their own pelvis.
const reg = JSON.parse(fs.readFileSync(new URL('data/female-pelvis-registration.json', import.meta.url)));
const toAtlas = (x, y, z) => reg.rotation.map((r, k) => reg.scale * (r[0] * x + r[1] * y + r[2] * z) + reg.translation[k]);

const NAMES = [ // [regex on HRA node name, English (without side), Chinese, system, paired]
  [/^VH_F_body_of_uterus$/, 'Body of uterus', '子宮體', 'reproductive', false],
  [/^VH_F_fundus_of_uterus$/, 'Fundus of uterus', '子宮底', 'reproductive', false],
  [/^VH_F_lower_uterine_segment$/, 'Lower uterine segment', '子宮下段', 'reproductive', false],
  [/^VH_F_cervix$/, 'Cervix of uterus', '子宮頸', 'reproductive', false],
  [/^VH_F_vagina$/, 'Vagina', '陰道', 'reproductive', false],
  [/^VH_F_cervicovaginal_junction$/, 'Cervicovaginal junction', '子宮頸陰道交界', 'reproductive', false],
  [/^VH_F_broad_ligament$/, 'Broad ligament of uterus', '子宮闊韌帶', 'reproductive', false],
  [/round_ligament_of_uterus$/, 'Round ligament of uterus', '子宮圓韌帶', 'reproductive', true],
  [/uterosacral_ligament$/, 'Uterosacral ligament', '子宮骶韌帶', 'reproductive', true],
  [/cardinal_ligament_of_uterus$/, 'Cardinal ligament of uterus', '子宮主韌帶（子宮頸橫韌帶）', 'reproductive', true],
  [/^VH_F_suspensory_ligament_of_ovary_[LR]$/, 'Suspensory ligament of ovary', '卵巢懸韌帶', 'reproductive', true],
  [/^VH_F_ovarian_ligament_[LR]$/, 'Ovarian ligament', '卵巢韌帶', 'reproductive', true],
  [/^VH_F_mesovarium_[LR]$/, 'Mesovarium', '卵巢繫膜', 'reproductive', true],
  [/_ovary$/, 'Ovary', '卵巢', 'reproductive', true],
  [/^VH_F_ampulla_of_uterine_tube_[LR]$/, 'Ampulla of uterine tube', '輸卵管壺腹', 'reproductive', true],
  [/^VH_F_isthmus_of_fallopian_tube_[LR]$/, 'Isthmus of uterine tube', '輸卵管峽部', 'reproductive', true],
  [/^VH_F_fibria_of_uterine_tube_[LR]$/, 'Fimbriae of uterine tube', '輸卵管繖', 'reproductive', true],
  [/^VH_F_uterine_tube_infundibulum_[LR]$/, 'Infundibulum of uterine tube', '輸卵管漏斗', 'reproductive', true],
  [/uterine_artery$/, 'Uterine artery', '子宮動脈', 'arterial', true],
  [/uterine_vein$/, 'Uterine vein', '子宮靜脈', 'venous', true],
];
// The HRA file labels two round ligaments with the wrong side; laterality here always comes from where the piece lies (+x = the body's left).
const decode = (text, Type) => {const b = Buffer.from(text, 'base64'); return new Type(b.buffer.slice(b.byteOffset, b.byteOffset + b.length));};
// The vagina is the same flattened, open-ended schematic tube as in the uterus detail mode (scripts/lib/vagina-tube.mjs): it starts inside the cervicovaginal junction and runs down and forward to the vestibule.
// (The HRA vagina mesh stood upright behind the vestibule and ended well above it; the tube takes the junction's size and ends at the vestibule, which is where the vulva structures below are placed.)
const mapPieceAtlas = piece => { const raw = decode(piece.positions, Float32Array), p = new Float32Array(raw.length); for (let i = 0; i < raw.length; i += 3) p.set(toAtlas(raw[i], raw[i + 1], raw[i + 2]), i); return {positions: p, indices: decode(piece.indices, Uint32Array)}; };
const vaginaGeometry = vaginaTube(mapPieceAtlas(source.pieces.find(q => q.name === 'VH_F_cervicovaginal_junction')));
const stream = createStream(out, 'female'), report = [], kept = {};   // kept: the simplified arrays of the vagina and the hip bones, from which the clitoral complex is placed (as in scripts/paokao-structures/neck-breast-vulva.mjs)
for (const piece of source.pieces) {
  const rule = NAMES.find(r => r[0].test(piece.name));
  if (!rule) throw new Error('unmapped HRA piece ' + piece.name);
  const raw = decode(piece.positions, Float32Array), positions = new Float32Array(raw.length);
  for (let i = 0; i < raw.length; i += 3) positions.set(toAtlas(raw[i], raw[i + 1], raw[i + 2]), i);
  const welded = piece.name === 'VH_F_vagina' ? {positions: vaginaGeometry.positions, indices: vaginaGeometry.indices} : weldByPosition(positions, decode(piece.indices, Uint32Array));
  const {positions: p, indices: ix} = await simplify(welded.positions, welded.indices, 7000, .004);
  let cx = 0; for (let i = 0; i < p.length; i += 3) cx += p[i]; cx /= p.length / 3;
  const side = rule[4] ? (cx > 0 ? 'Left' : 'Right') : '';
  const name = rule[4] ? `${side} ${rule[1][0].toLowerCase()}${rule[1].slice(1)}` : rule[1];
  stream.add({id: `HRAF-${piece.node}`, conceptId: `HRAF-${piece.node}`, name, system: rule[3], sex: 'female', chineseName: (rule[4] ? (side === 'Left' ? '左' : '右') : '') + rule[2], sourceNode: piece.name, ...(piece.name === 'VH_F_vagina' ? {schematic: true} : {})}, p, ix);
  if (piece.name === 'VH_F_vagina') kept.vagina = p;
  report.push(`${name}: ${welded.indices.length / 3} → ${ix.length / 3} tris`);
}
// Female body surface: the atlas skin is a male mesh (penis and scrotum are part of it), so the female view gets a copy with that part pressed back onto a smooth female groin
// (scripts/lib/female-skin.mjs). Same vertices as the male skin (a few hidden triangles of the penis and scrotum layers are dropped), so it is skinned with the male skin's weights (scripts/alias-female-skin-weights.mjs).
// The pubic hair patch is moved with it: each hair vertex takes the displacement of the nearest skin vertex, so the hair stays on the new surface.
{
  const skinPos = atlasPositions('Skin'), skinIdx = atlasIndices('Skin'), fp = femaleSkin(skinPos, skinIdx), fIdx = femaleSkinIndices(fp, skinIdx);
  stream.add({id: 'HRAF-skin', conceptId: 'HRAF-skin', name: 'Skin', system: 'integumentary', sex: 'female', chineseName: '皮膚', sourceNode: 'BodyParts3D skin, groin reshaped'}, fp, fIdx);
  const cell = .006, grid = new Map(), key = (x, y, z) => `${Math.floor(x / cell)},${Math.floor(y / cell)},${Math.floor(z / cell)}`;
  for (let i = 0; i < skinPos.length; i += 3) { if (skinPos[i + 1] < .7 || skinPos[i + 1] > .98 || skinPos[i + 2] < 0) continue; const k = key(skinPos[i], skinPos[i + 1], skinPos[i + 2]); (grid.get(k) ?? grid.set(k, []).get(k)).push(i); }
  const hairPos = atlasPositions('Pubic hair'), hairIdx = atlasIndices('Pubic hair'), moved = Float32Array.from(hairPos); let shifted = 0;
  for (let i = 0; i < hairPos.length; i += 3) {
    const cx = Math.floor(hairPos[i] / cell), cy = Math.floor(hairPos[i + 1] / cell), cz = Math.floor(hairPos[i + 2] / cell); let best = -1, bd = (2 * cell) ** 2;
    for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) for (const j of grid.get(`${cx + dx},${cy + dy},${cz + dz}`) ?? []) { const d = (skinPos[j] - hairPos[i]) ** 2 + (skinPos[j + 1] - hairPos[i + 1]) ** 2 + (skinPos[j + 2] - hairPos[i + 2]) ** 2; if (d < bd) { bd = d; best = j; } }
    if (best >= 0) { for (let k = 0; k < 3; k++) moved[i + k] += fp[best + k] - skinPos[best + k]; shifted++; }
  }
  stream.add({id: 'HRAF-pubic-hair', conceptId: 'HRAF-pubic-hair', name: 'Pubic hair', system: 'integumentary', sex: 'female', chineseName: '陰毛', sourceNode: 'BodyParts3D pubic hair, moved with the reshaped groin'}, moved, hairIdx);
  report.push(`Skin (female): ${skinPos.length / 3} vertices, groin reshaped; pubic hair: ${shifted} of ${hairPos.length / 3} vertices moved`);
}
// Pelvic bones: one hip bone per side (ilium + ischium + pubis compact bone), sacrum, coccyx.
const bonesSource = JSON.parse(gunzipSync(fs.readFileSync(new URL('data/hra-female-pelvis-bones.json.gz', import.meta.url))));
const boneGroups = [['hip', /_(ilium|ischium|pubis)_compact_bone_L$/, 'Left hip bone', '左髖骨'], ['hip', /_(ilium|ischium|pubis)_compact_bone_R$/, 'Right hip bone', '右髖骨'],
  ['sacrum', /^VH_F_sacrum$/, 'Sacrum', '薦骨'], ['coccyx', /^VH_F_coccyx$/, 'Coccyx', '尾骨']];
for (const [key, re, name, zh] of boneGroups) {
  const pieces = bonesSource.pieces.filter(p => re.test(p.name)); if (!pieces.length) throw new Error('missing HRA bone ' + re);
  const pos = [], idx = []; let base = 0;
  for (const piece of pieces) {
    const raw = decode(piece.positions, Float32Array), ix = decode(piece.indices, Uint32Array);
    for (let i = 0; i < raw.length; i += 3) pos.push(...toAtlas(raw[i], raw[i + 1], raw[i + 2]));
    for (const i of ix) idx.push(i + base); base += raw.length / 3;
  }
  const welded = weldByPosition(Float32Array.from(pos), Uint32Array.from(idx));
  const {positions: p, indices: ix} = await simplify(welded.positions, welded.indices, key === 'hip' ? 16000 : key === 'sacrum' ? 9000 : 2500, .002);
  stream.add({id: `HRAF-bone-${name.replace(/ /g, '-')}`, conceptId: `HRAF-bone-${name.replace(/ /g, '-')}`, name, system: 'skeletal', sex: 'female', chineseName: zh, sourceNode: pieces.map(q => q.name).join(' + ')}, p, ix);
  if (key === 'hip') kept[name] = p;
  report.push(`${name}: ${welded.indices.length / 3} → ${ix.length / 3} tris`);
}
// Pelvic viscera from the same HRA set (scripts/data/hra-female-pelvis-viscera.json.gz): urinary bladder, ureters, vesicouterine pouch, mesosalpinx, uterine
// cornua. In female mode they replace the male bladder, ureters and urethra of the atlas (app/mj-sex.ts), because the male bladder fills the space the uterus occupies.
// The female urethra and the rectouterine pouch are not in the HRA set; they are built here from the neighbouring meshes and marked as schematic.
const viscera = JSON.parse(gunzipSync(fs.readFileSync(new URL('data/hra-female-pelvis-viscera.json.gz', import.meta.url))));
const mapped = piece => { const raw = decode(piece.positions, Float32Array), p = new Float32Array(raw.length); for (let i = 0; i < raw.length; i += 3) p.set(toAtlas(raw[i], raw[i + 1], raw[i + 2]), i); return {positions: p, indices: decode(piece.indices, Uint32Array)}; };
const merged = list => { const pos = [], idx = []; let base = 0; for (const g of list) { pos.push(...g.positions); for (const i of g.indices) idx.push(i + base); base += g.positions.length / 3; } return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)}; };
const vis = re => viscera.pieces.filter(p => re.test(p.name)).map(mapped);
const centroid = P => { const c = [0, 0, 0]; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / (P.length / 3); return c; };
async function addMesh(meta, geom, maxTriangles, error = .004) {
  const welded = weldByPosition(geom.positions, geom.indices), {positions: p, indices: ix} = await simplify(welded.positions, welded.indices, maxTriangles, error);
  stream.add({id: `HRAF-${meta.name.replace(/ /g, '-')}`, conceptId: `HRAF-${meta.name.replace(/ /g, '-')}`, sex: 'female', ...meta}, p, ix);
  report.push(`${meta.name}: ${welded.indices.length / 3} → ${ix.length / 3} tris`);
}
const sideOf = P => centroid(P)[0] > 0 ? 'Left' : 'Right', zhSide = side => side === 'Left' ? '左' : '右';

await addMesh({name: 'Urinary bladder', system: 'urinary', chineseName: '膀胱'}, merged(vis(/bladder_(dome|base|neck)|bladder_dome|urinary_bladder_neck/)), 9000);
await addMesh({name: 'Trigone of urinary bladder', system: 'urinary', chineseName: '膀胱三角'}, merged(vis(/trigone/)), 1500);
await addMesh({name: 'Vesicouterine pouch', system: 'serous', chineseName: '膀胱子宮陷凹'}, merged(vis(/uterovesical_pouch/)), 6000);
await addMesh({name: 'Uterine cornua', system: 'reproductive', chineseName: '子宮角'}, merged(vis(/cornua/)), 1500);
for (const g of vis(/mesosalpinx/)) { const side = sideOf(g.positions); await addMesh({name: `${side} mesosalpinx`, system: 'reproductive', chineseName: `${zhSide(side)}輸卵管繫膜`}, g, 3000); }
// Ureters: the HRA ureter is shorter than the atlas one (the HRA kidney sits lower relative to the pelvis), so it is stretched along its length and shifted
// sideways in proportion, which keeps the bladder end where it is and puts the top end at the atlas renal pelvis.
for (const g of vis(/_ureter$/)) {
  const side = sideOf(g.positions), P = g.positions, atlasP = atlasPositions(`${side} ureter`);
  const top = A => { let y = -Infinity; for (let i = 1; i < A.length; i += 3) y = Math.max(y, A[i]); const sel = []; for (let i = 0; i < A.length; i += 3) if (A[i + 1] > y - .005) sel.push(A[i], A[i + 1], A[i + 2]); return centroid(Float32Array.from(sel)); };
  const hTop = top(P), aTop = top(atlasP); let yb = Infinity; for (let i = 1; i < P.length; i += 3) yb = Math.min(yb, P[i]);
  const out = new Float32Array(P.length);
  for (let i = 0; i < P.length; i += 3) {
    const t = Math.max(0, Math.min(1, (P[i + 1] - yb) / (hTop[1] - yb)));
    out[i] = P[i] + (aTop[0] - hTop[0]) * t; out[i + 1] = yb + (P[i + 1] - yb) * ((aTop[1] - yb) / (hTop[1] - yb)); out[i + 2] = P[i + 2] + (aTop[2] - hTop[2]) * t;
  }
  await addMesh({name: `${side} ureter`, system: 'urinary', chineseName: `${zhSide(side)}輸尿管`}, {positions: out, indices: g.indices}, 6000);
}

// Female urethra: a short tube from the bladder neck down the front wall of the vagina, 4 cm long, 6 mm across.
const tube = (pts, radius, sides = 14) => {
  const pos = [], idx = [];
  pts.forEach((c, k) => { const next = pts[Math.min(k + 1, pts.length - 1)], prev = pts[Math.max(k - 1, 0)], d = next.map((v, i) => v - prev[i]), l = Math.hypot(...d) || 1, a = d.map(v => v / l);
    const ref = Math.abs(a[0]) < .9 ? [1, 0, 0] : [0, 1, 0], u0 = [a[1] * ref[2] - a[2] * ref[1], a[2] * ref[0] - a[0] * ref[2], a[0] * ref[1] - a[1] * ref[0]], ul = Math.hypot(...u0), u = u0.map(v => v / ul), v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
    for (let j = 0; j < sides; j++) { const th = 2 * Math.PI * j / sides; pos.push(...c.map((x, i) => x + radius * (Math.cos(th) * u[i] + Math.sin(th) * v[i]))); } });
  for (let k = 0; k < pts.length - 1; k++) for (let j = 0; j < sides; j++) { const a = k * sides + j, b = k * sides + (j + 1) % sides; idx.push(a, b, a + sides, b, b + sides, a + sides); }
  const n = pos.length / 3; pos.push(...pts[0], ...pts[pts.length - 1]);
  for (let j = 0; j < sides; j++) { idx.push(n, (j + 1) % sides, j); const e = (pts.length - 1) * sides; idx.push(n + 1, e + j, e + (j + 1) % sides); }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
};
{
  const vagina = kept.vagina, neck = centroid(merged(vis(/urinary_bladder_neck/)).positions);
  const frontAt = y => { let z = -Infinity; for (let i = 0; i < vagina.length; i += 3) if (Math.abs(vagina[i + 1] - y) < .003 && Math.abs(vagina[i] - neck[0]) < .012) z = Math.max(z, vagina[i + 2]); return z; };
  let yEnd = Infinity; for (let i = 1; i < vagina.length; i += 3) yEnd = Math.min(yEnd, vagina[i]); yEnd += .0015;   // the urethra ends at the vestibule plane, just inside the lower end of the vagina
  const pts = []; for (let k = 0; k <= 8; k++) { const y = neck[1] + (yEnd - neck[1]) * k / 8, z = k === 0 ? neck[2] : Math.max(frontAt(y), -Infinity) + .0045; pts.push([neck[0], y, Number.isFinite(z) ? z : neck[2]]); }
  await addMesh({name: 'Female urethra', system: 'urinary', chineseName: '女性尿道', schematic: true}, tube(pts, .003), 1200);
}
// Rectouterine pouch: the peritoneal recess behind the cervix, the posterior vaginal fornix and the uterus, in front of the rectum (a flattened sac, schematic).
// At every height the sac sits half way between the back of the uterus, cervix and upper vagina and the front of the rectum, and its lowest point is at the posterior fornix.
// (An earlier version took the middle of a gap measured at one height where the cervix does not reach, read the missing value as 0 and so lay about 2 cm too far forward, inside the cervix and vagina.)
{
  const front = merged([...source.pieces.filter(q => /^VH_F_(cervix|lower_uterine_segment|body_of_uterus|cervicovaginal_junction)$/.test(q.name)).map(mapped), vaginaGeometry]).positions, rectum = atlasPositions('Rectum');
  const slab = (P, y, xw, pick) => { let r = pick === 'min' ? Infinity : -Infinity, any = false; for (let i = 0; i < P.length; i += 3) if (Math.abs(P[i + 1] - y) < .003 && Math.abs(P[i]) < xw) { r = pick === 'min' ? Math.min(r, P[i + 2]) : Math.max(r, P[i + 2]); any = true; } return any ? r : null; };
  const yLow = .876, yHigh = .905, rows = [];
  for (let y = yLow; y <= yHigh + 1e-9; y += .001) { const back = slab(front, y, .02, 'min'), rect = slab(rectum, y, .025, 'max'); if (back !== null && rect !== null && back > rect) rows.push({y, c: (back + rect) / 2, half: Math.max(.0012, Math.min(.004, (back - rect) / 2 - .0008))}); }
  if (rows.length < 16) throw new Error('rectouterine pouch: no gap between the uterus/vagina and the rectum');
  const at = (y, k) => { const r = rows; if (y <= r[0].y) return r[0][k]; for (let i = 1; i < r.length; i++) if (y <= r[i].y) { const t = (y - r[i - 1].y) / (r[i].y - r[i - 1].y); return r[i - 1][k] + t * (r[i][k] - r[i - 1][k]); } return r[r.length - 1][k]; };
  const yTop = rows[rows.length - 1].y - .001, y0 = (yLow + yTop) / 2, ry = (yTop - yLow) / 2, cx = centroid(front)[0], pos = [], idx = [], nu = 24, nv = 14;
  for (let a = 0; a <= nv; a++) for (let b = 0; b < nu; b++) { const th = Math.PI * a / nv, ph = 2 * Math.PI * b / nu, y = y0 + ry * Math.cos(th); pos.push(cx + .022 * Math.sin(th) * Math.cos(ph), y, at(y, 'c') + at(y, 'half') * Math.sin(th) * Math.sin(ph)); }
  for (let a = 0; a < nv; a++) for (let b = 0; b < nu; b++) { const i = a * nu + b, j = a * nu + (b + 1) % nu; idx.push(i, j, i + nu, j, j + nu, i + nu); }
  await addMesh({name: 'Rectouterine pouch', system: 'serous', chineseName: '子宮直腸陷凹', schematic: true}, {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)}, 1500);
}

// Female pelvic floor: the levator ani of the atlas (iliococcygeus, pubococcygeus and puborectalis, left and right) is a male muscle, a deep funnel whose lower border hangs below the vulva's erectile
// structures; in female mode the clitoral complex lay inside it. The female copy has the same mesh, name and sides but is lifted by a smooth vertical shear until its lower border is clear of the
// clitoral complex (scripts/lib/pelvic-floor-female.mjs; the complex is placed here exactly as scripts/paokao-structures/neck-breast-vulva.mjs places it; scripts/test-pelvic-floor-female.mjs checks the
// result against the structures that build creates). The male muscles are hidden in female mode (app/mj-sex.ts).
{
  const complex = placeClitorisComplex(Float64Array.from([...kept['Left hip bone'], ...kept['Right hip bone']]), Float64Array.from(kept.vagina));
  const ZH = {iliococcygeus: '髂骨尾骨肌', pubococcygeus: '恥骨尾骨肌', puborectalis: '恥骨直腸肌'};   // the names the viewer shows for the male muscles (app/mj-naming-data.ts)
  const sources = PELVIC_FLOOR_IDS.map(id => ({id, ...atlasMeshById(id)})), field = buildLiftField(sources.map(m => m.positions), Object.values(complex).map(g => g.positions));
  for (const m of sources) {
    const lifted = liftPositions(m.positions, field);
    stream.add({id: femaleCopyId(m.id), conceptId: femaleCopyId(m.id), name: m.part.name, system: m.part.system, sex: 'female', chineseName: (m.part.name.startsWith('Left') ? '左' : '右') + ZH[m.part.name.split(' ')[1]], sourceNode: `BodyParts3D ${m.id}, lower border raised clear of the clitoral complex`}, lifted, m.indices);
    let up = 0; for (let i = 1; i < lifted.length; i += 3) up = Math.max(up, lifted[i] - m.positions[i]);
    report.push(`${m.part.name} (female copy): ${m.indices.length / 3} tris, raised by up to ${(up * 1000).toFixed(1)} mm`);
  }
}

const info = stream.finish({source: source.source, license: source.license, doi: source.doi, authors: source.authors, sourceSha256: source.sourceSha256,
  attribution: `${source.authors}, Human Reference Atlas ${source.source}. ${source.url}. ${source.license}. Registered to the BodyParts3D body by an iterative-closest-point fit of the pelvis with the femoral head centres as landmarks (scripts/fit-female-pelvis.mjs).`}, new URL('female-stream.json.gz', dir));
console.log(`Female reproductive structures: ${info.parts} pieces in ${info.chunks} packages, ${(info.gzipBytes / 1e6).toFixed(2)} MB compressed.`);
if (process.argv.includes('--verbose')) console.log(report.join('\n'));
