// Keeps a schematic tube path out of the bones by the same measure as the stability check (scripts/lib/stability-static.mjs, penetration): a wall vertex counts as inside a
// bone when its nearest bone face, within 8 mm, is more than 2 mm away and the vertex lies behind that face. The bone meshes of the skull are coarse (the pterygopalatine
// fossa, the pterygoid canal and the vertebral canal of the upper neck are partly filled), so a nerve that really runs in a bony canal is moved to the nearest bone surface.
// Each pass moves a centre-line point at most `cap` along the normal of its nearest bone face until the wall is at most `allow` behind it, then smooths the path a little.
import {TriGrid} from './stability-geom.mjs';

/** Grid of the skeletal meshes of the world (scripts/lib/paokao-world.mjs) whose bounds meet the box {lo, hi}. */
export function boneGrid(w, box) {
  const grid = new TriGrid(.008);
  for (const e of w.entries) {
    if (e.system !== 'skeletal') continue;
    const g = e.load(), P = g.positions; let inBox = false;
    for (let i = 0; i < P.length && !inBox; i += 3) inBox = P[i] > box.lo[0] && P[i] < box.hi[0] && P[i + 1] > box.lo[1] && P[i + 1] < box.hi[1] && P[i + 2] > box.lo[2] && P[i + 2] < box.hi[2];
    if (inBox) grid.add(e.name, g.positions, g.indices);
  }
  return grid;
}

/** The path with its inner points moved out of bone; the first and last points (junctions with other structures) stay. radius(i) in metres.
 *  Eight points on the tube wall around each centre-line point are tested, since a thin bony plate can cut the wall while the centre lies clear of it. */
export function clearPath(path, radius, grid, {allow = .0015, cap = .0004, iterations = 120} = {}) {
  const P = path.map(p => [...p]), n = P.length, ring = 8;
  const behind = (q, h) => (q[0] - h.qx) * h.nx + (q[1] - h.qy) * h.ny + (q[2] - h.qz) * h.nz;
  const push = i => {
    const p = P[i], r = radius(i), a = P[i - 1], b = P[i + 1];
    let t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; const tl = Math.hypot(...t) || 1; t = t.map(v => v / tl);
    const ref = Math.abs(t[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
    let u = [t[1] * ref[2] - t[2] * ref[1], t[2] * ref[0] - t[0] * ref[2], t[0] * ref[1] - t[1] * ref[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
    const v = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]];
    const mv = [0, 0, 0]; let any = false;
    const test = (q, need) => {   // need: how far behind its nearest face q may lie, measured as the check does (distance to the nearest point of the face)
      const h = grid.nearest(q[0], q[1], q[2], .008); if (!h || h.d <= need || behind(q, h) >= 0) return;
      const m = Math.min(cap, h.d - need + 1e-5), dx = h.qx - q[0], dy = h.qy - q[1], dz = h.qz - q[2], l = Math.hypot(dx, dy, dz) || 1;
      mv[0] += dx / l * m; mv[1] += dy / l * m; mv[2] += dz / l * m; any = true;   // towards the nearest point of the face
    };
    test(p, allow - r);
    for (let k = 0; k < ring; k++) { const c = Math.cos(2 * Math.PI * k / ring), s = Math.sin(2 * Math.PI * k / ring); test([p[0] + (u[0] * c + v[0] * s) * r, p[1] + (u[1] * c + v[1] * s) * r, p[2] + (u[2] * c + v[2] * s) * r], allow); }
    if (!any) return false;
    const ml = Math.hypot(...mv), f = ml > cap ? cap / ml : 1; p[0] += mv[0] * f; p[1] += mv[1] * f; p[2] += mv[2] * f; return true;
  };
  for (let it = 0; it < iterations; it++) {
    let moved = false; for (let i = 1; i < n - 1; i++) moved = push(i) || moved;
    if (!moved) break;
    for (let i = 2; i < n - 2; i++) for (let a = 0; a < 3; a++) P[i][a] = P[i][a] * .6 + (P[i - 1][a] + P[i + 1][a]) * .2;
  }
  for (let it = 0; it < 40; it++) { let moved = false; for (let i = 1; i < n - 1; i++) moved = push(i) || moved; if (!moved) break; }
  return P;
}

/** Wall vertices deeper than `depth` behind their nearest bone face (the stability check's count), per bone: {bone: count}. */
export function penetrationCount(positions, grid, depth = .002) {
  const per = {};
  for (let i = 0; i < positions.length; i += 3) {
    const x = positions[i], y = positions[i + 1], z = positions[i + 2], h = grid.nearest(x, y, z, depth * 4);
    if (!h || h.d <= depth || (x - h.qx) * h.nx + (y - h.qy) * h.ny + (z - h.qz) * h.nz >= 0) continue;
    per[h.owner] = (per[h.owner] ?? 0) + 1;
  }
  return per;
}
