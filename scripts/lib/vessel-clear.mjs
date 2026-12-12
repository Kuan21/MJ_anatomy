// Moving a vessel just clear of another it runs against or passes through (organ packages). Atlas vessels that run side by side, and branches that cross a larger
// vessel, often cut into each other; the cut shows as a jagged seam or a ring where they meet. pushClear moves the vertices of one mesh out of the other and keeps
// a small gap, and spreads each push over the vertices around it, so whole cross-sections move together and the vessel keeps its round shape.
import {vertexNormals} from './organ-mesh.mjs';

/** Vertices of a mesh in a grid of `cell` metres, for nearest-vertex searches. */
function grid(P, cell) {
  const g = new Map(), key = (i, j, k) => `${i},${j},${k}`;
  for (let v = 0; v < P.length / 3; v++) { const k = key(Math.floor(P[v * 3] / cell), Math.floor(P[v * 3 + 1] / cell), Math.floor(P[v * 3 + 2] / cell)); const a = g.get(k); if (a) a.push(v); else g.set(k, [v]); }
  return (x, y, z, r, f) => { const i0 = Math.floor(x / cell), j0 = Math.floor(y / cell), k0 = Math.floor(z / cell), n = Math.ceil(r / cell);
    for (let i = i0 - n; i <= i0 + n; i++) for (let j = j0 - n; j <= j0 + n; j++) for (let k = k0 - n; k <= k0 + n; k++) { const a = g.get(key(i, j, k)); if (a) for (const v of a) f(v); } };
}

/**
 * Move the vertices of `m` (positions changed in place) out of `obstacle` and at least `gap` from its surface. A vertex counts as inside when it lies behind the
 * nearest obstacle vertex (against that vertex's outward normal); it is pushed out along that normal, one outside but too close is pushed straight away. The
 * obstacle may be merged from pieces wound either way, so each normal is turned outward on its own: away from the centre of the obstacle vertices within 3 mm
 * (for a vessel, towards its wall from its axis). Each pass averages the pushes over `reach` around every vertex (scaled up a little so the pass still clears the
 * vessel); `weight(v)` (0–1) holds vertices in place (for example where the vessel joins its parent). Returns the number of vertices still inside or too close
 * after the last pass.
 */
export function pushClear(m, obstacle, {gap = .001, reach = .004, passes = 8, weight = () => 1} = {}) {
  const P = m.positions, n = P.length / 3, O = obstacle.positions, N = vertexNormals(O, obstacle.indices), no = O.length / 3;
  const nearO = grid(O, .004), w = Float32Array.from({length: n}, (_, v) => weight(v)), flip = new Float32Array(no);
  for (let o = 0; o < no; o++) { let cx = 0, cy = 0, cz = 0, k = 0; nearO(O[o * 3], O[o * 3 + 1], O[o * 3 + 2], .003, u => { if (Math.hypot(O[u * 3] - O[o * 3], O[u * 3 + 1] - O[o * 3 + 1], O[u * 3 + 2] - O[o * 3 + 2]) < .003) { cx += O[u * 3]; cy += O[u * 3 + 1]; cz += O[u * 3 + 2]; k++; } });
    flip[o] = (O[o * 3] - cx / k) * N[o * 3] + (O[o * 3 + 1] - cy / k) * N[o * 3 + 1] + (O[o * 3 + 2] - cz / k) * N[o * 3 + 2] < 0 ? -1 : 1; }
  const pushOf = v => { const x = P[v * 3], y = P[v * 3 + 1], z = P[v * 3 + 2]; let b = -1, bd = Infinity;
    nearO(x, y, z, .012, o => { const d = Math.hypot(O[o * 3] - x, O[o * 3 + 1] - y, O[o * 3 + 2] - z); if (d < bd) { bd = d; b = o; } });
    if (b < 0) return null;
    const nx = N[b * 3] * flip[b], ny = N[b * 3 + 1] * flip[b], nz = N[b * 3 + 2] * flip[b], dx = x - O[b * 3], dy = y - O[b * 3 + 1], dz = z - O[b * 3 + 2], s = dx * nx + dy * ny + dz * nz;
    if (s < 0) return [nx * (bd + gap), ny * (bd + gap), nz * (bd + gap)];
    return bd < gap ? [dx / bd * (gap - bd), dy / bd * (gap - bd), dz / bd * (gap - bd)] : null; };
  let left = 0;
  for (let pass = 0; pass < passes; pass++) {
    const push = Array.from({length: n}, (_, v) => pushOf(v)); left = push.filter(Boolean).length; if (!left) break;
    const nearM = grid(P, reach), mv = new Float32Array(n * 3);
    for (let v = 0; v < n; v++) { let sx = 0, sy = 0, sz = 0, k = 0; nearM(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], reach, u => { if (Math.hypot(P[u * 3] - P[v * 3], P[u * 3 + 1] - P[v * 3 + 1], P[u * 3 + 2] - P[v * 3 + 2]) >= reach) return; k++; const p = push[u]; if (p) { sx += p[0]; sy += p[1]; sz += p[2]; } });
      const f = w[v] * 1.6 / Math.max(1, k); mv[v * 3] = sx * f; mv[v * 3 + 1] = sy * f; mv[v * 3 + 2] = sz * f; }
    for (let i = 0; i < n * 3; i++) P[i] += mv[i];
  }
  return Array.from({length: n}, (_, v) => pushOf(v)).filter(Boolean).length;
}

