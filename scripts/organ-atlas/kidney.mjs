// Kidney detail package (both kidneys). Sources:
//   - the outer surface, the cortex, the renal columns, the medullary pyramids, the papillae and the renal sinus come from the Human Reference Atlas 3D kidney (male, left and right,
//     version 1.3, CC BY 4.0, https://humanatlas.io), downloaded from the pinned cdn.humanatlas.io address and checked against its sha256. Each reference kidney is registered onto the
//     BodyParts3D kidney of the atlas (public/models/atlas.json, CC BY 4.0): principal axes, an affine fit by closest points, then a smooth thin-plate warp (scripts/lib/surface-register.mjs),
//     so that the outer surface lies on the atlas kidney and everything inside it moves along (modified);
//   - the minor calyces, the major calyces and the renal pelvis are built here (schematic) as continuous tubes: a cup round each papilla, three major calyces (upper, middle, lower group)
//     and the pelvis that leaves through the hilum and continues as the ureter of the atlas. Their ends are placed on the meshes that are really there (the papillae, the ureter);
//   - the ureter, the suprarenal gland and the renal vessels are copied from the atlas as context.
// The pelvi-ureteric junction is a thin band (line channel) on the pelvis tube, shown only when chosen.
// The perirenal fat, the renal fascia and the pararenal fat are built here (schematic) as radial surfaces around the kidney and its suprarenal gland (scripts/lib/renal-envelope.mjs): the fat is the kidney
// plus 5 to 10 mm (more behind, laterally and below the lower pole), kept clear of the neighbouring organs, muscles and bones of the atlas; the fascia is a 0.8 mm sheet on the fat, open
// inferomedially where the renal vessels and the ureter pass; the pararenal fat is a layer up to 9 mm thick behind and lateral to the posterior layer of the fascia.
import {readGlb, weld, loopSubdivide, clipPlane, simplify} from '../lib/organ-mesh.mjs';
import {registerSurface} from '../lib/surface-register.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, merge, tubeThrough} from '../lib/organ-supply.mjs';
import {quizModule} from '../quiz-modules.mjs';
import {icosphere, packTris, rayHits, principal, smoothOnSphere, radialSurface, cutShell} from '../lib/renal-envelope.mjs';

// The hilum order of the atlas vessels (front to back: renal vein, renal artery, renal pelvis) is the load-time shift of the main atlas (app/biomechanics-v2/renal-hilum-shift.ts); the vessels and the
// ureter of this package get the same shift, so the two views agree and the pelvis built below leaves the hilum behind the artery.
const {shiftHilumPart, BAKED, BAKED_RING_SIDES} = await quizModule('app/biomechanics-v2/renal-hilum-shift.ts');

