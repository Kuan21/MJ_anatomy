// Adrenal gland detail package (both glands). The outer surface is the BodyParts3D adrenal gland (public/models/atlas.json, CC BY 4.0, already in the repository), welded and subdivided once so that
// the surface is smooth. The layers inside are schematic (示意): nested surfaces moved inwards from the outer surface along the surface normals by fractions of the local half thickness of the
// gland (measured by a ray through the gland), so that peeling the layers one after the other shows capsule, zona glomerulosa, zona fasciculata, zona reticularis and medulla from the outside in.
// Depths as fractions of the half thickness: capsule 0, glomerulosa 0.09, fasciculata 0.20, reticularis 0.68, medulla 0.80 (the cortex is about four fifths of the gland, the medulla the centre;
// the fasciculata is by far the thickest zone). The surfaces of the gland (anterior, posterior, renal) are marked on the outer mesh (zone channel).
// The kidney, the aorta, the inferior vena cava, the suprarenal vessels and the inferior phrenic arteries are copied from the atlas as context; the vessels get the same renal-hilum shift as the
// main atlas (app/biomechanics-v2/renal-hilum-shift.ts).
import {weld, loopSubdivide, vertexNormals, graphOf, clipPlane} from '../lib/organ-mesh.mjs';
import {merge, verticesOf} from '../lib/organ-supply.mjs';
import {quizModule} from '../quiz-modules.mjs';

export const id = 'adrenal';
const {shiftHilumPart} = await quizModule('app/biomechanics-v2/renal-hilum-shift.ts');
const SIDES = {
  L: {name: 'Left', gland: 'FJ3129', kidney: 'FJ3145', vessels: [['middle suprarenal artery', ['FJ3472']], ['inferior suprarenal artery', ['FJ3467']], ['suprarenal vein', ['FJ3480']], ['inferior phrenic artery', ['FJ3514', 'FJ3515', 'FJ3516', 'FJ3517', 'FJ3518', 'FJ3519', 'FJ3520']]]},
  R: {name: 'Right', gland: 'FJ3130', kidney: 'FJ3147', vessels: [['middle suprarenal artery', ['FJ3586']], ['inferior suprarenal artery', ['FJ3584']], ['suprarenal vein', ['FJ3580']], ['inferior phrenic artery', ['FJ3619', 'FJ3620', 'FJ3621', 'FJ3622', 'FJ3623', 'FJ3624', 'FJ3625', 'FJ3626']]]},
};
const DEPTH = [['', 0], ['zona glomerulosa', .09], ['zona fasciculata', .20], ['zona reticularis', .68], ['adrenal medulla', .80]];
const MIN_GAP = .00018;   // two shells are at least 0.18 mm apart (no shared plane)

/** Distance from a point along a direction to the nearest triangle of the mesh (Möller–Trumbore); Infinity when nothing is hit. */
function rayHit(P, I, o, d) {
  let best = Infinity;
  for (let t = 0; t < I.length; t += 3) {
    const a = I[t] * 3, b = I[t + 1] * 3, c = I[t + 2] * 3;
    const e1 = [P[b] - P[a], P[b + 1] - P[a + 1], P[b + 2] - P[a + 2]], e2 = [P[c] - P[a], P[c + 1] - P[a + 1], P[c + 2] - P[a + 2]];
    const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2];
    if (Math.abs(det) < 1e-14) continue;
    const s = [o[0] - P[a], o[1] - P[a + 1], o[2] - P[a + 2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / det; if (u < 0 || u > 1) continue;
    const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]) / det; if (v < 0 || u + v > 1) continue;
    const tt = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / det; if (tt > 1e-7 && tt < best) best = tt;
  }
  return best;
}

