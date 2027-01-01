// A vessel whose source mesh lost stretches in the segmentation is several loose pieces floating a few millimetres to a few centimetres apart (the stability check lists them
// as fragments: a piece 8 mm or more from the rest of its mesh). The missing stretch is drawn as a thin round tube that runs from each loose piece to the nearest piece already
// joined, ending a millimetre inside both; the tube is part of the same mesh, so the vessel is one structure again. The tube is thinner than the vessel (0.6 of its end radius,
// at most 0.8 mm): it reads as the continuation the source dropped, not as a new branch.
import {pieces} from './stability-geom.mjs';
import {weldSurface, endFrame} from './vessel-frames.mjs';
import {tube} from './nerve-schematics.mjs';

export const LINK_FRAGMENTS = new Set(['FJ2025', 'FJ3534', 'FJ3074', 'FJ3075', 'FJ3116', 'FJ3451', 'FJ3473', 'FJ3653']);
const MIN_GAP = .006;   // pieces closer than this are not loose (the check starts at 8 mm)
const MAX_GAP = .03;    // a straight tube over a longer stretch would cross tissue the source never had: a vessel with such a gap is left as it is (all or none)

const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

/** Tube geometry {positions, indices} that joins every loose piece of the mesh to the rest, or null when there is nothing to join. */
export function linkFragments(positions, indices) {
  const pc = pieces(positions, indices); if (pc.pieces.length < 2) return null;
  const verts = pc.pieces.map(() => new Set());
  for (let t = 0; t < indices.length / 3; t++) for (let k = 0; k < 3; k++) verts[pc.pieceOfTri[t]].add(indices[t * 3 + k]);
  const pts = verts.map(s => [...s].map(v => [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]]));
  const centre = list => [0, 1, 2].map(a => list.reduce((s, p) => s + p[a], 0) / list.length);
  const tree = new Set([0]), links = []; let W = null;
  const plan = []; { const t2 = new Set([0]); while (t2.size < pc.pieces.length) { let best = {d: Infinity}; for (let i = 0; i < pc.pieces.length; i++) if (!t2.has(i)) for (const j of t2) for (const a of pts[i]) for (const b of pts[j]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < best.d) best = {d, i, j}; } t2.add(best.i); plan.push(best.d); } }
  if (plan.some(d => d > MAX_GAP)) return {skipped: plan.map(d => Math.round(d * 1e3))};
  while (tree.size < pc.pieces.length) {
    let best = {d: Infinity};
    for (let i = 0; i < pc.pieces.length; i++) if (!tree.has(i)) for (const j of tree) for (const a of pts[i]) for (const b of pts[j]) { const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < best.d) best = {d, i, j, a, b}; }
    tree.add(best.i); if (best.d < MIN_GAP) continue;
    W ??= weldSurface(positions, indices);
    const fa = endFrame(W, best.a), fb = endFrame(W, best.b), r = Math.max(.0004, Math.min(.0008, (fa?.radius ?? .0015) * .6, (fb?.radius ?? .0015) * .6));
    const ca = centre(pts[best.i]), cb = centre(pts[best.j]), chord = unit([0, 1, 2].map(x => best.b[x] - best.a[x]));
    const inA = [0, 1, 2].map(x => best.a[x] + unit([0, 1, 2].map(y => ca[y] - best.a[y]))[x] * Math.min(.001, Math.hypot(...[0, 1, 2].map(y => ca[y] - best.a[y])))), inB = [0, 1, 2].map(x => best.b[x] + unit([0, 1, 2].map(y => cb[y] - best.b[y]))[x] * Math.min(.001, Math.hypot(...[0, 1, 2].map(y => cb[y] - best.b[y]))));
    links.push(tube([inA, best.a, [0, 1, 2].map(x => best.a[x] + chord[x] * best.d / 3), [0, 1, 2].map(x => best.a[x] + chord[x] * 2 * best.d / 3), best.b, inB], r, r, 16, 8));
  }
  if (!links.length) return null;
  const pos = [], idx = []; let base = 0;
  for (const l of links) { for (const v of l.positions) pos.push(v); for (const i of l.indices) idx.push(i + base); base += l.positions.length / 3; }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx), links: links.length};
}
