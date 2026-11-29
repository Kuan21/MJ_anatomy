// Kidney detail package (both kidneys). Sources:
//   - the outer surface, the cortex, the renal columns, the medullary pyramids, the papillae and the renal sinus come from the Human Reference Atlas 3D kidney (male, left and right,
//     version 1.3, CC BY 4.0, https://humanatlas.io), downloaded from the pinned cdn.humanatlas.io address and checked against its sha256. Each reference kidney is registered onto the
//     BodyParts3D kidney of the atlas (public/models/atlas.json, CC BY 4.0): principal axes, an affine fit by closest points, then a smooth thin-plate warp (scripts/lib/surface-register.mjs),
//     so that the outer surface lies on the atlas kidney and everything inside it moves along (modified);
//   - the minor calyces, the major calyces and the renal pelvis are built here (schematic) as continuous tubes: a cup round each papilla, three major calyces (upper, middle, lower group)
//     and the pelvis that leaves through the hilum and continues as the ureter of the atlas. Their ends are placed on the meshes that are really there (the papillae, the ureter);
//   - the ureter, the suprarenal gland and the renal vessels are copied from the atlas as context.
// The pelvi-ureteric junction is a thin band (line channel) on the pelvis tube, shown only when chosen.
import {readGlb, weld, loopSubdivide, clipPlane} from '../lib/organ-mesh.mjs';
import {registerSurface} from '../lib/surface-register.mjs';
import {add, sub, mul, lerp, len, unit, cross, verticesOf, merge, tubeThrough} from '../lib/organ-supply.mjs';

export const id = 'kidney';
const SOURCES = {
  L: {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-left/v1.3/assets/3d-vh-m-kidney-l.glb', sha: '1e9f54281652d0b05c9ae54a06380a41a8d9c62c1036829180750995b1730fac', atlas: 'FJ3145', ureter: 'FJ3144', adrenal: 'FJ3129'},
  R: {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/kidney-male-right/v1.3/assets/3d-vh-m-kidney-r.glb', sha: 'f23bac3f62fd050b689bdee86bb8a20bff6997e830cb508c847f74c03c6a964b', atlas: 'FJ3147', ureter: 'FJ3146', adrenal: 'FJ3130'},
};
const mean = P => { const c = [0, 0, 0], n = P.length / 3; for (let i = 0; i < P.length; i += 3) for (let k = 0; k < 3; k++) c[k] += P[i + k] / n; return c; };
const cat = list => merge(list.map(m => ({positions: m.positions, indices: m.indices})));
const near = (P, target, pick) => { let best = null, bd = pick > 0 ? -Infinity : Infinity; for (let i = 0; i < P.length; i += 3) { const p = [P[i], P[i + 1], P[i + 2]], d = len(sub(p, target)); if (pick > 0 ? d > bd : d < bd) { bd = d; best = p; } } return best; };

export async function build({atlasPart, writer, download}) {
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
    const ureter = atlasPart(S.ureter), uTop = verticesOf(ureter).reduce((b, p) => p[1] > b[1] ? p : b);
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
    stats[side] = {...reg.report, pyramids: pyr.length, papillae: pap.length, minorCalyces: minor.length, majorCalyces: major.length, pelvisMm: +(len(sub(P0, uCen)) * 1000).toFixed(1)};
  }
  return {stats};
}
