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
  // the swept course itself is faired a little (three passes of a 1-2-1 average on the interior points; the two end rings stay): a single ring pair that turns by 10 degrees on a 0.6 mm step would read as a crease on a tube this wide
  for (let pass = 0; pass < 6; pass++) { const c = ordered.map(x => x.c); for (let k = 2; k < ordered.length - 2; k++) ordered[k] = {...ordered[k], c: [0, 1, 2].map(a => (c[k - 1][a] + 2 * c[k][a] + c[k + 1][a]) / 4)}; }
  let q = femoralPath[0], best = Infinity; for (const p of femoralPath) { const d = len(sub(p, ordered[0].c)); if (d < best) { best = d; q = p; } }
  if (best < .004) return null;
  // the femoral artery's own radius at the root: the distance from the axis point to the nearest surface vertex of the femoral tube (the extension must stay inside it until it leaves the wall)
  let rFem = Infinity; for (let i = 0; i < femoralPositions.length; i += 3) rFem = Math.min(rFem, len(sub([femoralPositions[i], femoralPositions[i + 1], femoralPositions[i + 2]], q)));
  const rBase = median(ordered.slice(0, Math.max(3, Math.floor(ordered.length * .3))).map(x => x.r)), rWide = Math.min(rBase, rFem * .8);
  // the first few millimetres of the swept tube taper to a rounded end: they keep the width of the vessel instead, as the artery goes on into the femoral wall from there
  let acc = 0; const keep = ordered.map((x, i) => { if (i) acc += len(sub(x.c, ordered[i - 1].c)); return acc < .004 ? Math.max(x.r, Math.min(rBase, x.r + (rBase - x.r) * (1 - acc / .004))) : x.r; });
  // the course from the femoral axis to the first ring of the swept tube is one smooth curve (a cubic Hermite curve): it leaves the femoral axis towards the swept tube's first ring and joins the swept course
  // a little further on with that course's own direction, so there is no corner between the root and the vessel (a straight root with a corner at the first ring showed as an angled, flat-looking elbow);
  // the radius changes gradually along the same curve (smoothstep), never in a step
  let join = 1, run = 0; while (join < ordered.length - 1 && run < .012) { run += len(sub(ordered[join].c, ordered[join - 1].c)); join++; }
  const unit = a => { const l = len(a) || 1; return mul(a, 1 / l); }, p0 = q, p1 = ordered[join].c, span = len(sub(p1, p0));
  const m0 = mul(unit(sub(ordered[0].c, q)), span * 1.1), m1 = mul(unit(sub(ordered[Math.min(join + 2, ordered.length - 1)].c, ordered[Math.max(join - 2, 0)].c)), span * 1.1);
  const hermite = u => { const u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2; return [0, 1, 2].map(a => h00 * p0[a] + h10 * m0[a] + h01 * p1[a] + h11 * m1[a]); };
  const steps = Math.max(8, Math.ceil(span / .0008)), curve = [], curveR = [], rJoin = keep[join];
  for (let k = 0; k < steps; k++) { const u = k / steps, e = u * u * (3 - 2 * u); curve.push(hermite(u)); curveR.push(rWide + (rJoin - rWide) * e); }
  const path = [...curve, ...ordered.slice(join).map(x => x.c)], rad = [...curveR, ...keep.slice(join)];
  const t = sweepChain([{path, rad}], {sides, per: 1})[0];
  return {positions: t.positions, indices: t.indices, path: lowEnd === 0 ? path : [...path].reverse(), root: {from: q, rWide, rFem}};
}
