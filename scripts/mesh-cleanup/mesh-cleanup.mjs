// Removal of stray specks from a mesh: connected pieces (welded by position, 0.01 mm) that are not the main body and are tiny
// (under `maxTris` triangles, under `maxArea` of the main body's area, and under `maxSize` metres across). Only whole triangles of such pieces are dropped;
// every other vertex and triangle stays exactly as it is, so the shape of the structure does not change.
// Lives outside scripts/lib/ on purpose: scripts/lib/ is an input of the paokao step cache, and this step does not touch what paokao reads.
const key = (x, y, z) => `${Math.round(x * 1e5)},${Math.round(y * 1e5)},${Math.round(z * 1e5)}`;
export const SPECK = {maxTris: 24, maxArea: .02, maxSize: .006};
/** Returns {indices, dropped:{pieces, tris}} ; indices is the input array itself when nothing is dropped. */
export function dropSpecks(positions, indices, opt = {}) {
  const {maxTris, maxArea, maxSize} = {...SPECK, ...opt}, nv = positions.length / 3, map = new Map(), w = new Uint32Array(nv);
  for (let i = 0; i < nv; i++) { const k = key(positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]); let r = map.get(k); if (r === undefined) { r = i; map.set(k, r); } w[i] = r; }
  const par = new Uint32Array(nv).map((_, i) => i), find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  const nt = indices.length / 3, area = new Float64Array(nt);
  for (let t = 0; t < nt; t++) {
    const a = indices[t * 3], b = indices[t * 3 + 1], c = indices[t * 3 + 2];
    const ux = positions[b * 3] - positions[a * 3], uy = positions[b * 3 + 1] - positions[a * 3 + 1], uz = positions[b * 3 + 2] - positions[a * 3 + 2];
    const vx = positions[c * 3] - positions[a * 3], vy = positions[c * 3 + 1] - positions[a * 3 + 1], vz = positions[c * 3 + 2] - positions[a * 3 + 2];
    area[t] = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / 2;
    const ra = find(w[a]), rb = find(w[b]), rc = find(w[c]); par[ra] = rb; par[find(rb)] = find(rc);
  }
  const pcs = new Map();
  for (let t = 0; t < nt; t++) {
    const r = find(w[indices[t * 3]]), p = pcs.get(r) ?? pcs.set(r, {tris: 0, area: 0, lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9]}).get(r);
    p.tris++; p.area += area[t];
    for (let k = 0; k < 3; k++) { const v = indices[t * 3 + k]; for (let d = 0; d < 3; d++) { const x = positions[v * 3 + d]; if (x < p.lo[d]) p.lo[d] = x; if (x > p.hi[d]) p.hi[d] = x; } }
  }
  if (pcs.size < 2) return {indices, dropped: {pieces: 0, tris: 0}};
  const main = [...pcs.values()].reduce((m, p) => p.area > m.area ? p : m);
  const drop = new Set();
  for (const [r, p] of pcs) if (p !== main && p.tris < maxTris && p.area < maxArea * main.area && Math.hypot(p.hi[0] - p.lo[0], p.hi[1] - p.lo[1], p.hi[2] - p.lo[2]) < maxSize) drop.add(r);
  if (!drop.size) return {indices, dropped: {pieces: 0, tris: 0}};
  const out = [];
  for (let t = 0; t < nt; t++) if (!drop.has(find(w[indices[t * 3]]))) out.push(indices[t * 3], indices[t * 3 + 1], indices[t * 3 + 2]);
  return {indices: Uint32Array.from(out), dropped: {pieces: drop.size, tris: nt - out.length / 3}};
}
