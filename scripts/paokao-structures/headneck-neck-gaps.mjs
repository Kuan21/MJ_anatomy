// Neck structures the atlas had no part for, added as marks on the atlas meshes or as schematic tubes:
//   superior horn of thyroid cartilage   the slender process at the top of the back border of each lamina: in this atlas the part of the cartilage above the upper border
//                                        of the lamina (HORN.y), behind it; marked on the cartilage (kind 'landmark', lifted 0.4 mm).
//   oblique line of thyroid cartilage    the ridge on the outer face of each lamina from the superior tubercle (top of the lamina, in front of the horn) down and forward to
//                                        the inferior tubercle (lower border); a narrow band on the outer face (OBLIQUE).
//   dens of axis                         the tooth-like process rising from the body of the axis; in this atlas the part of the axis above DENS.y, where the bone narrows
//                                        to the process (about 13 mm high).
//   submandibular duct                   from the deep part of the submandibular gland forward on the floor of the mouth, first between mylohyoid and hyoglossus, then between
//                                        the sublingual gland and genioglossus, to the sublingual papilla beside the frenulum of the tongue (schematic tube, DUCT).
//   inferior laryngeal nerve             the end of the recurrent laryngeal nerve: from the upper end of the atlas nerve up behind the cricothyroid joint, deep to the lower
//                                        border of the inferior constrictor, on the back of the cricoid lamina towards the arytenoid cartilage (schematic tube, ILN).
// The cervicothoracic (stellate) ganglion is not modelled again: the inferior cervical ganglion of the atlas stands for it (docs/required-structures/aliases.json).
// The card text of each is in app/quiz/card-data.ts (the main card and the quiz share it). Paths and regions were measured on the atlas meshes (right side; x is mirrored
// for the left). Positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only; the final check is the user's.
import {sub, add, mul, cross, dot, len, unit} from '../lib/paokao-util.mjs';
import {clearOf} from './perineal-muscles.mjs';

const SIDES = [{w: 'Right', zh: '右', sx: -1}, {w: 'Left', zh: '左', sx: 1}];
const LIFT = .0004;
/** Superior horn: the cartilage above the upper border of the lamina (m) and behind its back part (z, m); triangles whose lifted face lies within `clear` (m) of the plane of a parallel palatopharyngeus face are left out. */
export const HORN = {y: 1.4985, z: -.002, clear: .0004};
/** Oblique line: superior and inferior tubercle (y, z in m, right side), and half the width of the band (m). */
export const OBLIQUE = {top: [1.4955, .0000], bottom: [1.4745, .0050], r: .0014};
/** Dens of axis: the bone above this height (m). */
export const DENS = {y: 1.5435};
/** Submandibular duct path (m, right side), in the gap below the tongue and above mylohyoid, medial to the sublingual gland; radius at its two ends. */
export const DUCT = {pts: [[-.0175, 1.5230, .0390], [-.0140, 1.5220, .0430], [-.0132, 1.5215, .0460], [-.0108, 1.5210, .0510], [-.0083, 1.5215, .0555], [-.0060, 1.5235, .0600], [-.0042, 1.5265, .0640], [-.0036, 1.5275, .0660]], r: [.0011, .0008]};
/** Inferior laryngeal nerve path above the end of the atlas recurrent laryngeal nerve (m, right side) and radius. */
export const ILN = {pts: [[-.0120, 1.4710, -.0086], [-.0103, 1.4760, -.0088], [-.0088, 1.4810, -.0080], [-.0072, 1.4845, -.0058]], r: [.0008, .0006]};