export async function build({atlasPart, writer}) {
  const stats = {};
  const shifted = key => { const m = atlasPart(key), pos = Float32Array.from(m.positions); shiftHilumPart(key, pos); return {positions: pos, indices: m.indices}; };
  const cat = list => merge(list.map(m => ({positions: m.positions, indices: m.indices})));
  const add = (key, m) => { const w = weld(m.positions, m.indices, 1e-6); return writer.addMesh(key, w.positions, w.indices, {}); };
  for (const S of Object.values(SIDES)) {
    const raw = atlasPart(S.gland), w = weld(raw.positions, raw.indices, 1e-6), s = loopSubdivide(w.positions, w.indices, 1), n = s.positions.length / 3, nrm = vertexNormals(s.positions, s.indices);
    // local half thickness: a ray from just under the surface along the inward normal through the gland
    const half = new Float32Array(n);
    for (let v = 0; v < n; v++) {
      const o = [s.positions[v * 3] - nrm[v * 3] * 1e-5, s.positions[v * 3 + 1] - nrm[v * 3 + 1] * 1e-5, s.positions[v * 3 + 2] - nrm[v * 3 + 2] * 1e-5], t = rayHit(s.positions, s.indices, o, [-nrm[v * 3], -nrm[v * 3 + 1], -nrm[v * 3 + 2]]);
      half[v] = Number.isFinite(t) ? t / 2 : -1;
    }
    const sorted = Array.from(half).filter(x => x > 0).sort((a, b) => a - b), med = sorted[Math.floor(sorted.length / 2)];
    for (let v = 0; v < n; v++) if (half[v] <= 0) half[v] = med;
    const adj = graphOf(s.positions, s.indices);
    for (let pass = 0; pass < 6; pass++) { const nx = Float32Array.from(half); for (let v = 0; v < n; v++) { let sum = half[v], k = 1; for (const [u] of adj[v]) { sum += half[u]; k++; } nx[v] = sum / k; } half.set(nx); }
    for (let v = 0; v < n; v++) half[v] = Math.min(Math.max(half[v], .0008), .008);   // 0.8 to 8 mm (a ray along the length of a limb hits far surfaces)
    // the outer surface: the gland itself, with its surfaces marked (zone channel: 1 anterior, 2 posterior, 3 renal)
    const kid = atlasPart(S.kidney), kc = [0, 1, 2].map(k => verticesOf(kid).reduce((t, p) => t + p[k], 0) / (kid.positions.length / 3)), gc = [0, 1, 2].map(k => verticesOf(s).reduce((t, p) => t + p[k], 0) / n);
    const toK = (() => { const d = kc.map((x, k) => x - gc[k]), l = Math.hypot(...d); return d.map(x => x / l); })();
    const zone = new Uint8Array(s.indices.length / 3);
    for (let t = 0; t < zone.length; t++) { const a = s.indices[t * 3], b = s.indices[t * 3 + 1], c = s.indices[t * 3 + 2], m = [0, 1, 2].map(k => (nrm[a * 3 + k] + nrm[b * 3 + k] + nrm[c * 3 + k]) / 3), l = Math.hypot(...m) || 1;
      zone[t] = (m[0] * toK[0] + m[1] * toK[1] + m[2] * toK[2]) / l > .55 ? 3 : m[2] > 0 ? 1 : 2; }
    const outer = writer.addMesh(`${S.name} adrenal gland`, s.positions, s.indices, {}); outer.triZone = writer.addBytes(zone);
    // nested shells moved inwards, lightly smoothed so that no fold appears; each is at least MIN_GAP deeper than the one outside it
    let prev = new Float32Array(n);
    for (const [label, f] of DEPTH.slice(1)) {
      const depth = Float32Array.from(prev, (p, v) => Math.max(half[v] * f, p + MIN_GAP)), pos = Float32Array.from(s.positions, (x, i) => x - nrm[i] * depth[Math.floor(i / 3)]);
      for (let pass = 0; pass < 2; pass++) { const nx = Float32Array.from(pos); for (let v = 0; v < n; v++) { let k = 0; const sum = [0, 0, 0]; for (const [u] of adj[v]) { for (let j = 0; j < 3; j++) sum[j] += pos[u * 3 + j]; k++; } if (k) for (let j = 0; j < 3; j++) nx[v * 3 + j] = .5 * pos[v * 3 + j] + .5 * sum[j] / k; } pos.set(nx); }
      writer.addMesh(`${S.name} ${label}`, pos, s.indices, {}); prev = depth;
    }
    // context: the kidney, the vessels
    add(`${S.name} kidney`, kid);
    for (const [suffix, ids] of S.vessels) add(`${S.name} ${suffix}`, cat(ids.map(shifted)));
    stats[S.name] = {vertices: n, medianHalfThicknessMm: +(med * 1000).toFixed(2), halfRangeMm: [+(Math.min(...half) * 1000).toFixed(2), +(Math.max(...half) * 1000).toFixed(2)], zone: [1, 2, 3].map(z => zone.reduce((a, x) => a + (x === z), 0))};
  }
  // shared context: the abdominal aorta and the inferior vena cava beside the glands (y 1.03 to 1.25 m)
  const band = m => { const up = clipPlane(m.positions, m.indices, [0, 1, 0], 1.25); return clipPlane(up.positions, up.indices, [0, -1, 0], -1.03); };
  add('Abdominal aorta', band(atlasPart('FJ1932'))); add('Inferior vena cava', band(atlasPart('FJ3659')));
  return {stats};
}
