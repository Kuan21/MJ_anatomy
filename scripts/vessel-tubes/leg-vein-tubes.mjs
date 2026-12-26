// The veins of the lower limb rebuilt as continuous round tubes along their own centrelines (the method of the leg arteries, docs/limb-vessel-rebuild-method.md; same tube sweep, scripts/lib/leg-artery-tubes.mjs).
// The atlas draws these veins as meshes cut into many pieces (the great saphenous vein in 13 to 18 of them, joined by connector pieces with ring seams, sleeves and steps in calibre between them); the vessel tree
// has no veins, so the course of each vein is taken from its own atlas mesh:
//   - every sizeable piece of the mesh gives a centreline (rings every 3 mm, centre and mean radius);
//   - the pieces of one vein are put in order along the vessel and joined end to end (a piece that overlaps the one before it, a sleeve, is trimmed back to where the other stops);
//   - the joined line is resampled and smoothed, so bends are arcs and the pieces leave no kink; the radius is a median and moving average of the rings, so it changes gradually;
//   - veins that carry on as one vessel (popliteal -> femoral) are one tube cut at the joint;
//   - the drained end of a tributary is moved onto the centreline of the vein it drains into, inside its wall (no cone, no stub at the junction); a free end is a rounded tip.
// The part keeps its id and name; only its surface is replaced. Meshes that hold a set of small veins (digital, perforating, plantar metatarsal veins) become one tube per piece, all in the one mesh.
// Reads only the atlas, so it can run in the stream step. Kept outside scripts/lib/ (an input of the paokao step) and apart from work/leg-artery-paths.json.
import {leanWorld, sweepChain} from '../lib/leg-artery-tubes.mjs';
import {closest, centrelinesOf, pointInside} from '../lib/leg-centreline.mjs';
import {meshOf} from '../lib/heart-geom.mjs';
import {tubeTips} from '../lib/tube-tips.mjs';
import {groinPlans, cutBeyondPlane, centreLine} from '../lib/groin-weld.mjs';
import {TriGrid} from '../lib/stability-geom.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]), dist = (a, b) => len(sub(a, b)), unit = a => mul(a, 1 / (len(a) || 1));
export const SIDES_N = 16;   // sides of a cross-section (at least 16, decision 2026-12-24)

/** The veins rebuilt, by name without the side; `into` is the vein the drained (upper) end joins, `set` a mesh of several small veins. */
export const VEINS = [
  {name: 'femoral vein'}, {name: 'popliteal vein'},
  {name: 'great saphenous vein', into: ['femoral vein']},
  {name: 'small saphenous vein', into: ['popliteal vein']},
  {name: 'superficial epigastric vein', into: ['great saphenous vein', 'femoral vein']},
  {name: 'deep femoral vein', into: ['femoral vein']},
  {name: 'lateral circumflex femoral vein', into: ['deep femoral vein', 'femoral vein'], tree: true},
  {name: 'medial circumflex femoral vein', into: ['deep femoral vein', 'femoral vein']},
  {name: 'genicular vein', into: ['popliteal vein']},
  {name: 'anterior tibial vein', into: ['anterior tibial vein', 'popliteal vein']},   // the atlas's short piece at the knee (the recurrent vein along the lateral condyle) drains into the long one
  {name: 'posterior tibial vein', into: ['popliteal vein']},
  {name: 'fibular vein', into: ['posterior tibial vein', 'popliteal vein']},
  {pattern: /^Dorsal venous arch of (left|right) foot$/, into: ['great saphenous vein', 'small saphenous vein', 'plantar venous arch'], both: true},  // the medial piece also meets the plantar arch round the medial border of the foot
  {name: 'dorsal metatarsal vein', into: ['dorsal venous arch'], set: true},
  {pattern: /^Plantar venous arch of (left|right) foot$/, into: ['posterior tibial vein']},
  {pattern: /^Tributary of (left|right) plantar venous arch$/, into: ['plantar venous arch'], set: true},
  {name: 'plantar metatarsal vein', into: ['plantar venous arch'], set: true},
  {pattern: /^Set of (left|right) perforating veins$/, into: ['great saphenous vein', 'small saphenous vein', 'posterior tibial vein', 'anterior tibial vein', 'fibular vein', 'femoral vein', 'popliteal vein'], set: true},
  {pattern: /^Set of (left|right) dorsal digital veins$/, into: ['dorsal metatarsal vein', 'dorsal venous arch'], set: true},
  {pattern: /^Set of (left|right) plantar digital veins$/, into: ['plantar metatarsal vein', 'plantar venous arch'], set: true},
];
const CHAINS = [['popliteal vein', 'femoral vein']];   // carry on as one vein: popliteal (below) to femoral (above)
const MIN_PIECE = .004;   // pieces shorter than this are crumbs of the source mesh
const JOIN_GAP = .045;    // the largest gap closed between two pieces of one vein (the inventory's widest is 38 mm)
const INTO_REACH = .012;  // a drained end this close to the wall of the vein it joins is carried into it
const R_MIN = .0006, R_MAX = .0055;

const lineLen = L => L.reduce((s, q, i) => i ? s + dist(q.c, L[i - 1].c) : 0, 0);
/** Resample a polyline with radii every `step` metres. */
function resample(P, R, step = .003) {
  const outP = [P[0]], outR = [R[0]];
  for (let i = 1; i < P.length; i++) { const d = dist(P[i], P[i - 1]), k = Math.max(1, Math.round(d / step)); for (let j = 1; j <= k; j++) { const t = j / k; outP.push(add(mul(P[i - 1], 1 - t), mul(P[i], t))); outR.push(R[i - 1] * (1 - t) + R[i] * t); } }
  return {P: outP, R: outR};
}
/** Laplacian smoothing with both ends kept (and `pin` indices). */
function smoothLine(P, passes = 12, pin = new Set()) {
  let Q = P.map(p => p.slice());
  for (let k = 0; k < passes; k++) { const N = Q.map(p => p.slice()); for (let i = 1; i < Q.length - 1; i++) if (!pin.has(i)) for (let a = 0; a < 3; a++) N[i][a] = Q[i][a] * .5 + (Q[i - 1][a] + Q[i + 1][a]) * .25; Q = N; }
  return Q;
}
/** Radius profile: empty rings filled, median of 7, moving average of 9, clamped to the vessel's own median range (a swelling where a tributary joins is not kept). */
function smoothRadii(R) {
  let r = R.map(x => x > .0003 ? x : null); const any = r.find(x => x !== null) ?? .0015;
  r = r.map((x, i) => { if (x !== null) return x; let a = i - 1, b = i + 1; while (a >= 0 && r[a] === null) a--; while (b < r.length && r[b] === null) b++; return a >= 0 && b < r.length ? (r[a] + r[b]) / 2 : a >= 0 ? r[a] : b < r.length ? r[b] : any; });
  const win = (arr, i, h) => arr.slice(Math.max(0, i - h), i + h + 1);
  const med = r.map((_, i) => { const w = win(r, i, 3).sort((x, y) => x - y); return w[w.length >> 1]; });
  const sorted = [...med].sort((x, y) => x - y), mid = sorted[sorted.length >> 1], lo = mid * .7, hi = mid * 1.15;
  let avg = med.map(x => Math.min(hi, Math.max(lo, x)));
  for (let k = 0; k < 3; k++) avg = avg.map((_, i) => { const w = win(avg, i, 4); return w.reduce((s, x) => s + x, 0) / w.length; });
  return avg.map(x => Math.min(R_MAX, Math.max(R_MIN, x)));
}