const NOTE = ['Schematic model: a tube along the standard course, placed on landmarks measured on the atlas; the calibre is a typical value.', '示意模型：沿標準走向、依圖譜量測的標誌放置的圓管；粗細為典型值。'];
const CARD = {
  horn: {origin: ['On the thyroid cartilage', '甲狀軟骨'], course: ['Slender process rising from the top of the back border of the lamina', '由甲狀軟骨板後緣上端向上伸出的細長突起'], supply: ['Its tip is joined to the greater horn of the hyoid by the lateral thyrohyoid ligament', '尖端以外側甲狀舌骨韌帶連到舌骨大角']},
  oblique: {origin: ['On the thyroid cartilage', '甲狀軟骨'], course: ['Ridge on the outer face of the lamina, from the superior tubercle down and forward to the inferior tubercle', '甲狀軟骨板外面由上結節斜向前下到下結節的隆起線'], supply: ['Sternothyroid, thyrohyoid and the inferior pharyngeal constrictor', '胸骨甲狀肌、甲狀舌骨肌與咽下縮肌']},
  dens: {origin: ['On the axis (second cervical vertebra)', '樞椎（第二頸椎）'], course: ['Tooth-like process rising from the upper surface of the body of the axis', '由樞椎椎體上面向上突出的齒狀突起'], supply: ['Apical and alar ligaments at its tip; the transverse ligament of the atlas behind it', '尖端有齒突尖韌帶與翼狀韌帶；後方為寰椎橫韌帶']},
  duct: {origin: ['Deep part of the submandibular gland', '下頜下腺深部'], course: ['Forward on the floor of the mouth between mylohyoid and hyoglossus, then between the sublingual gland and genioglossus, to the sublingual papilla', '在口腔底向前，先行於下頜舌骨肌與舌骨舌肌之間，再行於舌下腺與頦舌肌之間，開口於舌下阜'], supply: ['Carries the saliva of the submandibular gland into the mouth', '把下頜下腺分泌的唾液送入口腔']},
  iln: {origin: ['Recurrent laryngeal nerve, where it enters the larynx', '喉返神經進入喉的部分'], course: ['Up behind the cricothyroid joint, deep to the lower border of the inferior constrictor, into the larynx', '在環甲關節後方、咽下縮肌下緣深面上行進入喉'], supply: ['All the intrinsic muscles of the larynx except cricothyroid; the mucosa below the vocal folds', '除環甲肌外的所有喉內肌；聲帶以下的喉黏膜']},
};

/** Keep only the largest connected piece of a {positions, indices} mesh (triangles joined through shared vertices, positions welded to 1 µm). */
export function largestPiece(g) {
  const P = g.positions, I = g.indices, nT = I.length / 3, key = v => `${Math.round(P[3 * v] * 1e6)},${Math.round(P[3 * v + 1] * 1e6)},${Math.round(P[3 * v + 2] * 1e6)}`;
  const parent = Array.from({length: nT}, (_, i) => i), find = i => parent[i] === i ? i : (parent[i] = find(parent[i])), seen = new Map();
  for (let t = 0; t < nT; t++) for (let k = 0; k < 3; k++) { const q = key(I[3 * t + k]); if (seen.has(q)) parent[find(t)] = find(seen.get(q)); else seen.set(q, t); }
  const size = new Map(); for (let t = 0; t < nT; t++) size.set(find(t), (size.get(find(t)) ?? 0) + 1);
  const best = [...size.entries()].reduce((a, b) => b[1] > a[1] ? b : a)[0], out = [];
  const remap = new Map(), pos = [];
  for (let t = 0; t < nT; t++) if (find(t) === best) for (let k = 0; k < 3; k++) {
    const v = I[3 * t + k]; if (!remap.has(v)) { remap.set(v, pos.length / 3); pos.push(P[3 * v], P[3 * v + 1], P[3 * v + 2]); } out.push(remap.get(v));
  }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(out)};   // unused vertices dropped, so the bounds are those of the kept piece
}

