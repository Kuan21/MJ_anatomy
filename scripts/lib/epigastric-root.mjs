// The superficial epigastric artery arises from the front wall of the femoral artery a finger's breadth below the inguinal ligament. The atlas mesh of it ends 8 to 12 mm in front of the femoral
// artery (a free end). This adds a root tube of the same width from the femoral axis to the lower end of the re-swept epigastric tube, so the artery leaves the wall of the femoral artery
// and no free end shows; the root starts inside the femoral lumen (hidden by its wall) and ends inside the epigastric tube, narrowing to the calibre of the tube where it enters it.
import {sweepChain} from './leg-artery-tubes.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]);
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** r: result of resweepTube ({positions, indices, path, line}); femoralPath: centreline of the femoral artery tube. Returns {positions, indices, path} with the root added, or null when no root is needed (the end already touches the femoral artery). */
export function addEpigastricRoot(r, femoralPath, {sides = 12, enter = .003} = {}) {
  const path = r.path, lowEnd = path[0][1] < path.at(-1)[1] ? 0 : path.length - 1, ordered = lowEnd === 0 ? path : [...path].reverse();   // ordered[0] is the lower end
  let q = femoralPath[0], best = Infinity; for (const p of femoralPath) { const d = len(sub(p, ordered[0])); if (d < best) { best = d; q = p; } }
  if (best < .004) return null;
  // the point of the tube `enter` along it from the lower end, and the radius of the tube there (the rings of the line, nearest to that point)
  let acc = 0, k = 1; while (k < ordered.length - 1 && acc < enter) { acc += len(sub(ordered[k], ordered[k - 1])); k++; }
  const inside = ordered[k], ringR = c => { let b = Infinity, rr = 0; for (const ring of r.line) { const d = len(sub(ring.c, c)); if (d < b) { b = d; rr = ring.r; } } return rr; };
  const rTube = ringR(inside), rWide = Math.max(rTube, median(r.line.slice(0, Math.max(3, Math.floor(r.line.length * .3))).map(x => x.r)) * .95);
  const from = add(q, mul(sub(ordered[0], q), .15)), mid = add(q, mul(sub(inside, q), .55));   // starts a little way along the line, inside the femoral lumen
  const root = sweepChain([{path: [q, from, mid, inside], r0: rWide, r1: rTube}], {sides})[0];
  const base = r.positions.length / 3;
  const positions = new Float32Array(r.positions.length + root.positions.length); positions.set(r.positions, 0); positions.set(root.positions, r.positions.length);
  const indices = new Uint32Array(r.indices.length + root.indices.length); indices.set(r.indices, 0); for (let i = 0; i < root.indices.length; i++) indices[r.indices.length + i] = root.indices[i] + base;
  return {positions, indices, path: lowEnd === 0 ? [q, ...path] : [...path, q], root: {from: q, rWide, rTube}};
}
