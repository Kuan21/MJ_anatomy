// Prevertebral and pretracheal fascia (schematic). Each is a thin sheet with thickness, laid on the front of the structures it covers; nothing around it is moved.
//   Prevertebral fascia: over the front of longus capitis, longus colli, the cervical vertebral bodies and the anterior and middle scalenes, from just below the skull base down to about T1.
//   Pretracheal fascia (the visceral layer): a sleeve that encloses the thyroid gland, the trachea and the oesophagus (with the lower larynx and pharynx at its upper end), deep to the infrahyoid
//   muscles, from the lower thyroid cartilage down to just above the manubrium. It is built slice by slice (fasciaSleeve below), not laid on the front of the gland: a sheet laid from the front
//   ended up in front of sternothyroid and thyrohyoid wherever those muscles touch the gland.
// The sheet surface is found by rays from the front against the covered structures only (the frontmost hit), smoothed so that it bridges small gaps between them, but never pushed into them.
// Vertices that would land inside a neighbour that the sheet must not enter (vessels, nerves, pharynx and oesophagus for the prevertebral fascia; infrahyoid muscles for the pretracheal fascia)
// are pulled back towards the covered surface while that keeps them outside it; where neither is possible the cell is dropped (scripts/measure-neck-fasciae.mjs lists what is left).
import {sub, cross, dot, add, mul} from '../lib/heart-geom.mjs';

// Exact shortcuts for the two tests the sheets repeat many thousand times; they give the same answers as measuring every triangle, only visiting fewer:
//   a point more than 2 cm from the bounding box of a mesh is more than 2 cm from each of its triangles, so the distance tests below (all under 2 cm) are false without measuring;
//   a ray along +x can only hit a triangle whose (y, z) extent holds the ray's (y, z): the ray visits those triangles only, in their original order, with the arithmetic of `ray` in heart-geom.mjs.
const BOX = new WeakMap(), YZ = new WeakMap(), CELL = .002, EPS = 1e-9, cellKey = (a, b) => (a + 50000) * 100000 + (b + 50000);
export const far = (m, p) => { let b = BOX.get(m);
  if (!b) { b = {lo: [Infinity, Infinity, Infinity], hi: [-Infinity, -Infinity, -Infinity]}; for (const tr of m.tris) for (const v of [tr.a, tr.b, tr.c]) for (let k = 0; k < 3; k++) { b.lo[k] = Math.min(b.lo[k], v[k]); b.hi[k] = Math.max(b.hi[k], v[k]); } BOX.set(m, b); }
  let s = 0; for (let k = 0; k < 3; k++) { const e = Math.max(b.lo[k] - p[k], 0, p[k] - b.hi[k]); s += e * e; } return Math.sqrt(s) > .020001; };