export default function headneckNeckGaps(U, built) {
  const out = [], X = (S, p) => [S.sx * Math.abs(p[0]), p[1], p[2]];
  const cover = name => { const m = U.mesh(name); return {positions: m.positions, indices: m.indices}; };
  const outward = (tr, dir) => { const n = cross(sub(tr.b, tr.a), sub(tr.c, tr.a)); return dot(unit(n), dir) > .3; };
  const mark = (name, zh, parent, geometry, card) => {
    if (!geometry.indices.length) throw new Error(`headneck-neck-gaps: empty patch for ${name}`);
    out.push({name, zh, system: 'skeletal', kind: 'landmark', parent, geometry: [geometry], card, refs: []});
  };
  const TC = 'Thyroid cartilage';
  for (const S of SIDES) {
    const mine = tr => S.sx * tr.mid[0] > .006;
    // ---- superior horn: the cartilage above the upper border of the lamina, at its back
    // palatopharyngeus of the atlas wraps the horn at 0.1-1.2 mm: a horn triangle whose lifted face would lie in the plane of a parallel muscle face (within HORN.clear)
    // is left out, so the mark does not draw on top of the muscle surface
    const pp = `${S.w} palatopharyngeus`, ppFaces = U.has(pp) ? U.mesh(pp).tris.map(t => ({mid: t.mid, n: unit(cross(sub(t.b, t.a), sub(t.c, t.a)))})) : [];
    const free = tr => { const n = unit(cross(sub(tr.b, tr.a), sub(tr.c, tr.a))), p = add(tr.mid, mul(n, LIFT));
      return !ppFaces.some(f => len(sub(f.mid, p)) < .006 && Math.abs(dot(f.n, n)) > .99 && Math.abs(dot(sub(p, f.mid), f.n)) < HORN.clear); };
    mark(`${S.w} superior horn of thyroid cartilage`, `${S.zh}甲狀軟骨上角`, TC, U.patchWhere(TC, tr => mine(tr) && tr.mid[1] > HORN.y && tr.mid[2] < HORN.z && free(tr), LIFT), CARD.horn);
    // ---- oblique line: a band on the outer face of the lamina between the two tubercles
    const ends = [OBLIQUE.top, OBLIQUE.bottom].map(([y, z]) => U.onSurface(TC, [S.sx * .030, y, z], 0));
    const line = [ends[0], U.onSurface(TC, mul(add(ends[0], ends[1]), .5), 0), ends[1]];
    const onLine = U.nearPolyline(line, OBLIQUE.r);
    mark(`${S.w} oblique line of thyroid cartilage`, `${S.zh}甲狀軟骨斜線`, TC,
      U.patchWhere(TC, tr => mine(tr) && onLine(tr) && outward(tr, [S.sx, 0, 0]), LIFT, U.nearPolyline(line, OBLIQUE.r + .004), .0007), CARD.oblique);

    // ---- submandibular duct: schematic tube on the floor of the mouth, moved out of the muscles and glands it runs between
    const duct = U.tube(DUCT.pts.map(p => X(S, p)), DUCT.r[0], DUCT.r[1], 40, 10);
    clearOf(duct, ['Tongue', `${S.w} genioglossus`, `${S.w} hyoglossus`, `${S.w} mylohyoid`, `${S.w} sublingual gland`].filter(n => U.has(n)).map(cover));
    out.push({name: `${S.w} submandibular duct`, zh: `${S.zh}頜下腺管`, system: 'digestive', kind: 'gland', geometry: [duct], card: CARD.duct, refs: [], note: NOTE});

    // ---- inferior laryngeal nerve: continues the atlas recurrent laryngeal nerve from its upper end
    // the recurrent laryngeal nerve is a schematic tube built earlier (thorax-nerves.mjs): its uppermost path point is where this nerve starts
    const rlnSpec = built.find(x => x.name === `${S.w} recurrent laryngeal nerve`);
    if (!rlnSpec?.tubes?.length) throw new Error(`headneck-neck-gaps: ${S.w} recurrent laryngeal nerve is not built yet`);
    const rp = rlnSpec.tubes[0].pts, start = rp.reduce((a, p) => p[1] > a[1] ? p : a);
    const nerve = U.tube([sub(start, [0, .0015, 0]), start, ...ILN.pts.map(p => X(S, p))], ILN.r[0], ILN.r[1], 28, 10);
    clearOf(nerve, ['Cricoid cartilage', TC, `${S.w} arytenoid cartilage`].filter(n => U.has(n)).map(cover));
    out.push({name: `${S.w} inferior laryngeal nerve`, zh: `${S.zh}下喉神經`, system: 'nervous', kind: 'nerve', geometry: [nerve], card: CARD.iln, refs: [], note: NOTE});
  }
  // ---- dens of axis: the process above the body (the triangles near the cut are split first, so the lower edge of the mark is even)
  //      only the largest connected piece is kept: two small bits of the body beside the base of the dens also reach above DENS.y and would show as loose fragments
  mark('Dens of axis', '樞椎齒突', 'Axis', largestPiece(U.patchWhere('Axis', tr => tr.mid[1] > DENS.y, LIFT, p => Math.abs(p[1] - DENS.y) < .002, .0008)), CARD.dens);
  return out;
}
