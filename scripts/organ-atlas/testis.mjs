// Testis and epididymis detail package. Sources: the BodyParts3D testes of the atlas (CC BY 4.0), subdivided for a smooth surface (modified). The atlas epididymis is only a small cap on the
// upper pole of the testis, so the epididymis is built here (示意): one continuous tube along the back-and-outer border of each testis, from the upper pole (head, thick) down the back edge (body, thin)
// to the lower pole (tail, rounded); the vas deferens leaves the tail and runs up along the inner side to above the head. The head, body and tail are marked on the tube (zone channel: 1 head, 2 body, 3 tail).
import {weld, loopSubdivide} from '../lib/organ-mesh.mjs';
import {verticesOf} from '../lib/organ-supply.mjs';

export const id = 'testis';
const norm = a => { const l = Math.hypot(...a) || 1; return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// a tube through points with a radius per point (rings of `sides` vertices, closed with end caps)
function tubeProfile(points, radii, sides = 14) {
  const pos = [], idx = [], n = points.length; let prev = null;
  for (let i = 0; i < n; i++) {
    const T = norm([0, 1, 2].map(k => points[Math.min(n - 1, i + 1)][k] - points[Math.max(0, i - 1)][k]));
    let U;
    if (!prev) { const ref = Math.abs(T[0]) < .9 ? [1, 0, 0] : [0, 1, 0]; U = norm(cross(T, ref)); }
    else { const d = prev[0] * T[0] + prev[1] * T[1] + prev[2] * T[2]; U = norm(prev.map((v, k) => v - T[k] * d)); }
    prev = U; const V = cross(T, U);
    for (let s = 0; s < sides; s++) { const a = s / sides * 2 * Math.PI; for (let k = 0; k < 3; k++) pos.push(points[i][k] + radii[i] * (Math.cos(a) * U[k] + Math.sin(a) * V[k])); }
  }
  for (let i = 0; i < n - 1; i++) for (let s = 0; s < sides; s++) { const a = i * sides + s, b = i * sides + (s + 1) % sides, c = (i + 1) * sides + s, d = (i + 1) * sides + (s + 1) % sides; idx.push(a, c, b, b, c, d); }
  for (const [i, flip] of [[0, true], [n - 1, false]]) { const c = pos.length / 3; pos.push(...points[i]); for (let s = 0; s < sides; s++) { const a = i * sides + s, b = i * sides + (s + 1) % sides; idx.push(...(flip ? [c, b, a] : [c, a, b])); } }
  return {positions: Float32Array.from(pos), indices: Uint32Array.from(idx)};
}

export async function build({atlasPart, writer}) {
  const stats = {};
  for (const [side, tId, lat] of [['Left', 'FJ3138', 1], ['Right', 'FJ3142', -1]]) {
    const w = weld(atlasPart(tId).positions, atlasPart(tId).indices, 1e-6), t = loopSubdivide(w.positions, w.indices, 2);
    writer.addMesh(`${side} testis`, t.positions, t.indices, {});
    const V = verticesOf(t); let lo = 1e9, hi = -1e9, cx = 0; for (const p of V) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); cx += p[0] / V.length; }
    // the back-and-outer border of the testis: for each height the vertex that is farthest back and (a little) outwards, moved out of the surface
    const N = 21, path = [];
    for (let i = 0; i < N; i++) {
      const y = hi - (hi - lo) * (0.03 + 0.94 * i / (N - 1)); let best = null, bs = -1e9;
      for (const p of V) if (Math.abs(p[1] - y) < .0015) { const sc = -p[2] + .5 * lat * (p[0] - cx); if (sc > bs) { bs = sc; best = p; } }
      path.push(best);
    }
    // smooth path (three passes) and push it out of the surface along the outward direction (back and outwards)
    let P = path.map(p => [...p]); for (let pass = 0; pass < 3; pass++) P = P.map((p, i) => i && i < N - 1 ? [0, 1, 2].map(k => (P[i - 1][k] + 2 * p[k] + P[i + 1][k]) / 4) : p);
    const out = norm([lat * .45, 0, -1]), dist = .0022;
    const centre = P.map(p => [p[0] + out[0] * dist, p[1], p[2] + out[2] * dist]);
    // a few extra points above the head and below the tail so that the ends round off
    const radii = centre.map((_, i) => { const s = i / (N - 1); return .0019 + .0022 * Math.exp(-(((s - .06) / .1) ** 2)) + .0012 * Math.exp(-(((s - .96) / .07) ** 2)); });
    const e = tubeProfile(centre, radii), ew = weld(e.positions, e.indices, 1e-7);
    // zone by height along the tube: 1 head (upper fifth), 3 tail (lower tenth), 2 body
    const ys = centre.map(p => p[1]), zone = new Uint8Array(ew.indices.length / 3), top = ys[0], bot = ys[N - 1];
    for (let k = 0; k < zone.length; k++) { const y = (ew.positions[ew.indices[k * 3] * 3 + 1] + ew.positions[ew.indices[k * 3 + 1] * 3 + 1] + ew.positions[ew.indices[k * 3 + 2] * 3 + 1]) / 3, h = (top - y) / (top - bot); zone[k] = h < .2 ? 1 : h > .9 ? 3 : 2; }
    const host = writer.addMesh(`${side} epididymis`, ew.positions, ew.indices, {}); host.triZone = writer.addBytes(zone);
    // the vas deferens: from the tail up along the inner side of the epididymis, past the head, 3 cm above the upper pole (schematic)
    const inner = norm([-lat * .7, 0, -.7]), vp = [];
    for (let i = N - 1; i >= 0; i--) vp.push([centre[i][0] + inner[0] * .0048, centre[i][1], centre[i][2] + inner[2] * .0048]);
    const topP = vp[vp.length - 1]; for (let k = 1; k <= 6; k++) vp.push([topP[0] - lat * .0012 * k, topP[1] + .005 * k, topP[2] - .0008 * k]);
    const vr = vp.map(() => .0014), v = tubeProfile(vp, vr), vw = weld(v.positions, v.indices, 1e-7);
    writer.addMesh(`${side} vas deferens`, vw.positions, vw.indices, {});
    stats[side] = {zones: [1, 2, 3].map(z => zone.reduce((a, x) => a + (x === z), 0)), tubeVerts: ew.positions.length / 3};
  }
  return {stats};
}