export const rayX = (m, o) => { let g = YZ.get(m);
  if (!g) { g = new Map(); m.tris.forEach((tr, i) => { const ys = [tr.a[1], tr.b[1], tr.c[1]], zs = [tr.a[2], tr.b[2], tr.c[2]];
      for (let y = Math.floor((Math.min(...ys) - EPS) / CELL); y <= Math.floor((Math.max(...ys) + EPS) / CELL); y++) for (let z = Math.floor((Math.min(...zs) - EPS) / CELL); z <= Math.floor((Math.max(...zs) + EPS) / CELL); z++) { const k = cellKey(y, z); let l = g.get(k); if (!l) g.set(k, l = []); l.push(i); } });
    YZ.set(m, g); }
  const list = g.get(cellKey(Math.floor(o[1] / CELL), Math.floor(o[2] / CELL))); if (!list) return null;
  const d = [1, 0, 0]; let best = null;
  for (const i of list) { const tr = m.tris[i];
    const e1 = sub(tr.b, tr.a), e2 = sub(tr.c, tr.a), p = cross(d, e2), det = dot(e1, p);
    if (Math.abs(det) < 1e-14) continue;
    const inv = 1 / det, t0 = sub(o, tr.a), u = dot(t0, p) * inv; if (u < 0 || u > 1) continue;
    const q = cross(t0, e1), v = dot(d, q) * inv; if (v < 0 || u + v > 1) continue;
    const t = dot(e2, q) * inv; if (t > 1e-7 && (!best || t < best.t)) best = {t, point: add(o, mul(d, t)), normal: tr.n};
  }
  return best; };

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
  enclose: ['Thyroid gland', 'Isthmus of thyroid gland', 'Pyramidal lobe of thyroid gland', 'Trachea', 'Cricoid cartilage', 'Thyroid cartilage', 'Esophagus',
    'Left inferior pharyngeal constrictor', 'Right inferior pharyngeal constrictor'],
  // the sleeve keeps this far (m) from each: the infrahyoid muscles stay outside it, the carotid sheath contents beside it, and behind it there is room for the prevertebral fascia
  avoid: [['Left sternothyroid', .0003], ['Right sternothyroid', .0003], ['Left sternohyoid', .0003], ['Right sternohyoid', .0003], ['Left thyrohyoid', .0003], ['Right thyrohyoid', .0003],
    ['Left omohyoid', .0003], ['Right omohyoid', .0003], ['Left common carotid artery', .0003], ['Right common carotid artery', .0003], ['Left internal jugular vein', .0003], ['Right internal jugular vein', .0003],
    ['Vagus nerve (X).l', .0003], ['Vagus nerve (X).r', .0003], ['Left anterior jugular vein', .0003], ['Right anterior jugular vein', .0003], ['Sympathetic trunk.l', .0003], ['Sympathetic trunk.r', .0003], ['Seventh cervical vertebra', .0013], ['Retropharyngeal space', .0002], ['Inferior oblique part of left longus colli', .0013], ['Inferior oblique part of right longus colli', .0013],
    ['Vertical intermediate part of left longus colli', .0013], ['Vertical intermediate part of right longus colli', .0013], ['Left longus capitis', .0013], ['Right longus capitis', .0013]],
  y: [1.401, 1.485], dy: .0025, band: .0015, sides: 56, gap: .0006, thick: .0004, deep: .012,
};

const inside = (m, p) => { const votes = [0, .0002, -.0002].map(dy => { let c = 0, from = [p[0], p[1] + dy, p[2]]; for (let k = 0; k < 12; k++) { const h = rayX(m, from); if (!h) break; c++; from = [h.point[0] + 1e-6, from[1], from[2]]; } return c % 2; }); return votes.reduce((a, b) => a + b, 0) >= 2; };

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
  const blocked = p => shun.some(({nm, m}) => { if (far(m, p)) return false; const d = U.dist(nm, p); return d < .00015 || (d < .02 && inside(m, p)); });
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

/** A closed sleeve around the `enclose` meshes, built from horizontal slices: in each slice the outline is the convex hull (x, z) of the enclosed meshes' vertices within `band` of the slice,
 *  pushed out by `gap` + `thick`; where that would enter or come too close to an `avoid` mesh the outline is pulled in, if need be inside the hull (by up to `deep`), and counted as contact.
 *  The outline is sampled at `sides` angles round the slice centre, smoothed round the ring and between slices (never past the pulled-in limit), and given `thick` thickness inwards.
 *  Returns {positions, indices, contact, slices}; the ends are open rings joined by a wall across the thickness. */