const turn = (a, b, c) => { const u = unit(sub(b, a)), v = unit(sub(c, b)); return Math.acos(Math.max(-1, Math.min(1, dot(u, v)))) * 180 / Math.PI; };
/** Ring centres of a sparse or crumpled mesh can zigzag (a ring off to one side, the next back): a ring where the line turns back by more than 100 degrees is dropped, until none is left. */
function cleanRings(R) { let r = R.slice(), again = true; while (again && r.length > 2) { again = false; for (let i = 1; i < r.length - 1; i++) if (turn(r[i - 1].c, r[i].c, r[i + 1].c) > 100) { r.splice(i, 1); again = true; break; } } return r; }
/** The smoothing rounds a V into a little curl, so each part of a line cut at its corner ends in a hook: its last two points before the corner are laid on the straight line to the corner point. */
function unhook(P, atStart) {
  if (P.length < 5) return P;
  const Q = P.map(p => p.slice()), n = Q.length, e = atStart ? 0 : n - 1, s = atStart ? 1 : -1, a = Q[e + 3 * s];
  Q[e + s] = add(a, mul(sub(Q[e], a), 2 / 3)); Q[e + 2 * s] = add(a, mul(sub(Q[e], a), 1 / 3));
  return Q;
}
/** A line that turns by more than `max` degrees within a few millimetres is two vessels meeting at an angle (two digital veins meeting at a web space, a V): it is cut at the corner, both parts keep the corner point. */
function splitAtCorners(P, R, max = 55) {
  for (let i = 2; i < P.length - 2; i++) if (turn(P[i - 2], P[i], P[i + 2]) > max) {
    let k = i; for (let j = i - 1; j <= i + 1; j++) if (turn(P[j - 1], P[j], P[j + 1]) > turn(P[k - 1], P[k], P[k + 1])) k = j;
    return [...splitAtCorners(unhook(P.slice(0, k + 1), false), R.slice(0, k + 1), max), ...splitAtCorners(unhook(P.slice(k), true), R.slice(k), max)];
  }
  return P.length >= 3 ? [{P, R}] : [];
}

const BONES = ['hip bone', 'femur', 'tibia', 'fibula', 'patella', 'talus', 'calcaneus', 'cuboid bone', 'medial cuneiform bone', 'intermediate cuneiform bone', 'lateral cuneiform bone', 'first metatarsal bone', 'second metatarsal bone', 'third metatarsal bone', 'fourth metatarsal bone', 'fifth metatarsal bone'];
const bonesOf = (w, S) => BONES.map(n => `${S} ${n}`).concat([`Navicular bone of ${S.toLowerCase()} foot`]).filter(n => w.has(n)).map(n => { const m = w.mesh(n); return {name: n, positions: m.positions, indices: m.indices, lo: m.lo, hi: m.hi, mesh: m}; });
/** Every other mesh of the limb that the penetration check reads as solid (system 'skeletal': the muscles, the tendons and the iliotibial tract), below the hip: a push off one muscle must not go into the next. */
const musclesOf = (w, S) => (w._legSolids ??= {})[S] ??= w.entries.filter(e => e.system === 'skeletal' && (e.name.startsWith(S + ' ') || e.name.includes(`${S.toLowerCase()} foot`)) && !BONES.some(n => e.name === `${S} ${n}`) && !/-END$|^PKC-/.test(e.id)).map(e => { const g = e.load(), m = meshOf(g.positions, g.indices); return {name: e.name, positions: g.positions, indices: g.indices, lo: m.lo, hi: m.hi, mesh: m}; }).filter(m => m.lo[1] < 1.0);
/** Signed distance of a point from a mesh: negative inside it. */
const signedTo = (h, q) => { const s = (q[0] - h.point[0]) * h.normal[0] + (q[1] - h.point[1]) * h.normal[1] + (q[2] - h.point[2]) * h.normal[2]; return s < 0 && h.d < .008 ? -h.d : h.d; };   // as the penetration check reads it: behind the nearest face, within 8 mm (farther off, the face normal of a coarse mesh misleads)
/** How far in front of a bone or muscle face a ring centre that lies inside it is pushed (the wall is then cleared by the wall push of clearMeshes): 0.7 of its radius less 1.2 mm, at least 0.3 mm. */
const isBone = name => BONES.some(n => name.endsWith(' ' + n)) || /^Navicular bone/.test(name);
const clearOf = r => Math.max(.0003, r * .7 - .0012);
/** Moves a line off the bones and muscles without kinking it. Each round every ring is read as the penetration check reads it (wallDepth, the same grid): a wall point past its solid's allowance asks for a push
 *  away from that face to 0.4 mm inside it, and a ring centre inside a solid with no allowance asks for a push in front of it (clearOf). A bone outranks a muscle (where a vein is squeezed between the two it
 *  leaves the bone). The pushes are spread along the line (Gaussian, sigma 12 mm, so the line bends gently round the bone instead of being dented) and applied, faded out at the pinned points. Rounds go on
 *  until no ring asks for more than 0.1 mm. */
function clearMeshes(line, R, grid, pin, allow, rounds = 80) {
  const P = line.map(p => p.slice()), n = P.length, step = n > 1 ? P.slice(1).reduce((s, q, i) => s + dist(q, P[i]), 0) / (n - 1) : .002, sig = Math.max(1, .012 / step), K = Math.ceil(sig * 2.5);
  for (let r = 0; r < rounds; r++) {
    const D = P.map(() => [0, 0, 0]); let worst = 0;
    P.forEach((p, i) => {
      // the wall: a point past its solid's allowance asks for a push to 0.4 mm inside it
      const wd = wallDepth(P, R, i, grid, allow); if (wd.excess > 0) { const away = unit(sub(P[i], wd.at)), dir = dot(away, wd.normal) > .2 ? away : wd.normal, d = mul(dir, wd.excess + .0004), pr = len(d) * (isBone(wd.owner) ? 3 : 1); if (pr > (D[i].pr ?? 0)) { D[i] = d; D[i].pr = pr; } worst = Math.max(worst, wd.excess); }   // a bone comes first: where a vein is squeezed between a bone and a muscle, it leaves the bone
      // the centre: behind a face (inside a solid) asks for a push in front of it
      const h = grid.nearest(p[0], p[1], p[2], .008); if (h && !(allow.get(h.owner) > .002)) { const s = (p[0] - h.qx) * h.nx + (p[1] - h.qy) * h.ny + (p[2] - h.qz) * h.nz; if (s < 0) { const d = mul([h.nx, h.ny, h.nz], -s + clearOf(R[i])), pr = len(d) * (isBone(h.owner) ? 3 : 1); if (pr > (D[i].pr ?? 0)) { D[i] = d; D[i].pr = pr; } worst = Math.max(worst, -s); } }
    });
    if (worst < .0001) break;
    for (let i = 0; i < n; i++) {
      if (pin.has(i)) continue;
      let w = 0, acc = [0, 0, 0];
      for (let k = -K; k <= K; k++) { const j = i + k; if (j < 0 || j >= n) continue; const g = Math.exp(-k * k / (2 * sig * sig)); w += g; acc = add(acc, mul(D[j], g)); }
      const m = mul(acc, 1.5 / w);   // spread wide, a little over-applied so the rounds converge
      let fade = 1; for (const q of pin) fade = Math.min(fade, Math.min(1, Math.abs(i - q) / (.75 * sig)));   // the push fades out at a pinned end
      P[i] = add(P[i], mul(m, fade));
    }
  }
  return P;
}

/** The point of a receiving centreline where a drained end goes: the nearest to `from` (within 25 mm of the nearest point) whose end cap (radius rr) stays clear of the bones and muscles (wall at most 1.2 mm in);
 *  the nearest point itself when none is clear. The genicular veins came onto the popliteal vein where it lies on the tibia. */
