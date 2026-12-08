import {chamfer, boxBlur, tetraSurface} from './voxel-field.mjs';
// A closed, smooth envelope around the lobes of one lung, offset outward by `offset` metres: the parietal pleura is built from it.
// The lobes touch along the fissures, so an offset of each lobe leaves torn gaps there. Here the lobe surfaces are voxelised, closed (dilate, fill, erode by `close`) so the fissures
// are bridged, turned into a signed distance field and meshed with marching tetrahedra at the wanted offset: one watertight surface with no triangle cut away.
export function envelope(pieces, {cell = .0025, close = .006, offset = .005} = {}) {
  let lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
  for (const {positions} of pieces) for (let i = 0; i < positions.length; i += 3) for (let k = 0; k < 3; k++) {lo[k] = Math.min(lo[k], positions[i + k]); hi[k] = Math.max(hi[k], positions[i + k]);}
  const pad = close + offset + 4 * cell; lo = lo.map(v => v - pad); hi = hi.map(v => v + pad);
  const dim = lo.map((v, k) => Math.ceil((hi[k] - v) / cell) + 1), [nx, ny, nz] = dim, N = nx * ny * nz, at = (x, y, z) => (z * ny + y) * nx + x;
  const surface = new Uint8Array(N), mark = (x, y, z) => {const ix = Math.round((x - lo[0]) / cell), iy = Math.round((y - lo[1]) / cell), iz = Math.round((z - lo[2]) / cell); surface[at(ix, iy, iz)] = 1;};
  for (const {positions: p, indices: ix} of pieces) for (let t = 0; t < ix.length; t += 3) {
    const v = [0, 1, 2].map(k => ix[t + k] * 3);
    // sample each triangle finely enough that no cell on the surface is skipped
    const a = [0, 1, 2].map(k => p[v[0] + k]), b = [0, 1, 2].map(k => p[v[1] + k]), c = [0, 1, 2].map(k => p[v[2] + k]);
    const e = Math.max(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]), Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2])), n = Math.max(1, Math.ceil(e / (cell * .6)));
    for (let i = 0; i <= n; i++) for (let j = 0; j <= n - i; j++) {const u = i / n, w = j / n, s = 1 - u - w; mark(a[0] * s + b[0] * u + c[0] * w, a[1] * s + b[1] * u + c[1] * w, a[2] * s + b[2] * u + c[2] * w);}
  }
  const r = close / cell, d1 = chamfer(surface, dim), grown = new Uint8Array(N); for (let i = 0; i < N; i++) grown[i] = d1[i] <= r ? 1 : 0;
  // fill: whatever the outside cannot reach is inside
  const outside = new Uint8Array(N), stack = [at(0, 0, 0)]; outside[stack[0]] = 1;
  while (stack.length) {
    const i = stack.pop(), x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / (nx * ny));
    for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) {const X = x + dx, Y = y + dy, Z = z + dz; if (X < 0 || Y < 0 || Z < 0 || X >= nx || Y >= ny || Z >= nz) continue; const j = at(X, Y, Z); if (!outside[j] && !grown[j]) {outside[j] = 1; stack.push(j);}}
  }
  const filled = new Uint8Array(N), out0 = new Uint8Array(N); for (let i = 0; i < N; i++) {filled[i] = outside[i] ? 0 : 1; out0[i] = outside[i];}
  const dOut = chamfer(out0, dim), solid = new Uint8Array(N), solidOut = new Uint8Array(N);
  for (let i = 0; i < N; i++) {solid[i] = dOut[i] > r ? 1 : 0; solidOut[i] = 1 - solid[i];}
  const dIn = chamfer(solid, dim), dEx = chamfer(solidOut, dim), field = new Float32Array(N); // signed, metres: positive outside the closed lung
  for (let i = 0; i < N; i++) field[i] = (solid[i] ? -(dEx[i] - .5) : (dIn[i] - .5)) * cell;
  boxBlur(field, dim);
  return tetraSurface(field, dim, lo, cell, offset);
}
