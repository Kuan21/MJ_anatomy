// Prevertebral and pretracheal fascia (schematic). Each is a thin sheet with thickness, laid on the front of the structures it covers; nothing around it is moved.
//   Prevertebral fascia: over the front of longus capitis, longus colli, the cervical vertebral bodies and the anterior and middle scalenes, from just below the skull base down to about T1.
//   Pretracheal fascia (its anterior layer): in front of the thyroid gland, the lower larynx and the trachea, deep to the infrahyoid muscles, from the thyroid cartilage down to behind the manubrium.
// The sheet surface is found by rays from the front against the covered structures only (the frontmost hit), smoothed so that it bridges small gaps between them, but never pushed into them.
// Vertices that would land inside a neighbour that the sheet must not enter (vessels, nerves, pharynx and oesophagus for the prevertebral fascia; infrahyoid muscles for the pretracheal fascia)
// are pulled back towards the covered surface while that keeps them outside it; where neither is possible the cell is dropped (scripts/measure-neck-fasciae.mjs lists what is left).
import {ray} from '../lib/heart-geom.mjs';

const NOTE = '示意模型：依周圍結構位置自行建立的薄層，厚度與範圍為示意，非實際測量；周圍結構沒有移動。';

export const PREVERTEBRAL = {
  cover: ['Left longus capitis', 'Right longus capitis', 'Superior oblique part of left longus colli', 'Superior oblique part of right longus colli', 'Vertical intermediate part of left longus colli',
    'Vertical intermediate part of right longus colli', 'Inferior oblique part of left longus colli', 'Inferior oblique part of right longus colli', 'Left scalenus anterior', 'Right scalenus anterior',
    'Left scalenus medius', 'Right scalenus medius', 'Left phrenic nerve', 'Right phrenic nerve', 'Atlas', 'Axis', 'Third cervical vertebra', 'Fourth cervical vertebra', 'Fifth cervical vertebra', 'Sixth cervical vertebra', 'Seventh cervical vertebra', 'First thoracic vertebra'],
  avoid: ['Left common carotid artery', 'Right common carotid artery', 'Left internal carotid artery', 'Right internal carotid artery', 'Left internal jugular vein', 'Right internal jugular vein', 'Esophagus', 'Trachea',
    'Left inferior pharyngeal constrictor', 'Right inferior pharyngeal constrictor', 'Left middle pharyngeal constrictor', 'Right middle pharyngeal constrictor', 'Left superior pharyngeal constrictor', 'Right superior pharyngeal constrictor',
    'Pharyngeal raphe', 'Left inferior thyroid artery', 'Right inferior thyroid artery', 'Thyroid gland', 'Cricoid cartilage', 'Thyroid cartilage', 'Hyoid bone',
    'Vagus nerve (X).l', 'Vagus nerve (X).r', 'Left recurrent laryngeal nerve', 'Right recurrent laryngeal nerve'],
  x: [-.046, .046], y: [1.433, 1.568], dx: .0025, dy: .0025, gap: .0006, thick: .0005,
};
export const PRETRACHEAL = {
  cover: ['Thyroid gland', 'Isthmus of thyroid gland', 'Pyramidal lobe of thyroid gland', 'Trachea', 'Cricoid cartilage', 'Median cricothyroid ligament', 'Oblique part of left cricothyroid', 'Straight part of left cricothyroid',
    'Oblique part of right cricothyroid', 'Straight part of right cricothyroid', 'Thyroid cartilage'],
  avoid: ['Left sternothyroid', 'Right sternothyroid', 'Left sternohyoid', 'Right sternohyoid', 'Left common carotid artery', 'Right common carotid artery', 'Left internal jugular vein', 'Right internal jugular vein',
    'Left anterior jugular vein', 'Right anterior jugular vein'],
  x: [-.024, .024], y: [1.396, 1.490], dx: .002, dy: .0025, gap: .0005, thick: .0004,
};

const inside = (m, p) => { const votes = [0, .0002, -.0002].map(dy => { let c = 0, from = [p[0], p[1] + dy, p[2]]; for (let k = 0; k < 12; k++) { const h = ray(m, from, [1, 0, 0]); if (!h) break; c++; from = [h.point[0] + 1e-6, from[1], from[2]]; } return c % 2; }); return votes.reduce((a, b) => a + b, 0) >= 2; };