export const id = 'kidney';
const SOURCES = {
  L: {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-left/v1.3/assets/3d-vh-m-kidney-l.glb', sha: '1e9f54281652d0b05c9ae54a06380a41a8d9c62c1036829180750995b1730fac', atlas: 'FJ3145', ureter: 'FJ3144', adrenal: 'FJ3129'},
  R: {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-right/v1.3/assets/3d-vh-m-kidney-r.glb', sha: 'f23bac3f62fd050b689bdee86bb8a20bff6997e830cb508c847f74c03c6a964b', atlas: 'FJ3147', ureter: 'FJ3146', adrenal: 'FJ3130'},
};
// Renal vessels of the atlas per side: [key suffix, ids]. The source meshes are cut into pieces (trunk, divisions, branches); pieces of one name are merged into one mesh.
const VESSELS = {
  L: [['renal artery', ['FJ2046', 'FJ3476']], ['anterior division of renal artery', ['FJ3458', 'FJ3459', 'FJ3460', 'FJ3461', 'FJ3462', 'FJ3463']], ['posterior division of renal artery', ['FJ3473', 'FJ3474', 'FJ3475']],
    ['superior segmental artery', ['FJ2052']], ['inferior segmental artery', ['FJ2049']], ['posterior segmental artery', ['FJ2053', 'FJ2054']], ['ureteric branch of renal artery', ['FJ3481']], ['renal vein', ['FJ3477', 'FJ3478']]],
  R: [['renal artery', ['FJ2038', 'FJ3576']], ['anterior division of renal artery', ['FJ3558', 'FJ3559', 'FJ3560', 'FJ3561', 'FJ3562', 'FJ3563']], ['posterior division of renal artery', ['FJ3573', 'FJ3574', 'FJ3575']],
    ['superior segmental artery', ['FJ2042']], ['inferior segmental artery', ['FJ2043']], ['posterior segmental artery', ['FJ2045']], ['ureteric branch of renal artery', ['FJ3581', 'FJ3582']], ['renal vein', ['FJ3577', 'FJ3578']]],
};
// neighbours that limit the fat round each kidney: organs, muscles and bones of the atlas that touch it
const LIVER = ['FJ2816', 'FJ2818', 'FJ2819', 'FJ2820', 'FJ2821', 'FJ2822', 'FJ2409', 'FJ2823', 'FJ2824', 'FJ1858'], SPINE = ['FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3131'];
const NEIGHBOURS = {L: ['FJ2561', 'FJ2564', 'FJ1895', 'FJ2567', 'FJ2572', 'FJ1431M', 'FJ3226', 'FJ3227', 'FJ1932', 'FJ1422M', ...SPINE],   // spleen, stomach, pancreas, colon, left psoas, ribs 11-12, aorta, iliacus
  R: [...LIVER, 'FJ2817', 'FJ2573', 'FJ2566', 'FJ2572', 'FJ1431', 'FJ3331', 'FJ3332', 'FJ3659', 'FJ1422', ...SPINE]};                     // liver, gallbladder, duodenum, colon, right psoas, ribs, vena cava, iliacus
const smoothstep = (e0, e1, x) => { const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0))); return t * t * (3 - 2 * t); };
/** Perirenal fat, renal fascia and pararenal fat of one kidney (lateral: +1 left, -1 right). `contents` are points that must stay inside the fat: the sinus, calyces and pelvis, and the vessels and
 *  the ureter near the kidney (each pushes the radius of its nearest direction out to it). */
function envelope(kidney, adrenal, contents, neighbours, lateral) {
  const S = icosphere(4), pr = principal(verticesOf(kidney)), c = pr.centre;
  const dir = S.dirs.map(u => unit(add(add(mul(pr.axes[0], u[0] * pr.spread[0]), mul(pr.axes[1], u[1] * pr.spread[1])), mul(pr.axes[2], u[2] * pr.spread[2]))));
  const own = [...packTris(kidney, c, .2), ...packTris(adrenal, c, .2)], nb = neighbours.flatMap(m => packTris(m, c, .12));
  let rin = dir.map(d => Math.max(0, ...rayHits(own, c, d)));
  for (const p of contents) { const q = sub(p, c), r = len(q), u = mul(q, 1 / r); let best = 0, bd = -2; for (let i = 0; i < dir.length; i++) { const t = u[0] * dir[i][0] + u[1] * dir[i][1] + u[2] * dir[i][2]; if (t > bd) { bd = t; best = i; } } rin[best] = Math.max(rin[best], r * bd); }
  rin = rin.map((r, i) => Math.max(r, ...S.adj[i].map(j => rin[j] * .985)));   // a light closing, so the gland and the kidney sit in one envelope
  const nbHits = dir.map(d => rayHits(nb, c, d));
  const firstBeyond = (i, r, gap) => { const h = nbHits[i].filter(t => t > r - .001); return h.length ? Math.min(...h) - gap : Infinity; };
  // fat: 5 mm, up to 10 mm behind and laterally and 7 mm more below the lower pole; at least 1.2 mm, never into a neighbour (1.5 mm short of it), at most 20 mm
  const lo = rin.map(r => r + .0012), hi = rin.map((r, i) => Math.max(lo[i], Math.min(firstBeyond(i, r, .0015), r + .02)));
  const want = dir.map((d, i) => rin[i] + .005 + .005 * Math.min(1, Math.max(0, d[0] * lateral * .6 - d[2] * .8)) + .007 * smoothstep(.3, .9, -d[1]));
  const rFat = smoothOnSphere(S.adj, want.map((w, i) => Math.min(hi[i], Math.max(lo[i], w))), lo, hi, 30);
  const fat = radialSurface(c, dir, S.tris, rFat);
  // fascia: 0.8 mm on the fat, open in a cone (45 degrees) facing medially, downwards and a little forwards: the renal vessels and the ureter
  const O = unit([-lateral * .75, -.55, .35]), cosO = Math.cos(Math.PI / 4), rF1 = rFat.map(r => r + .0008);
  const fascia = cutShell(c, dir, S.tris, rFat, rF1, d => d[0] * O[0] + d[1] * O[1] + d[2] * O[2] - cosO);
  // pararenal fat: behind and lateral to the posterior layer, up to 9 mm (never into a neighbour, 1 mm short of it), fading out towards the front, the poles and medially
  const wOf = d => smoothstep(.05, .45, -d[2] * .85 + d[0] * lateral * .45) * smoothstep(-.95, -.55, d[1]) * smoothstep(-.95, -.7, -d[1]);
  const rP0 = rF1.map(r => r + .0003), capP = rF1.map((r, i) => Math.max(rP0[i] + .0003, Math.min(firstBeyond(i, r, .001), rP0[i] + .012)));
  const rP1 = smoothOnSphere(S.adj, dir.map((d, i) => Math.min(capP[i], rP0[i] + Math.max(.0003, .009 * wOf(d)))), rP0.map(r => r + .0003), capP, 10);
  const pararenal = cutShell(c, dir, S.tris, rP0, rP1, d => .04 - wOf(d));
  const thick = rFat.map((r, i) => r - rin[i]);
  return {fat, fascia, pararenal, stats: {fatMm: [Math.min(...thick), thick.reduce((a, b) => a + b) / thick.length, Math.max(...thick)].map(x => +(x * 1000).toFixed(1)),
    limitedByNeighbour: rFat.filter((r, i) => r >= hi[i] - 1e-5 && hi[i] < want[i]).length, directions: dir.length, pararenalMaxMm: +(Math.max(...rP1.map((r, i) => r - rP0[i])) * 1000).toFixed(1)}};
}
const mean = P => { const c = [0, 0, 0], n = P.length / 3; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n; return c; };
const cat = list => merge(list.map(m => ({positions: m.positions, indices: m.indices})));
const near = (P, target, pick) => { let best = null, bd = pick > 0 ? -Infinity : Infinity; for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], d = len(sub(p, target)); if (pick > 0 ? d > bd : d < bd) { bd = d; best = p; } } return best; };

