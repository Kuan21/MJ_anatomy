// Voxel helpers shared by the closed surfaces built from voxels (the pleural envelope of each lung, the maxillary sinus): grid index at(x, y, z) = (z * ny + y) * nx + x.
/** Chamfer distance (in cells) from the set bits of `seed` to every voxel of a grid of dimensions dim. */
export function chamfer(seed, [nx, ny, nz]) {
  const N = nx * ny * nz, at = (x, y, z) => (z * ny + y) * nx + x;
  const d = new Float32Array(N).fill(1e9); for (let i = 0; i < N; i++) if (seed[i]) d[i] = 0;
  const offs = []; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (dx || dy || dz) offs.push([dx, dy, dz, Math.hypot(dx, dy, dz)]);
  const fwd = offs.filter(([dx, dy, dz]) => dz < 0 || (dz === 0 && (dy < 0 || (dy === 0 && dx < 0)))), bwd = offs.filter(o => !fwd.includes(o));
  const sweep = (list, rev) => {
    for (let q = 0; q < N; q++) {
      const i = rev ? N - 1 - q : q, x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / (nx * ny));
      let best = d[i]; for (const [dx, dy, dz, w] of list) {const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const v = d[at(X, Y, Z)] + w; if (v < best) best = v;}
      d[i] = best;
    }
  };
  sweep(fwd, false); sweep(bwd, true); return d;
}
/** Box blur (3×3×3) of a field, `passes` times, in place: removes the voxel steps of the chamfer distance. */
export function boxBlur(field, [nx, ny, nz], passes = 2) {
  const at = (x, y, z) => (z * ny + y) * nx + x;
  for (let pass = 0; pass < passes; pass++) {
    const next = new Float32Array(field);
    for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) {
      let s = 0; for (let dz = -1; dz <= 1; dz++) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) s += field[at(x + dx, y + dy, z + dz)];
      next[at(x, y, z)] = s / 27;
    }
    field.set(next);
  }
  return field;
}
/** Marching tetrahedra of `field` at `offset` (grid of cell metres from lo): triangles wound so that their normals point up the field. */
export function tetraSurface(field, [nx, ny, nz], lo, cell, offset = 0) {
  const N = nx * ny * nz, at = (x, y, z) => (z * ny + y) * nx + x;
  const positions = [], indices = [], cache = new Map();
  const vertex = (i, j) => {
    const key = i < j ? i * N + j : j * N + i; let v = cache.get(key); if (v !== undefined) return v;
    const fi = field[i] - offset, fj = field[j] - offset, t = fi / (fi - fj), P = k => {const q = [k % nx, Math.floor(k / nx) % ny, Math.floor(k / (nx * ny))]; return q;};
    const a = P(i), b = P(j); positions.push(...[0, 1, 2].map(k => lo[k] + (a[k] + (b[k] - a[k]) * t) * cell)); v = positions.length / 3 - 1; cache.set(key, v); return v;
  };
  const TETS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];
  const corner = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) {
    const ids = corner.map(([a, b, c]) => at(x + a, y + b, z + c));
    if (ids.every(i => field[i] > offset) || ids.every(i => field[i] <= offset)) continue;
    for (const tet of TETS) {
      const q = tet.map(k => ids[k]), inside = q.map(i => field[i] <= offset), n = inside.filter(Boolean).length;
      if (n === 0 || n === 4) continue;
      const ins = q.filter((_, k) => inside[k]), outs = q.filter((_, k) => !inside[k]);
      // orientation is fixed afterwards from the outward gradient
      if (n === 1) indices.push(vertex(ins[0], outs[0]), vertex(ins[0], outs[1]), vertex(ins[0], outs[2]));
      else if (n === 3) indices.push(vertex(outs[0], ins[0]), vertex(outs[0], ins[2]), vertex(outs[0], ins[1]));
      else {const a = vertex(ins[0], outs[0]), b = vertex(ins[0], outs[1]), c = vertex(ins[1], outs[1]), d = vertex(ins[1], outs[0]); indices.push(a, b, c, a, c, d);}
    }
  }
  const pos = Float32Array.from(positions), idx = Uint32Array.from(indices);
  // wind every triangle so that its normal points up the field (out of the lung)
  const grad = (x, y, z) => { const g = (X, Y, Z) => field[at(Math.min(nx - 1, Math.max(0, Math.round(X))), Math.min(ny - 1, Math.max(0, Math.round(Y))), Math.min(nz - 1, Math.max(0, Math.round(Z))))]; return [g(x + 1, y, z) - g(x - 1, y, z), g(x, y + 1, z) - g(x, y - 1, z), g(x, y, z + 1) - g(x, y, z - 1)]; };
  for (let t = 0; t < idx.length; t += 3) {
    const [a, b, c] = [idx[t] * 3, idx[t + 1] * 3, idx[t + 2] * 3], u = [0, 1, 2].map(k => pos[b + k] - pos[a + k]), w = [0, 1, 2].map(k => pos[c + k] - pos[a + k]);
    const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], m = [0, 1, 2].map(k => (pos[a + k] + pos[b + k] + pos[c + k]) / 3);
    const g = grad(...m.map((v, k) => (v - lo[k]) / cell));
    if (n[0] * g[0] + n[1] * g[1] + n[2] * g[2] < 0) {const s = idx[t + 1]; idx[t + 1] = idx[t + 2]; idx[t + 2] = s;}
  }
  return {positions: pos, indices: idx};
}