/** A sheet on the front of `cover`: {positions, indices}, front face first (n vertices), then the back face. */
export function fasciaSheet(U, {cover, avoid, x: [x0, x1], y: [y0, y1], dx, dy, gap, thick}) {
  const names = cover.filter(n => U.has(n)), shun = avoid.filter(n => U.has(n)).map(nm => ({nm, m: U.mesh(nm)}));
  const nx = Math.round((x1 - x0) / dx), ny = Math.round((y1 - y0) / dy), id = (i, j) => j * (nx + 1) + i;
  const hit = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = x0 + i * dx, y = y1 - j * dy; let best = null;
    for (const n of names) { const h = U.rayHit(n, [x, y, .09], [0, 0, -1]); if (h && (best === null || h.point[2] > best)) best = h.point[2]; }
    hit.push(best); }
  // close notches in the outline (two cells deep): grow the covered area by two rings (a new point takes the mean depth of its covered neighbours), shrink it back by two rings, and keep
  // what was added inside the original outline, so that the edge of the sheet does not follow every step of the covered meshes
  const ring = (val, grow) => val.map((v, k) => { const i = k % (nx + 1), j = Math.floor(k / (nx + 1)), nb = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const ii = i + a, jj = j + b; nb.push(ii < 0 || ii > nx || jj < 0 || jj > ny ? null : val[id(ii, jj)]); }
    if (grow) { if (v !== null) return v; const q = nb.filter(x => x !== null); return q.length ? q.reduce((x, y) => x + y, 0) / q.length : null; }
    return v !== null && nb.every(x => x !== null) ? v : null; });
  let closed = ring(ring(hit, true), true); closed = ring(ring(closed, false), false);
  for (let k = 0; k < hit.length; k++) if (hit[k] === null && closed[k] !== null) hit[k] = closed[k];
  const ok = hit.map(h => h !== null), floor = hit.map(h => h === null ? null : h + gap + thick);   // the back face stays `gap` in front of the covered surface
  // smooth (box filter over valid neighbours, four passes), never below the floor: the sheet bridges grooves between the covered structures instead of dipping into them
  let z = floor.slice();
  for (let pass = 0; pass < 4; pass++) z = z.map((v, k) => { if (!ok[k]) return v; const i = k % (nx + 1), j = Math.floor(k / (nx + 1)); let s = 0, c = 0;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const ii = i + a, jj = j + b; if (ii < 0 || ii > nx || jj < 0 || jj > ny || !ok[id(ii, jj)]) continue; s += z[id(ii, jj)]; c++; }
    return Math.max(s / c, floor[k]); });
  // neighbours the sheet must not enter: pull the vertex back towards the covered surface, then make it thinner and closer (down to 0.2 mm gap, 0.2 mm thick) while that clears them
  const dropped = [], contact = [], th = hit.map(() => thick), front = k => { const i = k % (nx + 1), j = Math.floor(k / (nx + 1)); return [x0 + i * dx, y1 - j * dy, z[k]]; };
  const blocked = p => shun.some(({nm, m}) => { const d = U.dist(nm, p); return d < .00015 || (d < .02 && inside(m, p)); });
  const clear = (k, zz, t) => { const p = [...front(k).slice(0, 2), zz]; return !blocked(p) && !blocked([p[0], p[1], zz - t]); };
  for (let k = 0; k < z.length; k++) { if (!ok[k] || clear(k, z[k], th[k])) continue; let found = false;
    for (const [g, t] of [[gap, thick], [.0003, .0003], [.0002, .0002]]) { for (let zz = z[k]; zz >= hit[k] + g + t - 1e-9 && !found; zz -= .0002) if (clear(k, zz, t)) { z[k] = zz; th[k] = t; found = true; } if (found) break; }
    if (found) continue;
    // where a neighbour already touches or enters the covered surface (the meshes overlap before anything is added), or the space between them is too narrow for the sheet, the sheet lies on the
    // covered surface at the thinnest setting (0.2 mm gap, 0.2 mm thick) instead of leaving a hole; both are counted by the measuring script
    const p = [...front(k).slice(0, 2), hit[k] + .0002];
    if (blocked(p)) { z[k] = hit[k] + .0004; th[k] = .0002; contact.push(k); } else { z[k] = hit[k] + .0004; th[k] = .0002; dropped.push([...p, shun.filter(({nm}) => U.dist(nm, p) < .003).map(({nm}) => nm).join('+')]); } }
  // keep cells whose four corners are valid, dropping islands smaller than 6 cells; along the edge, a cell with three valid corners keeps the triangle of those three, so the outline runs
  // diagonally instead of in steps
  const cells = [], part = [];
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const c = [id(i, j), id(i + 1, j), id(i + 1, j + 1), id(i, j + 1)], v = c.filter(k => ok[k]).length;
    if (v === 4) cells.push({i, j, c}); else if (v === 3) part.push({i, j, c: c.filter(k => ok[k])}); }
  const key = (i, j) => `${i},${j}`, at = new Map(cells.map(c => [key(c.i, c.j), c])), group = new Map();
  for (const c of cells) { if (group.has(c)) continue; const comp = [c], q = [c]; group.set(c, comp);
    while (q.length) { const d = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const e = at.get(key(d.i + a, d.j + b)); if (e && !group.has(e)) { group.set(e, comp); comp.push(e); q.push(e); } } } }
  const big = c => c && group.get(c).length >= 6;
  const pos = [], idx = new Map(), faces = [];
  const vert = k => { if (!idx.has(k)) { idx.set(k, pos.length); pos.push(front(k)); } return idx.get(k); };
  for (const c of cells) if (big(c)) faces.push([vert(c.c[0]), vert(c.c[1]), vert(c.c[2])], [vert(c.c[0]), vert(c.c[2]), vert(c.c[3])]);
  for (const c of part) if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => big(at.get(key(c.i + a, c.j + b))))) faces.push(c.c.map(vert));
  const n = pos.length, positions = [...pos, ...[...idx.keys()].map((k, i) => [pos[i][0], pos[i][1], pos[i][2] - th[k]])].flat(), indices = [];
  for (const [a, b, c] of faces) indices.push(a, c, b, n + a, n + b, n + c);   // front face looks forward (+z), back face backward
  const seen = new Map(); for (const [a, b, c] of faces) for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? `${p},${q}` : `${q},${p}`; seen.set(k, (seen.get(k) ?? []).concat([[p, q]])); }
  for (const list of seen.values()) if (list.length === 1) { const [p, q] = list[0]; indices.push(p, q, n + p, q, n + q, n + p); }
  return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices), contact: contact.filter(k => idx.has(k)).length, missing: hit.filter(h => h === null).length, dropped};
}