export async function build({atlasPart, writer, download}) {
  // where the vessels cross the trunks: in the atlas the left renal vein runs through the front-to-back range of the aorta and the right renal artery only partly behind the inferior vena cava, so in this
  // package a smooth bump (full across the trunk, easing out over 12 mm on either side) lifts the left renal vein 31 mm forwards over the aorta and takes the right renal artery 9 mm backwards behind the vena cava
  const ring = (m, y0, y1) => { const V = []; for (let i = 0; i < m.positions.length; i += 3) if (m.positions[i + 1] > y0 && m.positions[i + 1] < y1) V.push([m.positions[i], m.positions[i + 2]]); const c = [0, 1].map(k => V.reduce((t, v) => t + v[k], 0) / V.length); return {x: c[0], z: c[1], r: Math.max(...V.map(v => Math.hypot(v[0] - c[0], v[1] - c[1])))}; };
  const aortaRing = ring(atlasPart('FJ1932'), 1.10, 1.14), ivcRing = ring(atlasPart('FJ3659'), 1.10, 1.14), ease = t => { const u = Math.min(1, Math.max(0, t)); return u * u * u * (u * (u * 6 - 15) + 10); };
  const crossing = {FJ3477: [aortaRing, .031], FJ3478: [aortaRing, .031], FJ2038: [ivcRing, -.009], FJ3576: [ivcRing, -.009]};
  // the round trunks of the renal arteries (BAKED) are moved ring by ring: every vertex of a ring takes the bump at the x of the ring centre, so the tube is lifted as a whole and not sheared
  const shifted = id => { const m = atlasPart(id), pos = Float32Array.from(m.positions); shiftHilumPart(id, pos);
    const cr = crossing[id], ringed = BAKED.includes(id), n = pos.length / 3, rings = ringed ? Math.floor(n / BAKED_RING_SIDES) : 0;
    if (cr) for (let v = 0; v < n; v++) {
      let x = pos[v * 3], z = pos[v * 3 + 2]; if (v < rings * BAKED_RING_SIDES) { const r0 = Math.floor(v / BAKED_RING_SIDES) * BAKED_RING_SIDES; x = z = 0; for (let k = 0; k < BAKED_RING_SIDES; k++) { x += pos[(r0 + k) * 3] / BAKED_RING_SIDES; z += pos[(r0 + k) * 3 + 2] / BAKED_RING_SIDES; } }
      // the origin of the artery stays on the aortic wall: the bump fades in over the first 12 mm outside the wall (the aorta is shown in this package)
      const fromAorta = ringed ? ease((Math.hypot(x - aortaRing.x, z - aortaRing.z) - aortaRing.r) / .012) : 1;
      pos[v * 3 + 2] += cr[1] * fromAorta * ease(1 - (Math.abs(x - cr[0].x) - cr[0].r) / .012);
    }
    return {positions: pos, indices: m.indices}; };
  const stats = {};
  for (const [side, S] of Object.entries(SOURCES)) {
    const name = side === 'L' ? 'Left' : 'Right';
    const g = readGlb(await download(S.url, S.sha)), by = re => g.filter(m => re.test(m.name));
    const atlasKidney = atlasPart(S.atlas), cap = by(/capsule/)[0];
    const reg = registerSurface({positions: cap.positions, indices: cap.indices}, atlasKidney), T = m => ({positions: reg.apply(m.positions), indices: m.indices});
    const part = (key, m, extra) => { const w = weld(m.positions, m.indices, 1e-6); return writer.addMesh(key, w.positions, w.indices, extra); };
    // outer surface, cortex (outer cortex), columns, pyramids and papillae of the reference kidney, moved onto the atlas kidney
    part(`${name} kidney`, T(cap));
    part(`${name} renal cortex`, T(by(/outer_cortex/)[0]));
    part(`${name} renal columns`, T(by(/renal_column/)[0]));
    const pyr = by(/renal_pyramid(_[A-Z])?_[a-j]$/).map(T), pap = by(/renal_papilla_[A-Z]_[a-j]$/).map(T);
    part(`${name} renal pyramids`, cat(pyr));
    part(`${name} renal papillae`, cat(pap));
    part(`${name} renal sinus`, T(by(/hilum/)[0]));
    // ---- calyces and pelvis (schematic tubes) ----
    const kc = mean(atlasKidney.positions), hc = mean(T(by(/hilum/)[0]).positions);
    const toHilum = unit(sub(hc, kc));
    const apexOf = m => { const c = mean(m.positions); return near(m.positions, hc, -1) ?? c; };   // the end of the papilla that faces the sinus
    const apex = pap.map(apexOf), baseOf = pap.map(m => mean(m.positions));
    // sinus centre: mean of the papilla tips; long axis of the kidney: the largest principal direction of the warped outer surface
    const S0 = [0, 1, 2].map(k => apex.reduce((s, p) => s + p[k], 0) / apex.length);
    const order = apex.map((p, i) => i).sort((a, b) => (apex[a][1] - apex[b][1]));
    const groups = [order.slice(-3), order.slice(3, -3), order.slice(0, 3)];   // upper, middle, lower (by height; the middle group takes the rest)
    const minor = [], major = [], junction = [];
    // the pelvis leaves through the hilum: from the middle of the sinus out along the hilum direction, then down to the top of the ureter
    const ureter = shifted(S.ureter), uTop = verticesOf(ureter).reduce((b, p) => p[1] > b[1] ? p : b);
    const uCen = (() => { const top4 = verticesOf(ureter).filter(p => p[1] > uTop[1] - .004); return [0, 1, 2].map(k => top4.reduce((s, p) => s + p[k], 0) / top4.length); })();
    const P0 = add(S0, mul(toHilum, .016));   // the pelvis inside the hilum
    groups.forEach((grp, gi) => {
      const tips = grp.map(i => apex[i]), gc = [0, 1, 2].map(k => tips.reduce((s, p) => s + p[k], 0) / tips.length);
      const J = lerp(gc, P0, .55);   // where the minor calyces of this group meet
      junction.push(J);
      grp.forEach(i => { const d = unit(sub(J, apex[i])), start = add(apex[i], mul(d, -.0022)), mid = lerp(start, J, .5); minor.push(tubeThrough([start, add(apex[i], mul(d, .002)), mid, J], .0042, .0021, 8, 12)); });
      major.push(tubeThrough([J, lerp(J, P0, .5), P0], .0038, .0042, 8, 12));
    });
    const dirU = unit(sub(uCen, P0)), pelvisPts = [P0, lerp(P0, uCen, .35), lerp(P0, uCen, .75), uCen, add(uCen, mul(dirU, .002))];
    const pelvis = tubeThrough(pelvisPts, .0078, .0034, 10, 14);
    part(`${name} minor calyces`, cat(minor)); part(`${name} major calyces`, cat(major));
    const wp = weld(pelvis.positions, pelvis.indices, 1e-6), band = new Uint8Array(wp.indices.length / 3);
    for (let t = 0; t < band.length; t++) { const c = [0, 1, 2].map(k => (wp.positions[wp.indices[t * 3] * 3 + k] + wp.positions[wp.indices[t * 3 + 1] * 3 + k] + wp.positions[wp.indices[t * 3 + 2] * 3 + k]) / 3), along = (c[0] - uCen[0]) * dirU[0] + (c[1] - uCen[1]) * dirU[1] + (c[2] - uCen[2]) * dirU[2]; if (Math.abs(along) < .0012) band[t] = 1; }
    const pp = writer.addMesh(`${name} renal pelvis`, wp.positions, wp.indices, {}); pp.triLine = writer.addBytes(band);
    // ---- context: the ureter (from the pelvis down), the suprarenal gland ----
    const ut = clipPlane(ureter.positions, ureter.indices, [0, -1, 0], -(uTop[1] - .09));
    part(`${name} ureter`, ut); const adr = atlasPart(S.adrenal); part(`${name} suprarenal gland`, adr);
    // ---- perirenal fat, renal fascia, pararenal fat (schematic) ----
    // what the fat must hold besides the kidney and the gland: the sinus, calyces and pelvis, and the vessels and ureter within 12 mm of the kidney surface (the hilum and the branches on the surface)
    const capV = verticesOf(T(cap)).filter((p, i) => i % 3 === 0), nearKidney = p => capV.some(q => Math.abs(q[0] - p[0]) < .012 && Math.abs(q[1] - p[1]) < .012 && Math.abs(q[2] - p[2]) < .012 && len(sub(q, p)) < .012);
    const vesselPts = [...VESSELS[side].flatMap(([, ids]) => ids.map(shifted)), ureter].flatMap(verticesOf).filter(nearKidney);
    const contents = [T(by(/hilum/)[0]), cat(minor), cat(major), pelvis].flatMap(verticesOf).concat(vesselPts);
    const env = envelope(T(cap), adr, contents, NEIGHBOURS[side].map(atlasPart), side === 'L' ? 1 : -1);
    const lean = m => { const w = weld(m.positions, m.indices, 1e-7); return simplify(w.positions, w.indices, .4, .0004); };   // smooth layers: 40 % of the triangles, error under 0.05 mm
    part(`${name} perirenal fat`, lean(env.fat)); part(`${name} renal fascia`, lean(env.fascia)); part(`${name} pararenal fat`, lean(env.pararenal));
    // ---- renal artery and vein (atlas meshes, with the hilum order of the main atlas) ----
    for (const [suffix, ids] of VESSELS[side]) part(`${name} ${suffix}`, cat(ids.map(shifted)));
    stats[side] = {...reg.report, pyramids: pyr.length, papillae: pap.length, minorCalyces: minor.length, majorCalyces: major.length, pelvisMm: +(len(sub(P0, uCen)) * 1000).toFixed(1), envelope: env.stats};
  }
  // the trunks the renal vessels belong to, as faint context: the abdominal aorta (the renal arteries leave it) and the inferior vena cava (the renal veins enter it), 5 cm above and below the
  // renal vessels (y 1.07 to 1.17 m); the left renal vein crosses in front of the aorta, the right renal artery passes behind the vena cava
  const band = m => { const up = clipPlane(m.positions, m.indices, [0, 1, 0], 1.17); return clipPlane(up.positions, up.indices, [0, -1, 0], -1.07); };
  { const a = band(atlasPart('FJ1932')), v = band(atlasPart('FJ3659')), wa = weld(a.positions, a.indices, 1e-6), wv = weld(v.positions, v.indices, 1e-6); writer.addMesh('Abdominal aorta', wa.positions, wa.indices, {}); writer.addMesh('Inferior vena cava', wv.positions, wv.indices, {}); }
  return {stats};
}
