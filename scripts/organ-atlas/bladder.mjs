// Urinary bladder detail package. Sources:
//   - the wall (the two halves of the Human Reference Atlas male bladder, merged), the trigone, the two ureteric orifices and the smooth muscle of the neck come from the Human Reference Atlas 3D
//     bladder (male, version 1.2, CC BY 4.0, https://humanatlas.io), downloaded from the pinned cdn.humanatlas.io address and checked against its sha256; the whole set is registered onto the BodyParts3D
//     bladder of the atlas (principal axes, affine fit, thin-plate warp: scripts/lib/surface-register.mjs), so the wall lies on the atlas bladder (modified);
//   - the ureters, the urethra, the prostate and the seminal vesicles are copied from the atlas as context.
// The parts of the wall (apex, body, fundus, neck) are marked on the wall mesh (zone channel); the interureteric ridge is a thin line on the trigone (line channel, shown only when chosen).
// The ureterovesical junction is the last 12 mm of each ureter before its orifice (the part that runs through the wall and the part just outside it), marked on the ureter (zone 1), cut along the
// 12 mm level of the distance to the orifice so the border is a smooth ring.
import {readGlb, weld, loopSubdivide, vertexNormals, clipPlane} from '../lib/organ-mesh.mjs';
import {registerSurface} from '../lib/surface-register.mjs';
import {sub, len, unit, merge, verticesOf} from '../lib/organ-supply.mjs';
import {splitByField} from '../lib/organ-parts.mjs';