export function fasciaSleeve(U, {enclose, avoid, y: [y0, y1], dy, band, sides, gap, thick, deep}) {
  const pts = enclose.filter(n => U.has(n)).map(n => U.mesh(n)), shun = avoid.filter(([n]) => U.has(n)).map(([nm, d]) => ({nm, d, m: U.mesh(nm)}));
  const hull2 = P => { P = P.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (const p of P.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); }
    return lo.slice(0, -1).concat(up.slice(0, -1)); };
  // distance from c along direction (dx, dz) to the hull edge
  const reach = (H, c, dx, dz) => { let best = 0; for (let i = 0; i < H.length; i++) { const a = H[i], b = H[(i + 1) % H.length], ex = b[0] - a[0], ez = b[1] - a[1], den = dx * ez - dz * ex;
    if (Math.abs(den) < 1e-12) continue; const t = ((a[0] - c[0]) * ez - (a[1] - c[1]) * ex) / den, u = ((a[0] - c[0]) * dz - (a[1] - c[1]) * dx) / den; if (t > 0 && u >= -1e-9 && u <= 1 + 1e-9) best = Math.max(best, t); } return best; };
  const inside = (m, p) => { const votes = [0, .0002, -.0002].map(d => { let c = 0, from = [p[0], p[1] + d, p[2]]; for (let k = 0; k < 12; k++) { const h = rayX(m, from); if (!h) break; c++; from = [h.point[0] + 1e-6, from[1], from[2]]; } return c % 2; }); return votes.reduce((a, b) => a + b, 0) >= 2; };
  const blockedBy = (list, p) => list.some(({nm, d, m}) => { if (far(m, p)) return false; const q = U.dist(nm, p); return q < d || (q < .02 && inside(m, p)); }), blocked = p => blockedBy(shun, p);
  const under = shun.filter(({nm}) => /sternothyroid|sternohyoid|thyrohyoid|omohyoid/.test(nm));
  const rings = [];
  for (let y = y1; y >= y0 - 1e-9; y -= dy) {
    // the cross-section: vertices within `band` of the slice, plus the points where triangle edges cross it (long triangles have no vertex near the slice)
    const P = []; for (const {positions: pos, indices: I} of pts) { for (let i = 0; i < pos.length; i += 3) if (Math.abs(pos[i + 1] - y) <= band) P.push([pos[i], pos[i + 2]]);
      for (let i = 0; i < I.length; i += 3) for (const [a, b] of [[I[i], I[i + 1]], [I[i + 1], I[i + 2]], [I[i + 2], I[i]]]) { const ya = pos[3 * a + 1], yb = pos[3 * b + 1];
        if ((ya - y) * (yb - y) < 0) { const t = (y - ya) / (yb - ya); P.push([pos[3 * a] + t * (pos[3 * b] - pos[3 * a]), pos[3 * a + 2] + t * (pos[3 * b + 2] - pos[3 * a + 2])]); } } }
    if (P.length < 12) continue;
    const H = hull2(P), c = H.reduce((a, p) => [a[0] + p[0] / H.length, a[1] + p[1] / H.length], [0, 0]);
    const r = [], lim = [];
    for (let a = 0; a < sides; a++) { const t = a / sides * 2 * Math.PI, dx = Math.cos(t), dz = Math.sin(t), h = reach(H, c, dx, dz); r.push(h);
      // the farthest the outer face may go: hull + gap + thick, pulled in while it (or the inner face) is blocked. Where a neighbour (an infrahyoid muscle on the gland, longus colli behind the
      // oesophagus) already overlaps the enclosed meshes, the outline goes inside the hull, under the neighbour, rather than through it: down to `deep` inside the hull
      let R = h + gap + thick; const at = R => [c[0] + dx * R, y, c[1] + dz * R], low = Math.max(h - deep, .3 * h);
      // a muscle the sleeve must lie deep to (`under`) anywhere along this line: start below its deepest point, so that the sleeve passes under it, not round its front
      for (let q = R; q > low + 1e-9; q -= .0002) if (blockedBy(under, at(q)) || blockedBy(under, at(q - thick))) R = q - .0002;
      while (R > low + 1e-9 && (blocked(at(R)) || blocked(at(R - thick)))) R -= .0002;
      lim.push(Math.max(R, low)); }
    rings.push({y, c, r, lim});
  }
  // smooth the outer radius round each ring and between neighbouring slices (three passes), never past the limit
  let R = rings.map(g => g.lim.slice());
  for (let pass = 0; pass < 3; pass++) R = R.map((row, j) => row.map((v, a) => { let s = 0, n = 0;
    for (const [jj, aa] of [[j, a], [j, a - 1], [j, a + 1], [j - 1, a], [j + 1, a]]) { if (jj < 0 || jj >= R.length) continue; s += R[jj][(aa + sides) % sides]; n++; }
    return Math.min(s / n, rings[j].lim[a]); }));
  // smoothing can carry a point back into a neighbour that sits partly inside the hull: step such points further in (to `low`) until both faces are clear
  R = R.map((row, j) => row.map((v, a) => { const t = a / sides * 2 * Math.PI, g = rings[j], at = R => [g.c[0] + Math.cos(t) * R, g.y, g.c[1] + Math.sin(t) * R], low = Math.max(g.r[a] - deep, .3 * g.r[a]);
    while (v > low + 1e-9 && (blocked(at(v)) || blocked(at(v - thick)))) v -= .0002; return v; }));
  let contact = 0; R.forEach((row, j) => row.forEach((v, a) => { if (v < rings[j].r[a] + gap + thick - 1e-6) contact++; }));
  const positions = [], indices = [], S = sides, n = rings.length, outer = (j, a) => j * S + a, inner = (j, a) => n * S + j * S + a;
  for (const pass of [0, 1]) rings.forEach((g, j) => { for (let a = 0; a < S; a++) { const t = a / S * 2 * Math.PI, rr = R[j][a] - (pass ? thick : 0);
    positions.push(g.c[0] + Math.cos(t) * rr, g.y, g.c[1] + Math.sin(t) * rr); } });
  for (let j = 0; j < n - 1; j++) for (let a = 0; a < S; a++) { const b = (a + 1) % S;
    indices.push(outer(j, a), outer(j + 1, a), outer(j + 1, b), outer(j, a), outer(j + 1, b), outer(j, b));
    indices.push(inner(j, a), inner(j + 1, b), inner(j + 1, a), inner(j, a), inner(j, b), inner(j + 1, b)); }
  for (const j of [0, n - 1]) for (let a = 0; a < S; a++) { const b = (a + 1) % S, f = j === 0;
    indices.push(...(f ? [outer(j, a), outer(j, b), inner(j, b), outer(j, a), inner(j, b), inner(j, a)] : [outer(j, a), inner(j, b), outer(j, b), outer(j, a), inner(j, a), inner(j, b)])); }
  return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices), contact, slices: n};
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
    name: 'Pretracheal fascia', zh: '氣管前筋膜', system: 'connective', kind: 'fascia', cap: 20000, geometry: [fasciaSleeve(U, PRETRACHEAL)], note: NOTE, refs: [],
    card: {
      origin: ['Attached above to the thyroid and cricoid cartilages (and, with the infrahyoid muscles, to the hyoid bone); below it passes behind the manubrium into the superior mediastinum and blends with the fibrous pericardium', '上端附著於甲狀軟骨與環狀軟骨（並隨舌骨下肌群附著於舌骨）；下端經胸骨柄後方進入上縱隔，與纖維心包融合'],
      course: ['Drawn here as a thin schematic sleeve round the thyroid gland, the trachea and the oesophagus, deep to the infrahyoid muscles (sternohyoid, sternothyroid, thyrohyoid, omohyoid); at the sides it meets the carotid sheath, and behind the oesophagus it lies in front of the prevertebral fascia', '這裡以示意薄層畫成包住甲狀腺、氣管與食道的筒狀；位於舌骨下肌群（胸骨舌骨肌、胸骨甲狀肌、甲狀舌骨肌、肩胛舌骨肌）深面，兩側與頸動脈鞘相接，食道後方位於椎前筋膜前方'],
      supply: ['Part of the visceral layer of the deep cervical fascia: it splits to enclose the thyroid gland, so that the gland moves with the larynx and trachea when swallowing; it limits the spread of infection in front of the trachea', '屬於頸深筋膜的臟層，分開包住甲狀腺，使甲狀腺在吞嚥時隨喉與氣管上下移動；也限制氣管前方感染的擴散'],
    },
  }];
}
