// The superficial epigastric artery arises from the front wall of the femoral artery a finger's breadth below the inguinal ligament. The atlas mesh of it ends 8 to 12 mm in front of the femoral
// artery (a free end). The re-swept tube is therefore swept again as one continuous tube whose lower end is carried on to the femoral axis: the artery leaves the wall of the femoral artery,
// no free end shows, and there is no second tube overlapping the first (two tubes meeting end to end showed a ragged ring where their surfaces coincide).
import {sweepChain} from '../lib/leg-artery-tubes.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]);
const median = a => { const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** r: result of resweepTube ({positions, indices, path, line:[{c, r}]}); femoralPath / femoralPositions: centreline and vertices of the femoral artery tube. Returns {positions, indices, path, root}
 *  with the lower end carried to the femoral axis, or null when no extension is needed (the end already touches the femoral artery). */
export function addEpigastricRoot(r, femoralPath, femoralPositions, {sides = 12} = {}) {
  // the rings of the re-swept tube (12 vertices each, in order along the path): their centres and mean radii are the centre line and the radius profile of the tube as it is drawn
  const S = r.sides ?? 12, n = Math.floor(r.positions.length / (3 * S)), rings = [];
  for (let k = 0; k < n; k++) {
    const c = [0, 0, 0]; for (let j = 0; j < S; j++) for (let a = 0; a < 3; a++) c[a] += r.positions[3 * (k * S + j) + a] / S;
    let rad = 0; for (let j = 0; j < S; j++) rad += len(sub([r.positions[3 * (k * S + j)], r.positions[3 * (k * S + j) + 1], r.positions[3 * (k * S + j) + 2]], c)) / S;
    rings.push({c, r: rad});
  }
  const lowEnd = rings[0].c[1] < rings.at(-1).c[1] ? 0 : rings.length - 1, ordered = lowEnd === 0 ? rings : [...rings].reverse();   // ordered[0] is the lower end
  let q = femoralPath[0], best = Infinity; for (const p of femoralPath) { const d = len(sub(p, ordered[0].c)); if (d < best) { best = d; q = p; } }
  if (best < .004) return null;
  // the femoral artery's own radius at the root: the distance from the axis point to the nearest surface vertex of the femoral tube (the extension must stay inside it until it leaves the wall)
  let rFem = Infinity; for (let i = 0; i < femoralPositions.length; i += 3) rFem = Math.min(rFem, len(sub([femoralPositions[i], femoralPositions[i + 1], femoralPositions[i + 2]], q)));
  const rBase = median(ordered.slice(0, Math.max(3, Math.floor(ordered.length * .3))).map(x => x.r)), rWide = Math.min(rBase, rFem * .8);
  // the first few millimetres of the swept tube taper to a rounded end: they keep the width of the vessel instead, as the artery goes on into the femoral wall from there
  let acc = 0; const keep = ordered.map((x, i) => { if (i) acc += len(sub(x.c, ordered[i - 1].c)); return acc < .004 ? Math.max(x.r, Math.min(rBase, x.r + (rBase - x.r) * (1 - acc / .004))) : x.r; });
  const mid = add(q, mul(sub(ordered[0].c, q), .5)), path = [q, mid, ...ordered.map(x => x.c)], rad = [rWide, (rWide + keep[0]) / 2, ...keep];
  const t = sweepChain([{path, rad}], {sides, per: 1})[0];
  return {positions: t.positions, indices: t.indices, path: lowEnd === 0 ? path : [...path].reverse(), root: {from: q, rWide, rFem}};
}