// Keeps a vessel's centre line clear of other vessels before its tube is made, so the tube stays round (moving the finished tube's surface makes dents and kinks).
// pts: the centre line; r(t): its radius at fraction t of its length; obstacles: [{line, r}] or [{line, radii}] (centre lines with a radius, or one per point) or
// [{points}] (surface vertices) or [{mesh}] (a surface; distance measured along its outward normal, so it also works from inside).
// The line is resampled every `step`, each sample is moved straight away from whatever is nearer than the radii plus `gap`, then the line is smoothed; the first
// `hold` metres (where it joins its parent vessel) and the last sample (unless freeEnd) stay where they are.
export function clearPath(pts, r, obstacles, {gap = .001, step = .001, hold = .003, rounds = 30, freeEnd = false} = {}) {
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], L = a => Math.hypot(a[0], a[1], a[2]);
  const dense = [pts[0]]; for (let i = 1; i < pts.length; i++) { const d = sub(pts[i], pts[i - 1]), n = Math.max(1, Math.ceil(L(d) / step)); for (let k = 1; k <= n; k++) dense.push(pts[i - 1].map((x, j) => x + d[j] * k / n)); }
  const arc = [0]; for (let i = 1; i < dense.length; i++) arc.push(arc[i - 1] + L(sub(dense[i], dense[i - 1])));
  const total = arc.at(-1), free = arc.map((s, i) => i < dense.length - 1 || freeEnd ? Math.min(1, s / hold) : 0);
  const segPt = (p, a, b) => { const ab = sub(b, a), t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1] + (p[2] - a[2]) * ab[2]) / ((ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2) || 1))); return a.map((x, j) => x + ab[j] * t); };
  const nearestOn = (p, o) => { let best = null, bd = Infinity;
    let br = o.r ?? 0;
    if (o.line) for (let i = 1; i < o.line.length; i++) { const q = segPt(p, o.line[i - 1], o.line[i]), d = L(sub(p, q)); if (d < bd) { bd = d; best = q; if (o.radii) br = Math.max(o.radii[i - 1], o.radii[i]); } }
    else for (const q of o.points) { const d = L(sub(p, q)); if (d < bd) { bd = d; best = q; } }
    return [best, bd, br]; };
  // a surface obstacle ({mesh}): its vertices and triangle centres, each with an outward normal (the face normal turned away from the obstacle's vertices within
  // 3 mm), and the distance taken along that normal, so a point inside counts as negative
  for (const o of obstacles) if (o.mesh && !o.samples) { const P = o.mesh.positions, I = o.mesh.indices, V = []; for (let i = 0; i < P.length; i += 3) V.push([P[i], P[i + 1], P[i + 2]]);
    o.samples = []; for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [V[I[t]], V[I[t + 1]], V[I[t + 2]]], e1 = sub(b, a), e2 = sub(c, a);
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const nl = L(n); if (nl < 1e-12) continue; n = n.map(x => x / nl);
      const m = [0, 1, 2].map(j => (a[j] + b[j] + c[j]) / 3), near = V.filter(q => L(sub(q, m)) < .003), cen = [0, 1, 2].map(j => near.reduce((s, q) => s + q[j], 0) / near.length);
      if ((m[0] - cen[0]) * n[0] + (m[1] - cen[1]) * n[1] + (m[2] - cen[2]) * n[2] < 0) n = n.map(x => -x);
      for (const q of [a, b, c, m]) o.samples.push([q, n]); } }
  const signed = (p, o) => { let best = null, bd = Infinity; for (const [q, n] of o.samples) { const d = L(sub(p, q)); if (d < bd) { bd = d; best = [q, n]; } }
    const [q, n] = best; return [n, (p[0] - q[0]) * n[0] + (p[1] - q[1]) * n[1] + (p[2] - q[2]) * n[2]]; };
  for (let round = 0; round < rounds; round++) {
    for (let i = 0; i < dense.length; i++) { if (!free[i]) continue; const p = dense[i], need = r(arc[i] / total) + gap;
      for (const o of obstacles) {
        if (o.samples) { const [n, d] = signed(p, o); if (d < need) for (let j = 0; j < 3; j++) p[j] += n[j] * (need - d) * free[i]; continue; }
        const [q, d, ro] = nearestOn(p, o); if (d < need + ro && d > 1e-9) { const k = (need + ro - d) * free[i]; const u = sub(p, q).map(x => x / d); for (let j = 0; j < 3; j++) p[j] += u[j] * k; } } }
    for (let pass = 0; pass < 2; pass++) { const prev = dense.map(p => [...p]); for (let i = 1; i < dense.length; i++) if (free[i]) for (let j = 0; j < 3; j++) dense[i][j] = prev[i][j] + .5 * free[i] * ((prev[i - 1][j] + (prev[i + 1] ?? prev[i])[j]) / 2 - prev[i][j]); }
  }
  let worst = Infinity; for (let i = 0; i < dense.length; i++) if (free[i]) for (const o of obstacles) { const [, d, ro] = o.samples ? [0, signed(dense[i], o)[1], 0] : nearestOn(dense[i], o); worst = Math.min(worst, d - ro - r(arc[i] / total)); }
  return {points: dense, clearance: worst};
}