export const id = 'bladder';
const SOURCE = {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/urinary-bladder-male/v1.2/assets/3d-vh-m-urinary-bladder.glb', sha: '070893aea9139d9a2c4f8da3aa66ca309a3c683a599d93a37dd7031c7d71021d'};
const mean = P => { const c = [0, 0, 0], n = P.length / 3; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n; return c; };
const cat = list => merge(list.map(m => ({positions: m.positions, indices: m.indices})));

export async function build({atlasPart, writer, download}) {
  const g = readGlb(await download(SOURCE.url, SOURCE.sha)), by = re => g.filter(m => re.test(m.name)), atlasBladder = atlasPart('FJ3149');
  const wallRaw = cat([...by(/fundus_of_urinary_bladder_dome/), ...by(/fundus_of_urinary_bladder_base1/)]);
  // the bladder is nearly symmetric, so the start is settled by two anchors: the smooth muscle of the neck belongs at the top of the atlas urethra, and the right ureteric orifice 2 cm to the right of
  // (x smaller than) the middle of the atlas bladder, at the height of the trigone
  const urethra = atlasPart('FJ3148'); let top = [0, -1e9, 0]; for (let i = 0; i < urethra.positions.length; i += 3) if (urethra.positions[i + 1] > top[1]) top = [urethra.positions[i], urethra.positions[i + 1], urethra.positions[i + 2]];
  const bc = mean(atlasBladder.positions), neckRef = mean(by(/neck_smooth_muscle/)[0].positions), orRRef = mean(by(/ureteral_orifice_R/)[0].positions);
  const reg = registerSurface({positions: wallRaw.positions, indices: wallRaw.indices}, atlasBladder, {anchors: [{ref: neckRef, to: top}, {ref: orRRef, to: [bc[0] - .02, bc[1] - .008, bc[2] - .01]}]}), T = m => ({positions: reg.apply(m.positions), indices: m.indices});
  const part = (key, m, extra) => { const w = weld(m.positions, m.indices, 1e-6); return writer.addMesh(key, w.positions, w.indices, extra); };
  // wall, subdivided once for a smooth surface; parts of the wall by position (zone channel: 1 apex, 2 body, 3 fundus (the base, facing the rectum), 4 neck)
  const wallW = weld(...Object.values(T(wallRaw)), 1e-6), s = loopSubdivide(wallW.positions, wallW.indices, 1), n = s.positions.length / 3, nrm = vertexNormals(s.positions, s.indices);
  const neckM = T(by(/neck_smooth_muscle/)[0]), N = mean(neckM.positions), V = verticesOf(s);
  // the apex: the wall vertex farthest from the neck; the fundus: the part of the wall that faces backwards and down (the base), away from the apex and the neck
  let apexI = 0, ad = -1; V.forEach((p, i) => { const d = len(sub(p, N)); if (d > ad) { ad = d; apexI = i; } });
  const A = V[apexI], zone = new Uint8Array(s.indices.length / 3);
  for (let t = 0; t < zone.length; t++) { const a = s.indices[t * 3], b = s.indices[t * 3 + 1], c = s.indices[t * 3 + 2], m = [0, 1, 2].map(k => (V[a][k] + V[b][k] + V[c][k]) / 3), nn = [0, 1, 2].map(k => (nrm[a * 3 + k] + nrm[b * 3 + k] + nrm[c * 3 + k]) / 3), nl = Math.hypot(...nn) || 1;
    const dN = len(sub(m, N)), dA = len(sub(m, A));
    const h = (m[1] - N[1]) / (A[1] - N[1] || 1);
    zone[t] = dN < .013 ? 4 : dA < .014 ? 1 : (-nn[2] / nl > .25 && h < .75) ? 3 : 2; }
  const outer = writer.addMesh('Urinary bladder', s.positions, s.indices, {}); outer.triZone = writer.addBytes(zone);
  // the inside: the trigone (with the interureteric ridge as a thin line: triangles within 0.8 mm of the line between the two orifices), the orifices, the smooth muscle of the neck
  const orR = T(by(/ureteral_orifice_R/)[0]), orL = T(by(/ureteral_orifice_L/)[0]), tri = T(by(/trigone/)[0]), cR = mean(orR.positions), cL = mean(orL.positions);
  const tw = weld(tri.positions, tri.indices, 1e-6), ridge = new Uint8Array(tw.indices.length / 3), seg = sub(cL, cR), sl = len(seg);
  const ud = []; for (let t = 0; t < ridge.length; t++) { const c = [0, 1, 2].map(k => (tw.positions[tw.indices[t * 3] * 3 + k] + tw.positions[tw.indices[t * 3 + 1] * 3 + k] + tw.positions[tw.indices[t * 3 + 2] * 3 + k]) / 3), q = sub(c, cR), u = (q[0] * seg[0] + q[1] * seg[1] + q[2] * seg[2]) / (sl * sl), d = len(sub(q, [seg[0] * u, seg[1] * u, seg[2] * u])); ud.push([u, d]); }
  const BINS = 24, best = new Array(BINS).fill(1e9); ud.forEach(([u, d]) => { const b = Math.floor(u * BINS); if (b >= 0 && b < BINS) best[b] = Math.min(best[b], d); });
  ud.forEach(([u, d], t) => { const b = Math.floor(u * BINS); if (b >= 0 && b < BINS && d <= best[b] + .0007) ridge[t] = 1; });
  const tp = writer.addMesh('Trigone of bladder', tw.positions, tw.indices, {}); tp.triLine = writer.addBytes(ridge);
  part('Right ureteric orifice', orR); part('Left ureteric orifice', orL); part('Bladder neck smooth muscle', neckM);
  // context from the atlas: the lower ureters, the urethra, the prostate, the seminal vesicles
  const lowerUreter = (idU, orif) => { const u = atlasPart(idU); let lo = 1e9; for (let i = 1; i < u.positions.length; i += 3) lo = Math.min(lo, u.positions[i]); const c = clipPlane(u.positions, u.indices, [0, 1, 0], lo + .06);
    // the registered bladder sits a little off the atlas ureter, so the lower end is eased onto the ureteric orifice: the end of the tube is moved to the orifice and the movement fades out 5.8 cm higher up (the top of the piece)
    const P = c.positions; let sx = 0, sy = 0, sz = 0, n = 0; for (let i = 0; i < P.length; i += 3) if (P[i + 1] < lo + .004) { sx += P[i]; sy += P[i + 1]; sz += P[i + 2]; n++; }
    const E = [sx / n, sy / n, sz / n], d = sub(orif, E);
    for (let i = 0; i < P.length; i += 3) { const k = Math.min(1, Math.max(0, (P[i + 1] - lo) / .058)), w = 1 - k * k * (3 - 2 * k); P[i] += w * d[0]; P[i + 1] += w * d[1]; P[i + 2] += w * d[2]; }
    return c; };
  const UVJ = .012, junction = (key, m, orif) => { const w = weld(m.positions, m.indices, 1e-6), n = w.indices.length / 3, cut = splitByField({...w, zone: new Uint8Array(n), line: new Uint8Array(n)}, p => len(sub(p, orif)) - UVJ);
    for (let t = 0; t < cut.indices.length / 3; t++) { const q = [0, 1, 2].map(k => (cut.positions[cut.indices[t * 3] * 3 + k] + cut.positions[cut.indices[t * 3 + 1] * 3 + k] + cut.positions[cut.indices[t * 3 + 2] * 3 + k]) / 3); cut.zone[t] = len(sub(q, orif)) < UVJ ? 1 : 0; }
    const pp = writer.addMesh(key, cut.positions, cut.indices, {}); pp.triZone = writer.addBytes(cut.zone); return cut.zone.reduce((a, x) => a + x, 0); };
  const uvj = [junction('Left ureter', lowerUreter('FJ3144', cL), cL), junction('Right ureter', lowerUreter('FJ3146', cR), cR)]; part('Urethra', atlasPart('FJ3148')); part('Prostate', atlasPart('FJ3139')); part('Left seminal vesicle', atlasPart('FJ3137')); part('Right seminal vesicle', atlasPart('FJ3143'));
  return {stats: {...reg.report, zone: [1, 2, 3, 4].map(z => zone.reduce((a, x) => a + (x === z), 0)), ridgeTriangles: ridge.reduce((a, x) => a + x, 0), orificesMm: +(sl * 1000).toFixed(1), ureterovesicalTriangles: uvj}};
}