function clearOnPath(P, from, rr, meshes) {
  const n0 = nearestOnPath(P, from), cand = [];
  for (let i = 0; i < P.length - 1; i++) { const seg = dist(P[i], P[i + 1]), k = Math.max(1, Math.ceil(seg / .001)); for (let j = 0; j <= k; j++) { const q = add(P[i], mul(sub(P[i + 1], P[i]), j / k)); if (dist(q, n0.q) < .025) cand.push({q, i}); } }
  cand.sort((a, b) => dist(a.q, from) - dist(b.q, from));
  const near = meshes.filter(m => from[0] > m.lo[0] - .03 && from[0] < m.hi[0] + .03 && from[1] > m.lo[1] - .03 && from[1] < m.hi[1] + .03 && from[2] > m.lo[2] - .03 && from[2] < m.hi[2] + .03);
  for (const c of cand) if (near.every(m => { const h = closest(m.mesh, c.q); return !h || signedTo(h, c.q) >= rr - .0012; })) return {q: c.q, i: Math.min(c.i, P.length - 2), d: dist(c.q, from)};
  return n0;
}
/** A free end (one that drains nowhere) that lies inside a bone or muscle mesh is cut back to where the line leaves it (at most 8 mm, at least 3 points kept): its rounded cap otherwise stood inside the mesh. */
function trimInside(v, meshes, keepStart, keepEnd) {
  const inside = q => meshes.some(m => { const h = closest(m.mesh, q); return h && signedTo(h, q) < 0; });
  for (const atStart of [true, false]) {
    if (atStart ? keepStart : keepEnd) continue;
    let cut = 0; const L = () => v.P.length;
    while (L() > 3 && cut < .008 && inside(atStart ? v.P[0] : v.P[L() - 1])) { const a = atStart ? v.P.shift() : v.P.pop(); atStart ? v.R.shift() : v.R.pop(); cut += dist(a, atStart ? v.P[0] : v.P[L() - 1]); }
  }
}

/** The deepest a ring's wall goes into the solids of the limb, read exactly as the penetration check reads it (scripts/lib/stability-static.mjs: the nearest face of all the solids together, from a grid of 8 mm
 *  cells; a point behind that face and more than 2 mm from it is that far in): 16 points round the ring, and the rounded cap at an end. Returns the point that goes deepest past its solid's allowance (`allow`: solid name -> metres, default 0): {depth, excess, normal, owner, at}; the allowance of a solid not in `allow` is 1.4 mm. */