export default function headneckFasciae(U) {
  return [{
    name: 'Prevertebral fascia', zh: '椎前筋膜', system: 'connective', kind: 'fascia', cap: 20000, geometry: [fasciaSheet(U, PREVERTEBRAL)], note: NOTE, refs: [],
    card: {
      origin: ['Attached above to the base of the skull; it passes down in front of the prevertebral muscles and the bodies of the cervical vertebrae and continues into the thorax in front of the upper thoracic vertebrae', '上端附著於顱底，向下經椎前肌群與頸椎椎體前方，延續入胸腔的上部胸椎前方'],
      course: ['The deepest layer of the deep cervical fascia, drawn here as a thin schematic sheet over longus capitis, longus colli and the vertebral bodies, spreading laterally over the anterior and middle scalenes; the cervical sympathetic trunk lies on its front surface and the carotid sheath lies in front of it laterally', '頸深筋膜最深的一層；這裡以示意薄層畫在頭長肌、頸長肌與椎體前面，向外側蓋住前斜角肌與中斜角肌；頸交感神經幹貼在其前面，外側前方為頸動脈鞘'],
      supply: ['Encloses the prevertebral muscles and the vertebral column; laterally it forms the floor of the posterior triangle and is carried down over the subclavian artery and brachial plexus as the axillary sheath; behind the pharynx it bounds the danger space', '包住椎前肌群與脊柱；外側構成頸後三角的底，並隨鎖骨下動脈與臂神經叢向下延伸為腋鞘；在咽後方構成危險間隙的後界'],
    },
  }, {
    name: 'Pretracheal fascia', zh: '氣管前筋膜', system: 'connective', kind: 'fascia', cap: 20000, geometry: [fasciaSheet(U, PRETRACHEAL)], note: NOTE, refs: [],
    card: {
      origin: ['Attached above to the thyroid and cricoid cartilages (and, with the infrahyoid muscles, to the hyoid bone); below it passes behind the manubrium into the superior mediastinum and blends with the fibrous pericardium', '上端附著於甲狀軟骨與環狀軟骨（並隨舌骨下肌群附著於舌骨）；下端經胸骨柄後方進入上縱隔，與纖維心包融合'],
      course: ['Drawn here as a thin schematic sheet (its front part only) in front of the thyroid gland, the lower larynx and the trachea, deep to sternothyroid and sternohyoid; at the sides it reaches the carotid sheath', '這裡以示意薄層只畫出前面部分：位於甲狀腺、喉下部與氣管前方，在胸骨甲狀肌與胸骨舌骨肌深面；兩側到達頸動脈鞘'],
      supply: ['Part of the visceral layer of the deep cervical fascia: it splits to enclose the thyroid gland, so that the gland moves with the larynx and trachea when swallowing; it limits the spread of infection in front of the trachea', '屬於頸深筋膜的臟層，分開包住甲狀腺，使甲狀腺在吞嚥時隨喉與氣管上下移動；也限制氣管前方感染的擴散'],
    },
  }];
}