function wallDepth(P, R, i, grid, allow = null) {
  const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tn = unit(sub(b, a)), ref = Math.abs(tn[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
  const u = unit(sub(ref, mul(tn, dot(ref, tn)))), w = [tn[1] * u[2] - tn[2] * u[1], tn[2] * u[0] - tn[0] * u[2], tn[0] * u[1] - tn[1] * u[0]];
  const pts = []; for (let k = 0; k < 16; k++) { const ang = k * Math.PI / 8; pts.push(add(P[i], add(mul(u, R[i] * Math.cos(ang)), mul(w, R[i] * Math.sin(ang))))); }
  if (i === 0 || i === P.length - 1) {   // the rounded cap beyond an end: its tip and a ring half way out
    const out = i === 0 ? mul(tn, -1) : tn; pts.push(add(P[i], mul(out, R[i])));
    for (let k = 0; k < 8; k++) { const ang = k * Math.PI / 4; pts.push(add(add(P[i], mul(out, R[i] * .707)), add(mul(u, R[i] * .707 * Math.cos(ang)), mul(w, R[i] * .707 * Math.sin(ang))))); }
  }
  let best = {depth: 0, excess: -1, normal: null};
  for (const q of pts) {
    const h = grid.nearest(q[0], q[1], q[2], .008); if (!h) continue;
    if ((q[0] - h.qx) * h.nx + (q[1] - h.qy) * h.ny + (q[2] - h.qz) * h.nz >= 0) continue;
    const ex = h.d - (allow?.get(h.owner) ?? .0014); if (ex > best.excess) best = {depth: h.d, excess: ex, normal: [h.nx, h.ny, h.nz], owner: h.owner, at: [h.qx, h.qy, h.qz]};
  }
  return best;
}


/** How deep the atlas mesh of a vein goes into each muscle of the limb, read as the penetration check reads it (the nearest face of all the solids; behind it and more than 2 mm off; three vertices or more),
 *  less 1 mm (the delivered atlas mesh was smoothed once, which moved it a little; at least 1.4 mm): solid name -> metres. Bones and the iliotibial tract (a thin sheet: its edge reads as deep) get none. */
function sourceAllowance(w, id, grid) {
  const V = w.entries.find(e => e.id === id).load().positions, per = new Map(), out = new Map();
  for (let k = 0; k < V.length; k += 3) {
    const h = grid.nearest(V[k], V[k + 1], V[k + 2], .008); if (!h || h.d <= .002) continue;
    if ((V[k] - h.qx) * h.nx + (V[k + 1] - h.qy) * h.ny + (V[k + 2] - h.qz) * h.nz >= 0) continue;
    const e = per.get(h.owner) ?? {n: 0, d: 0}; e.n++; e.d = Math.max(e.d, h.d); per.set(h.owner, e);
  }
  for (const [o, e] of per) if (e.n >= 3 && !isBone(o) && !/iliotibial tract/.test(o)) out.set(o, Math.max(.0014, e.d - .001));
  return out;
}

/** Points of a flat position array. */
const vertsOf3 = P => { const out = []; for (let i = 0; i < P.length; i += 3) out.push([P[i], P[i + 1], P[i + 2]]); return out; };
/** Positions of several meshes as one array. */
const all3 = (first, rest) => { const out = new Float32Array(first.length + rest.reduce((s, p) => s + p.length, 0)); let o = 0; for (const p of [first, ...rest]) { out.set(p, o); o += p.length; } return out; };

/** Dijkstra over the welded surface graph from several sources: distance, previous vertex and the source each vertex is nearest to. */
function geodesic(t, sources) {
  const n = t.pts.length, d = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), lab = new Int32Array(n).fill(-1), heap = [];
  const push = (x, v) => { heap.push([x, v]); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = 2 * i + 1, r = l + 1; let m = i; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  for (const s of sources) { d[s] = 0; lab[s] = s; push(0, s); }
  while (heap.length) { const [x, v] = pop(); if (x > d[v]) continue; for (const [u, wgt] of t.adj[v]) if (x + wgt < d[u]) { d[u] = x + wgt; prev[u] = v; lab[u] = lab[v]; push(x + wgt, u); } }
  return {d, prev, lab};
}
/** Start vertices of the disconnected pieces of a mesh, each with its size (diagonal of its box). */
function piecesOf(g) {
  const t = tubeTips({pos: g.positions, idx: g.indices}, 1), n = t.pts.length, seen = new Int8Array(n), out = [];
  for (let i = 0; i < n; i++) if (!seen[i]) { const lo = [9, 9, 9], hi = [-9, -9, -9], st = [i]; seen[i] = 1; while (st.length) { const v = st.pop(); for (let a = 0; a < 3; a++) { lo[a] = Math.min(lo[a], t.pts[v][a]); hi[a] = Math.max(hi[a], t.pts[v][a]); } for (const u of t.adj[v].keys()) if (!seen[u]) { seen[u] = 1; st.push(u); } } out.push({p: t.pts[i], diag: len(sub(hi, lo))}); }
  return out;
}
/** The vessels of one connected piece of a mesh, as a tree: the tips of the tube (tubeTips), the surface paths that join them, split at every junction; the two paths at a junction that carry on most nearly straight
 *  are one vessel, any other path there is a branch that starts on it. Each vessel is a line of rings (centre of the wall vertices nearest to that stretch of the path, every 3 mm).
 *  Returns [{rings, parent, atStart}]: `parent` is the index of the vessel a branch starts on (null for the main vessel), `atStart` whether the branch's first ring is the junction end. */
function treeOf(g, startPoint, {bin = .003, minBranch = .03} = {}) {
  // the welded graph of the whole mesh; the piece is the one holding startPoint
  const t0 = tubeTips({pos: g.positions, idx: g.indices}, 1); let start = 0, bd = Infinity; t0.pts.forEach((p, i) => { const d = dist(p, startPoint); if (d < bd) { bd = d; start = i; } });
  const t = tubeTips({pos: g.positions, idx: g.indices}, minBranch, start), {tips} = t;
  const walk = (from, prev, stop) => { const out = []; for (let v = from; v >= 0; v = prev[v]) { out.push(v); if (stop && stop.has(v)) break; } return out; };
  const paths = [walk(tips[1], geodesic(t, [tips[0]]).prev)], inSkel = new Set(paths[0]);
  for (const tip of tips.slice(2)) { const p = walk(tip, geodesic(t, [...inSkel]).prev, inSkel); if (p.length < 3) continue; paths.push(p); for (const v of p) inSkel.add(v); }
  // split the paths at the junctions (the last vertex of every branch path)
  const junctions = new Set(paths.slice(1).map(p => p[p.length - 1])), edges = [];
  for (const p of paths) { let cur = [p[0]]; for (let i = 1; i < p.length; i++) { cur.push(p[i]); if (junctions.has(p[i]) && i < p.length - 1) { edges.push(cur); cur = [p[i]]; } } if (cur.length > 1) edges.push(cur); }
  // rings of each edge: the wall vertices nearest to that edge, binned by the distance along it
  const skel = edges.flat(), near = geodesic(t, skel), owner = new Map(); edges.forEach((e, k) => { let run = 0; e.forEach((v, i) => { if (i) run += dist(t.pts[v], t.pts[e[i - 1]]); if (!owner.has(v) || junctions.has(v)) owner.set(v, [k, run]); }); });
  const bins = edges.map(() => new Map());
  for (let v = 0; v < t.pts.length; v++) { if (near.d[v] > .008 || near.lab[v] < 0) continue; const o = owner.get(near.lab[v]); if (!o) continue; const key = Math.floor(o[1] / bin), m = bins[o[0]]; (m.get(key) ?? m.set(key, []).get(key)).push(v); }
  let lines = edges.map((e, k) => ({ends: [e[0], e[e.length - 1]], rings: [...bins[k]].sort((a, b) => a[0] - b[0]).map(([, vs]) => { const c = [0, 0, 0]; for (const v of vs) for (let a = 0; a < 3; a++) c[a] += t.pts[v][a] / vs.length; return {c, r: 0}; })})).filter(l => l.rings.length >= 2);
  for (const j of junctions) {   // the lines that meet at a junction end at one shared centre (the mean of their end rings; the junction vertex itself is on the wall)
    const at = []; for (const l of lines) { if (l.ends[0] === j) at.push(l.rings[0]); if (l.ends[1] === j) at.push(l.rings[l.rings.length - 1]); }
    if (!at.length) continue; const c = [0, 1, 2].map(a => at.reduce((s, q) => s + q.c[a], 0) / at.length); for (const q of at) q.c = c.slice();
  }
  // join the lines at each junction: the pair that carries on most nearly straight is one vessel
  const tanAt = (l, end) => { const R = l.rings, k = Math.min(R.length - 1, 3); return end === 0 ? unit(sub(R[k].c, R[0].c)) : unit(sub(R[R.length - 1 - k].c, R[R.length - 1].c)); };   // pointing away from the junction
  const vessels = lines.map(l => ({rings: l.rings, ends: l.ends.slice(), parent: null, atStart: false}));
  for (const j of junctions) {
    const at = []; vessels.forEach((v, k) => { if (!v.rings) return; if (v.ends[0] === j) at.push([k, 0]); else if (v.ends[1] === j) at.push([k, 1]); });
    if (at.length < 2) continue;
    let pair = null; for (let a = 0; a < at.length; a++) for (let b = a + 1; b < at.length; b++) { const s = dot(tanAt(vessels[at[a][0]], at[a][1]), tanAt(vessels[at[b][0]], at[b][1])); if (!pair || s < pair.s) pair = {s, a: at[a], b: at[b]}; }
    const [ka, ea] = pair.a, [kb, eb] = pair.b, A = vessels[ka], B = vessels[kb];
    const ra = ea === 1 ? A.rings : [...A.rings].reverse(), rb = eb === 0 ? B.rings : [...B.rings].reverse(), eA = ea === 1 ? A.ends[0] : A.ends[1], eB = eb === 0 ? B.ends[1] : B.ends[0];
    A.rings = ra.concat(rb.slice(1)); A.ends = [eA, eB]; B.rings = null; B.mergedInto = ka;
    vessels.forEach(v => { if (v.parent === kb) v.parent = ka; });
    for (const [k, e] of at) if (k !== ka && k !== kb) { vessels[k].parent = ka; vessels[k].atStart = e === 0; }
  }
  const keep = vessels.map((v, k) => v.rings ? k : -1).filter(k => k >= 0), idxOf = k => { while (vessels[k].mergedInto !== undefined) k = vessels[k].mergedInto; return keep.indexOf(k); };
  return keep.map(k => ({rings: vessels[k].rings, parent: vessels[k].parent === null ? null : idxOf(vessels[k].parent), atStart: vessels[k].atStart}));
}
/** Radius of the source tube at each point of a line: the median distance from the line of the mesh vertices in a slab across it (4 mm thick, widened up to 24 mm where the mesh has few vertices, as the femoral vein's rings
 *  lie 3 cm apart), for a set mesh taken over the nearest cluster of distances (the vein's own wall: the mesh holds its neighbours too). The median, not the nearest surface: a cut-up mesh keeps overlapping inner walls that come close to the centreline. */
function radiiFromSlab(P, V, set = false) {
  return P.map((p, i) => {
    const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], tn = unit(sub(b, a));
    for (let h = .002; h <= .012; h *= 1.5) {
      const perp = [];
      for (let k = 0; k < V.length; k += 3) { const d = [V[k] - p[0], V[k + 1] - p[1], V[k + 2] - p[2]], al = dot(d, tn); if (Math.abs(al) > h) continue; const q = len(sub(d, mul(tn, al))); if (q < .012) perp.push(q); }
      if (perp.length >= 6) { perp.sort((x, y) => x - y); if (!set) return perp[perp.length >> 1]; const p10 = perp[Math.floor(perp.length * .1)], own = perp.filter(q => q <= Math.max(p10 * 2.2, p10 + .0008)); return own[own.length >> 1]; }   // the vein's own wall (the nearest cluster), not a neighbour of the same set mesh
    }
    return 0;
  });
}

/** Order the piece lines of one vein along the vessel and join them into one line: start from the piece with the highest point (veins drain upwards), add the nearest free end of the remaining pieces at either end of the line.
 *  A piece whose first rings lie alongside the line's end (a sleeve) loses those rings. Returns {P, R, joins: [gap in metres]}. */
function joinPieces(lines) {
  const left = lines.map(L => L.slice());
  left.sort((a, b) => Math.max(...b.map(q => q.c[1])) - Math.max(...a.map(q => q.c[1])));
  let chain = left.shift(); if (chain[0].c[1] < chain[chain.length - 1].c[1]) chain.reverse();
  const joins = [];
  for (;;) {
    let best = null;
    for (let k = 0; k < left.length; k++) for (const atEnd of [true, false]) for (const rev of [false, true]) {
      const L = rev ? [...left[k]].reverse() : left[k], here = atEnd ? chain[chain.length - 1].c : chain[0].c, there = atEnd ? L[0].c : L[L.length - 1].c, g = dist(here, there);
      // direction check: the piece must carry on from the chain's end, not run back along it
      const tanC = atEnd ? unit(sub(chain[chain.length - 1].c, chain[Math.max(0, chain.length - 4)].c)) : unit(sub(chain[0].c, chain[Math.min(chain.length - 1, 3)].c));
      const tanL = atEnd ? unit(sub(L[Math.min(L.length - 1, 3)].c, L[0].c)) : unit(sub(L[L.length - 1 - Math.min(L.length - 1, 3)].c, L[L.length - 1].c));
      if (dot(tanC, tanL) < -.2) continue;
      if (!best || g < best.g) best = {g, k, atEnd, L};
    }
    if (!best || best.g > JOIN_GAP) break;
    left.splice(best.k, 1);
    let L = best.L;
    // trim a sleeve: rings of the new piece that lie behind the chain's end (along the chain's direction) or within a radius of the chain are dropped
    const endQ = best.atEnd ? chain[chain.length - 1] : chain[0], tan = best.atEnd ? unit(sub(chain[chain.length - 1].c, chain[Math.max(0, chain.length - 4)].c)) : unit(sub(chain[0].c, chain[Math.min(chain.length - 1, 3)].c));
    if (best.atEnd) { while (L.length > 2 && dot(sub(L[0].c, endQ.c), tan) < endQ.r) L = L.slice(1); chain = chain.concat(L); }
    else { while (L.length > 2 && dot(sub(L[L.length - 1].c, endQ.c), tan) < endQ.r) L = L.slice(0, -1); chain = L.concat(chain); }
    joins.push(best.g);
  }
  return {rings: chain, joins, dropped: left.length};
}

/** Nearest point of a polyline to p: {i, d, q} (segment index, distance, point). */
function nearestOnPath(P, p) {
  let best = {i: 0, d: Infinity, q: P[0], t: 0};
  for (let i = 0; i < P.length - 1; i++) { const ab = sub(P[i + 1], P[i]), l2 = dot(ab, ab) || 1e-12, t = Math.max(0, Math.min(1, dot(sub(p, P[i]), ab) / l2)), q = add(P[i], mul(ab, t)), d = dist(p, q); if (d < best.d) best = {i, d, q, t}; }
  return best;
}

/** partId -> {positions, indices, path, paths, name, side, set}. `report` collects what was done per vein (pieces, joins, drained ends). */
export {treeOf, piecesOf};
export function buildLegVeinTubes({world = leanWorld(), report = null} = {}) {
  const w = world, out = new Map(), lines = new Map();
  const ofSide = (S, spec) => w.entries.filter(e => e.system === 'venous' && /^FJ\d+$/.test(e.id) && (spec.pattern ? spec.pattern.test(e.name) && e.name.toLowerCase().includes(S.toLowerCase()) : e.name === `${S} ${spec.name}`));
  const baseName = (spec, e) => spec.name ?? (/venous arch/.test(e.name) && !/Tributary/.test(e.name) ? (/Plantar/.test(e.name) ? 'plantar venous arch' : 'dorsal venous arch') : e.name);
  // 1. centrelines of every vein mesh
  for (const S of ['Left', 'Right']) for (const spec of VEINS) for (const e of ofSide(S, spec)) {
    const g = e.load();
    const V = g.positions; let cy = 0; for (let i = 1; i < V.length; i += 3) cy += V[i]; cy /= V.length / 3;
    if (cy > 1.02) continue;   // a mesh of this name in the pelvis is not a vein of the lower limb
    // the vessels of every sizeable piece (a piece may branch: main vessel plus branches that start on it)
    const mains = [], branches = [];
    if (spec.tree) {
      // a vein that branches (the lateral circumflex femoral vein forks into an ascending and a transverse branch): main vessel plus branches that start on it
      for (const pc of piecesOf(g).filter(p => p.diag >= MIN_PIECE)) {
        let tree; try { tree = treeOf(g, pc.p, {minBranch: .03}); } catch { continue; }
        const first = mains.length;
        tree.forEach(v => { if (lineLen(v.rings) < MIN_PIECE) return; if (v.parent === null) mains.push(cleanRings(v.rings)); else branches.push({rings: cleanRings(v.rings), atStart: v.atStart}); });
        if (mains.length === first && tree.length) mains.push(cleanRings(tree[0].rings));
      }
    } else {
      // one course per piece (the overlapping sleeves of a cut-up mesh are one welded piece; its centreline runs through them)
      let ls; try { ls = centrelinesOf(g, .003, 40); } catch { ls = []; }
      for (const L of ls) { const c = cleanRings(L); if (c.length >= 2 && lineLen(c) >= MIN_PIECE) mains.push(c); }
    }
    if (!mains.length) continue;
    const joined = [];
    if (spec.set) {
      // a set: each piece is its own small vein; pieces that carry straight on from each other (a vein cut in two) are joined
      const rest = mains.map(L => L.slice());
      while (rest.length) { const seed = rest.shift(), group = [seed]; for (let k = rest.length - 1; k >= 0; k--) { const L = rest[k], ends = [seed[0].c, seed[seed.length - 1].c], o = [L[0].c, L[L.length - 1].c]; if (Math.min(...ends.flatMap(a => o.map(b => dist(a, b)))) < .006 && Math.abs(dot(unit(sub(seed[seed.length - 1].c, seed[0].c)), unit(sub(L[L.length - 1].c, L[0].c)))) > .8) { group.push(L); rest.splice(k, 1); } } joined.push(joinPieces(group)); }
    } else joined.push(joinPieces(mains));
    for (const b of branches) joined.push({rings: b.rings, joins: [], dropped: 0, branch: true, atStart: b.atStart});
    const built = [];
    for (const j of joined) {
      const rp = resample(j.rings.map(q => q.c), j.rings.map(() => 0)), P = smoothLine(rp.P, spec.set || j.branch ? 6 : 14), parts = splitAtCorners(P, P.map(() => 0));
      parts.forEach((q, k) => built.push({P: q.P, R: smoothRadii(radiiFromSlab(q.P, g.positions, !!spec.set)), joins: k ? [] : j.joins, dropped: k ? 0 : j.dropped, branch: !!j.branch && k === 0, atStart: j.atStart, corner: parts.length > 1}));
    }
    if (!built.length) continue;
    lines.set(e.id, {id: e.id, name: e.name, base: baseName(spec, e), side: S, spec, vessels: built});
  }
  // 2. veins that carry on as one vessel: the top of the lower vein and the bottom of the upper vein meet at the midpoint between them, the line is smoothed across the joint (swept as one tube in step 4)
  const byBase = (S, base) => [...lines.values()].filter(x => x.side === S && x.base === base);
  const chains = [];
  for (const S of ['Left', 'Right']) for (const chain of CHAINS) {
    const list = chain.map(b => byBase(S, b)[0]).filter(Boolean); if (list.length !== chain.length || list.some(x => x.vessels[0].branch)) continue;
    const A = list[0].vessels[0], B = list[1].vessels[0], up = v => { if (v.P[0][1] > v.P[v.P.length - 1][1]) { v.P.reverse(); v.R.reverse(); } };
    up(A); up(B);
    while (B.P.length > 3 && B.P[0][1] < A.P[A.P.length - 1][1]) { B.P.shift(); B.R.shift(); }   // the upper vein's rings that overlap the lower one
    const mid = mul(add(A.P[A.P.length - 1], B.P[0]), .5), rm = (A.R[A.R.length - 1] + B.R[0]) / 2;
    A.P[A.P.length - 1] = mid; B.P[0] = mid; A.R[A.R.length - 1] = rm; B.R[0] = rm;
    const both = resample(A.P.concat(B.P.slice(1)), A.R.concat(B.R.slice(1))), C = smoothLine(both.P, 10);
    let j = 0; for (let i = 1; i < C.length; i++) if (dist(both.P[i], mid) < dist(both.P[j], mid)) j = i;
    A.P = C.slice(0, j + 1); A.R = both.R.slice(0, j + 1); B.P = C.slice(j); B.R = both.R.slice(j);
    A.R = smoothRadii(A.R.concat(B.R.slice(1))).slice(0, j + 1); B.R = smoothRadii(both.R).slice(j);
    A.joint = 'end'; B.joint = 'start';
    chains.push({S, list});
  }
  // 2b. groin: the stream step cuts the tail of the external iliac vein off at the top of the femoral vein (scripts/lib/groin-weld.mjs); the rebuilt femoral vein carries on past its top into the lumen of what is left
  //     of the iliac vein and up along its centre line for GROIN_RUN (as the weld tube of the vessel-ends step does on the atlas femoral vein, which is not built on a rebuilt leg vessel), no wider than 0.6 of the
  //     iliac vein, so it stays hidden inside it. The iliac vein stays with the pelvis when the hip bends while the femoral vein follows the thigh more the lower it lies: ending this far up, inside the iliac vein,
  //     the top of the femoral vein moves with it and the two stay one channel. The veins that drain into the femoral vein join it below its own top (groinFrom), never on this carry-on.
  const GROIN_RUN = .12, GROIN_TOP = .065;   // at most 120 mm along the iliac vein; it stops once 65 mm above the hip pivot, where the thigh moves the leg vessels by about 1 % of its turn (bodyWeights, app/biomechanics-v2/body-motion.ts)
  const plans = groinPlans(world.entries.filter(e => e.system === 'venous' && /^(?:Left|Right) (?:external iliac|femoral) vein$/.test(e.name)).map(e => ({id: e.id, name: e.name})), id => world.entries.find(e => e.id === id).load());
  for (const plan of plans) {
    if (plan.status !== 'ok') continue;
    const fem = lines.get(plan.fId)?.vessels[0]; if (!fem) continue;
    if (fem.P[0][1] > fem.P[fem.P.length - 1][1]) { fem.P.reverse(); fem.R.reverse(); }
    const ig = world.entries.find(e => e.id === plan.iId).load(), kept = cutBeyondPlane(ig.positions, ig.indices, null, plan.plane.n, plan.plane.d, 3, plan.plane.clip);
    // the iliac vein is drawn in several coarse meshes (a ring every 15 mm or so): the ring centres of all of them (the cut one as it is shipped) are strung together from the rim inwards, each the nearest one ahead
    const centres = [{positions: kept.positions, indices: kept.indices}, ...world.entries.filter(e => e.name === plan.iName && e.id !== plan.iId).map(e => e.load())]
      .flatMap(g => { let ls; try { ls = centrelinesOf(g, .003, 8); } catch { ls = []; } return ls.flatMap(L => L.map(q => q.c)); });
    const run = [sub(plan.rim.c, mul(plan.rim.axis, .006))]; let dir = mul(plan.rim.axis, -1), s = 0;
    // the hip pivot of the body rig lies 23 mm below the top of the femur (makeBodyRig)
    const femur = world.entries.find(e => e.name === `${plan.fName.split(' ')[0]} femur`), topY = femur.load().positions.reduce((m, v, i) => i % 3 === 1 ? Math.max(m, v) : m, -9) - .023 + GROIN_TOP;
    while (s < GROIN_RUN && run[run.length - 1][1] < topY) {
      const last = run[run.length - 1], ahead = centres.filter(c => { const d = sub(c, last), a = dot(d, dir); return a > .003 && len(d) < .025 && a > len(d) * .7; });
      if (!ahead.length) break;
      const c = ahead.reduce((m, q) => dist(q, last) < dist(m, last) ? q : m);
      dir = unit(add(mul(dir, .5), mul(unit(sub(c, last)), .5))); s += dist(c, last); run.push(c);
    }
    // the ring centres of the coarse meshes lie off the axis here and there: every point (3 mm apart) is moved to the centre of the iliac vertices in a slab 16 mm thick across the line, three times, then smoothed;
    // the radius is the median distance of those vertices from the line
    const IV = vertsOf3(all3(kept.positions, world.entries.filter(e => e.name === plan.iName && e.id !== plan.iId).map(e => e.load().positions)));
    let rl = run.length > 1 ? resample(run, run.map(() => 0)).P : run; const rr = rl.map(() => plan.rim.r);
    for (let it = 0; it < 3; it++) {
      rl = rl.map((p, k) => {
        const d = unit(sub(rl[Math.min(rl.length - 1, k + 1)], rl[Math.max(0, k - 1)])), perp = [];
        for (const v of IV) { const w = sub(v, p), a = dot(w, d); if (Math.abs(a) > .008) continue; const o = sub(w, mul(d, a)); if (len(o) < .014) perp.push(o); }
        if (perp.length < 6) return p;
        const m = perp.reduce((s, o) => add(s, o), [0, 0, 0]).map(x => x / perp.length); rr[k] = perp.map(o => len(sub(o, m))).sort((x, y) => x - y)[perp.length >> 1];
        return k === 0 ? p : add(p, m);
      });
      rl = smoothLine(rl, 4, new Set([0]));
    }
    const stop = rl.findIndex(p => p[1] > topY), cl = rl.slice(0, stop > 1 ? stop : rl.length).map((c, k) => ({c, r: rr[k] > .0015 ? rr[k] : plan.rim.r}));
    const ar = plan.rim.axis, T = cl.length ? cl[0].c : sub(plan.rim.c, mul(ar, .006)), end = fem.P[fem.P.length - 1], tOut = unit(sub(end, fem.P[Math.max(0, fem.P.length - 4)]));
    // through the centre of the cut rim along the iliac axis (the femoral top lies beside the rim, not under it: a curve straight to a point inside went through the front wall of the iliac vein)
    const C = plan.rim.c, ax = mul(ar, -1), h = dist(end, C) * .45, c1 = add(end, mul(tOut, h)), c2 = sub(C, mul(ax, h)), n = Math.max(3, Math.round(dist(end, C) / .003)), r0 = fem.R[fem.R.length - 1], r1 = Math.min(r0, plan.rim.r * .7);
    fem.groinFrom = fem.P.length;
    for (let k = 1; k <= n; k++) { const s = k / n, u = 1 - s; fem.P.push([0, 1, 2].map(a => u * u * u * end[a] + 3 * u * u * s * c1[a] + 3 * u * s * s * c2[a] + s * s * s * C[a])); fem.R.push(r0 + (r1 - r0) * s); }
    for (const s of [.003]) { fem.P.push(add(C, mul(ax, s))); fem.R.push(r1); }
    fem.P.push(T); fem.R.push(r1);
    for (const q of cl.slice(1)) { fem.P.push(q.c); fem.R.push(Math.min(r1, q.r * .6)); }
    // every point past the rim plane is moved to the centre of the iliac slab around it (as the strung line above), so the whole calibre stays inside the iliac vein; the bend below the rim is then smoothed with those held
    const recentre = (p, d) => { const perp = []; for (const v of IV) { const w = sub(v, p), a = dot(w, d); if (Math.abs(a) > .008) continue; const o = sub(w, mul(d, a)); if (len(o) < .014) perp.push(o); } return perp.length < 6 ? p : add(p, perp.reduce((s, o) => add(s, o), [0, 0, 0]).map(x => x / perp.length)); };
    // (halfway each time, alternating with a smoothing pass: the slab centres of a coarse mesh jitter by a millimetre or two)
    fem.P = smoothLine(fem.P, 6, new Set([fem.P.length - 1]));
    for (let it = 0; it < 8; it++) {
      for (let i = fem.groinFrom; i < fem.P.length - 1; i++) if (dot(sub(fem.P[i], C), ax) > 0) { const q = recentre(fem.P[i], unit(sub(fem.P[i + 1], fem.P[i - 1]))); fem.P[i] = add(fem.P[i], mul(sub(q, fem.P[i]), .5)); }
      fem.P = smoothLine(fem.P, 3, new Set([fem.P.length - 1]));
    }
    for (let p = 0; p < 3; p++) fem.R = fem.R.map((r, i) => i <= fem.groinFrom || i === fem.R.length - 1 ? r : Math.min(r, (fem.R[i - 1] + r + fem.R[i + 1]) / 3));   // the calibre of the carry-on eased, never wider
    fem.groinTop = true;
  }
  // Off the bones and the muscles: the atlas courses, the groin carry-on and the bridges of step 3 can graze a bone (the genicular veins on the tibia, the circumflex veins on the femur) or go deeper into a muscle
  // or the iliotibial tract than the atlas mesh did. The penetration check (scripts/lib/stability-static.mjs) reads a wall point as inside when it lies behind the nearest face of all the solids of the limb together
  // and more than 2 mm from it; a line whose wall does that is moved off (clearMeshes, read with the same grid), gently and only as far as needed, so it keeps the atlas course and its bends stay round. Elsewhere it is
  // left exactly as built (the foot veins lie on the bones of the foot, whose coarse faces point every way). A muscle the atlas mesh of the vein already went into keeps that allowance (sourceAllowance).
  // Pass 1 (before step 3) clears the veins that others drain into; pass 2 (step 3b) clears the drained veins with their ends held. A free end inside a solid is cut back (pass 2).
  const solidsBySide = {}, cleared = [];
  for (const S of ['Left', 'Right']) { const list = bonesOf(world, S).concat(musclesOf(world, S)), grid = new TriGrid(.008); for (const b of list) grid.add(b.name, b.positions, b.indices); solidsBySide[S] = {list, grid}; }
  const ownerOf = new Map(); for (const x of lines.values()) for (const v of x.vessels) ownerOf.set(v, x);
  function clearLine(x, P0, R, pin, trimOK) {
    const {grid} = solidsBySide[x.side], pinS = new Set(pin), allow = x.allow ??= sourceAllowance(world, x.id, grid);
    if (!P0.some((q, i) => wallDepth(P0, R, i, grid, allow).excess > .0002)) return null;
    cleared.push({id: x.id});
    let P = clearMeshes(P0, R, grid, pinS, allow);
    for (let k = 0; k < 4; k++) { const Q = smoothLine(P, 1, pinS); if (Q.some((q, i) => wallDepth(Q, R, i, grid, allow).excess > .0002)) break; P = Q; }
    return P;
  }
  function clearPass(second) {
    // the chains first, each as one line (the joint moves with it); then the other veins, a vein only after the veins it drains into (pass 2), its drained end first carried to where that vein now runs
    for (const {list} of chains) {
      const A = list[0].vessels[0], B = list[1].vessels[0], P = A.P.concat(B.P.slice(1)), R = A.R.concat(B.R.slice(1)), j = A.P.length - 1;
      const ds = second ? drained.filter(q => q.v === A || q.v === B) : [];
      const Q = clearLine(list[1], P, R, [...(ds.length || B.groinTop ? [P.length - 1] : [])], false); if (!Q) continue;   // the groin top stays inside the iliac vein
      A.P = Q.slice(0, j + 1); B.P = Q.slice(j);
    }
    const inChain = new Set(chains.flatMap(c => c.list.map(x => x.vessels[0]))), order = [], seen = new Set();
    const visit = v => { if (seen.has(v)) return; seen.add(v); if (second) for (const q of drained.filter(q => q.v === v)) visit(q.tv); order.push(v); };
    for (const x of lines.values()) for (const v of x.vessels) visit(v);
    for (const v of order) {
      if (inChain.has(v)) continue;
      const x = ownerOf.get(v), {list} = solidsBySide[x.side], ds = second ? drained.filter(q => q.v === v) : [];
      for (const q of ds) {   // carry the drained end to where the receiving vein runs now (it may have been moved off a bone)
        const e = q.atStart ? 0 : v.P.length - 1, n = nearestOnPath(q.tv.groinFrom ? q.tv.P.slice(0, q.tv.groinFrom) : q.tv.P, v.P[e]), off = sub(n.q, v.P[e]), dd = len(off); if (dd < 1e-4) continue;
        const fadeLen = Math.max(.015, dd * 2), order2 = q.atStart ? v.P.map((_, i) => i) : v.P.map((_, i) => v.P.length - 1 - i);
        let run = 0; order2.forEach((idx, k) => { if (k) run += dist(v.P[idx], v.P[order2[k - 1]]); const wgt = Math.cos(Math.min(1, run / fadeLen) * Math.PI / 2); v.P[idx] = add(v.P[idx], mul(off, wgt)); });
      }
      const heldStart = ds.some(q => q.atStart) || x.vessels.some(o => o.branch && o !== v), heldEnd = ds.some(q => !q.atStart);
      if (second) trimInside(v, list, heldStart || drained.some(q => q.tv === v), heldEnd || drained.some(q => q.tv === v));
      const P = clearLine(x, v.P, v.R, [...(heldStart ? [0] : []), ...(heldEnd ? [v.P.length - 1] : [])], second); if (P) v.P = P;
    }
  }
  clearPass(false);
  // 3. the drained end of each vein is carried onto the centreline of the vein it joins, inside its wall (no cone, no stub at the junction):
  //   - an end within INTO_REACH of the receiving wall is moved onto the receiving centreline, the last 15 mm following with a cosine fade;
  //   - a named vein whose end stops farther off (the atlas leaves 15 to 50 mm between the tibial veins and the popliteal vein, for example) is carried on along its own direction and bent into the receiving vein (a cubic curve
  //     that leaves along the vein's own direction and arrives along the receiving vein's), up to BRIDGE;
  //   - the drained end is no thicker than 0.8 of the receiving vein, so its rounded cap stays behind the receiving wall.
  // Free ends that reach nothing stay rounded tips.
  const recv = tv => tv.groinFrom ? tv.P.slice(0, tv.groinFrom) : tv.P;   // where another vein may join: not on the groin carry-on of the femoral vein
  // where a drained end that reaches its vein directly (no bridge; not the small veins of a set) is carried to: as recv, less the last 5 mm at a free end of the receiving vein, so an end that joins at that end
  // (the anterior tibial vein at the lower end of the popliteal vein, which it forms with the posterior tibial vein) lies inside the receiving lumen, not against its rounded cap
  const AIM_IN = .005, trimEnd = P => { let run = 0, k = 0; while (k < P.length - 2 && run < AIM_IN) { run += dist(P[k], P[k + 1]); k++; } return P.slice(k); };
  const aimOn = tv => { const P = recv(tv); if (lineLen(P.map(c => ({c}))) < .03) return P; const a = trimEnd(P); return tv.groinFrom ? a : trimEnd(a.slice().reverse()).reverse(); };
  const BRIDGE = .06, drained = [], hard = {Left: solidsBySide.Left.list, Right: solidsBySide.Right.list};
  for (const x of lines.values()) {
    // a piece may drain into another mesh of its own name only when that one is longer (the main vein, not the short piece beside it)
    const total = o => o.vessels.reduce((s, q) => s + lineLen(q.P.map(c => ({c}))), 0);
    const others = (x.spec.into ?? []).flatMap(b => byBase(x.side, b)).filter(t => t !== x && (t.base !== x.base || total(t) > total(x))).flatMap(t => t.vessels.filter(tv => !tv.branch).map(tv => ({t, tv})));
    for (const v of x.vessels) {
      // a branch of the mesh's own tree starts on the vessel it leaves (same mesh); any other vessel drains into the veins named for it
      const cands = v.branch ? x.vessels.filter(o => o !== v && !o.branch).map(tv => ({t: x, tv})) : others;
      if (!cands.length) continue;
      // which ends may drain: a branch its junction end; a vein that drains at both ends (`both`: the dorsal venous arch, medially into the great and laterally into the small saphenous vein) each end in turn; any other the nearer end
      // a vein that drains at both ends drains each end into a different vein: the arch joins the great saphenous vein once, at its medial end; a short piece of it with both ends near
      // that vein (the medial piece of the dorsal venous arch) must not have its other end bridged back onto it as well, which closed it into a loop bulging out past the first metatarsal
      const plans = v.branch ? [v.atStart ? 'start' : 'end'] : x.spec.both ? ['start', 'end'] : ['either'], took = new Set();
      for (const plan of plans) {
      const ends = plan === 'start' ? [0] : plan === 'end' ? [v.P.length - 1] : [0, v.P.length - 1];
      let best = null;
      for (const which of ends) for (const {t, tv} of cands) { if (took.has(t)) continue; const n = nearestOnPath(recv(tv), v.P[which]), rT = tv.R[Math.min(tv.R.length - 1, n.i)], gap = n.d - rT; if (!best || gap < best.gap) best = {which, t, tv, n, gap, rT}; }
      if (process.env.LEG_VEIN_LOG) console.log(`into ${x.name}${v.branch ? ' (branch)' : ''} -> ${best?.t.name}: gap ${(best?.gap * 1e3).toFixed(1)} mm`);
      // the second end of a vein that drains at both ends only joins a vein it reaches directly, never across a bridge (the medial piece of the arch would otherwise cross the foot a second time)
      if (!best || best.gap > (x.spec.set || v.branch || took.size ? INTO_REACH : BRIDGE)) continue;
      const atStart = best.which === 0, end = v.P[best.which], inner = v.P[atStart ? Math.min(v.P.length - 1, 3) : Math.max(0, v.P.length - 4)], tOut = unit(sub(end, inner));
      const rr = Math.min(v.R[best.which], best.rT * .8);
      if (best.gap > INTO_REACH) {
        // aim a little beyond the end along its own direction, onto the receiving centreline
        const aimP = recv(best.tv), aim = clearOnPath(aimP, add(end, mul(tOut, Math.min(.02, best.gap * .5))), rr, hard[x.side]), T = aim.q, tvT = unit(sub(aimP[Math.min(aimP.length - 1, aim.i + 1)], aimP[Math.min(aimP.length - 2, aim.i)])), dT = dot(tvT, tOut) >= 0 ? tvT : mul(tvT, -1);
        const h = dist(end, T) * .45, c1 = add(end, mul(tOut, h)), c2 = sub(T, mul(dT, h)), n = Math.max(3, Math.round(dist(end, T) / .003)), bridge = [];
        for (let k = 1; k <= n; k++) { const s = k / n, u = 1 - s; bridge.push([0, 1, 2].map(a => u * u * u * end[a] + 3 * u * u * s * c1[a] + 3 * u * s * s * c2[a] + s * s * s * T[a])); }
        const rb = bridge.map((_, k) => v.R[best.which] + (rr - v.R[best.which]) * ((k + 1) / n));
        if (atStart) { v.P = [...bridge.reverse(), ...v.P]; v.R = [...rb.reverse(), ...v.R]; } else { v.P = [...v.P, ...bridge]; v.R = [...v.R, ...rb]; }
      } else {
        const tgt = clearOnPath(x.spec.set || best.t.spec.set ? recv(best.tv) : aimOn(best.tv), best.n.q, rr, hard[x.side]).q, off = sub(tgt, end), fadeLen = Math.max(.015, dist(tgt, end) * 2), order = atStart ? v.P.map((_, i) => i) : v.P.map((_, i) => v.P.length - 1 - i);
        let run = 0; order.forEach((idx, k) => { if (k) run += dist(v.P[idx], v.P[order[k - 1]]); const wgt = Math.cos(Math.min(1, run / fadeLen) * Math.PI / 2); v.P[idx] = add(v.P[idx], mul(off, wgt)); });
        order.slice(0, 6).forEach((idx, k) => { v.R[idx] = rr + (v.R[idx] - rr) * (k / 6); });
      }
      // smooth the bend once more, with the drained end held on the receiving centreline
      const keep = new Set([atStart ? 0 : v.P.length - 1]); v.P = smoothLine(v.P, 6, keep);
      took.add(best.t);
      drained.push({v, tv: best.tv, atStart, vein: x.name, id: x.id, into: best.t.name, gapMm: +(best.gap * 1e3).toFixed(1), bridged: best.gap > INTO_REACH});
      }
    }
  }
  // 3b. second pass off the bones and muscles (see clearPass), after the drained ends were carried into their veins: every end that drains, every chain joint and every point where another vein drains in stays put
  clearPass(true);
  // 3c. a last relax of the bend where a drained end was carried onto its vein (the carry fades out over 15 mm or more, and can leave a sharper bend just before the joint): up to 6 passes over the last
  //     20 mm, kept only while the line stays clear of the bones and muscles and the bend gets rounder
  const turnOf = P => { let m = 0; for (let i = 1; i < P.length - 1; i++) { const u = sub(P[i], P[i - 1]), w = sub(P[i + 1], P[i]); m = Math.max(m, Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (len(u) * len(w) || 1))))); } return m; };
  for (const q of drained) {
    const v = q.v, x = ownerOf.get(v), {grid} = solidsBySide[x.side], allow = x.allow, n = v.P.length, e = q.atStart ? 0 : n - 1;
    let run = 0, k = 0; while (k < n - 1 && run < .02) { const a = q.atStart ? k : n - 1 - k, b = q.atStart ? k + 1 : n - 2 - k; run += dist(v.P[a], v.P[b]); k++; }
    const keep = new Set(v.P.map((_, i) => i).filter(i => i === e || (q.atStart ? i > k : i < n - 1 - k)));
    let P = v.P;
    for (let p = 0; p < 6; p++) { const Q = smoothLine(P, 1, keep); if (turnOf(Q) >= turnOf(P) - 1e-4 || Q.some((_, i) => wallDepth(Q, v.R, i, grid, allow).excess > .0002)) break; P = Q; }
    v.P = P;
  }
  // 4. sweep: a chain as one tube cut at the joint; every other vein (or piece of a set) its own tube, all pieces of one mesh in one mesh
  const done = new Set();
  for (const {S, list} of chains) {
    const ms = sweepChain(list.map(x => ({path: x.vessels[0].P, rad: x.vessels[0].R})), {sides: SIDES_N, per: 1});
    list.forEach((x, k) => { out.set(x.id, {...ms[k], paths: [ms[k].path], name: x.name, side: S}); done.add(x.id); });
  }
  for (const x of lines.values()) {
    if (done.has(x.id)) continue;
    const pos = [], idx = [], paths = [], ends = [];
    for (const v of x.vessels) {
      const m = sweepChain([{path: v.P, rad: v.R}], {sides: SIDES_N, per: 1})[0], base = pos.length / 3; for (const q of m.positions) pos.push(q); for (const q of m.indices) idx.push(q + base); paths.push(m.path);
      // the free ends only: a branch of the mesh's own tree starts inside the vessel it leaves (same structure), so that end is a junction, not an end of the structure
      const q = m.path, a = q[0], b = q[q.length - 1];
      if (!v.branch) { ends.push(a, b); continue; }
      const near = p => Math.min(...x.vessels.filter(o => o !== v && !o.branch).flatMap(o => o.P.map(c => dist(c, p))));
      ends.push(near(a) < near(b) ? b : a);
    }
    out.set(x.id, {positions: Float32Array.from(pos), indices: Uint32Array.from(idx), path: paths[0], paths, ends, name: x.name, side: x.side, set: x.vessels.length > 1});
  }
  if (report) for (const x of lines.values()) report.push({id: x.id, name: x.name, tubes: x.vessels.length, joins: x.vessels.flatMap(v => v.joins.map(g => +(g * 1e3).toFixed(1))), dropped: x.vessels.reduce((s, v) => s + v.dropped, 0), drained: drained.filter(d => d.id === x.id).map(({v, ...d}) => d), cleared: cleared.filter(c => c.id === x.id).map(() => 'pushed')});
  return out;
}
