// Cuts an atlas nerve mesh at a measured plane and closes the cut with a flat cap, so the nerve ends where the textbook says it divides instead of running on into the structures
// that now have their own branches (the pudendal nerve of the Z-Anatomy export runs on, below the whole perineum, to a free end in front of the pubic symphysis: in the female the
// posterior labial and dorsal clitoral nerves, in the male the dorsal nerve of the penis, are the terminal branches and each starts at the cut end; use 2026-12-22).
// Each entry: the plane through c (millimetres, left side; the right side is the mirror image) with the unit normal n pointing to the end that is removed, and the point `seed`
// that picks the connected piece of the mesh to cut (the other pieces of the same mesh stay as they are). The surface is clipped exactly on the plane (no vertex is moved),
// the cut loop is closed with a fan whose apex stands out of the plane by `dome` (a flat end would show as a hard disc next to the 0.5 mm tube).
//
// Every triangle of a piece lies on the near side (kept), the far side (dropped) or across the plane (clipped with its edge cut points shared between neighbours); each fan triangle
// takes the cut edge of a clipped triangle the other way round, so the result is a closed surface with the winding of the source. The plane is moved along the axis (at most 1 mm) when
// it would pass within 0.15 mm of a vertex, so no sliver is made.

export const NERVE_TRIMS = {
  // the pudendal nerve ends at the front end of the pudendal canal, on the lateral wall of the ischioanal fossa, where the perineal nerve and the dorsal nerve of the penis or clitoris
  // arise: c is the centre line of the nerve at 0.849 m (about the height of the lower end of the internal pudendal artery, 17 mm behind the posterior border of the perineal membrane), n the direction of the nerve there
  'Pudendal nerve.l.001': {c: [27.5, 848.8, -66.1], n: [-0.08, -0.91, 0.40], seed: [27.5, 848.8, -66.1], dome: 0.4},
};

const mirrorOf = name => name.endsWith('.r.001') ? name.replace('.r.001', '.l.001') : null;

/** The trim of a mesh name in metres (c, n, seed), or null. The right side mirrors the left on x. */
export function trimFor(name) {
  const left = NERVE_TRIMS[name], base = left ?? NERVE_TRIMS[mirrorOf(name)];
  if (!base) return null;
  const m = left ? 1 : -1, mm = v => [v[0] * m / 1000, v[1] / 1000, v[2] / 1000];
  const n = base.n, l = Math.hypot(...n);
  return {c: mm(base.c), n: [n[0] * m / l, n[1] / l, n[2] / l], seed: mm(base.seed), dome: base.dome / 1000};
}

/** Returns {positions, indices} of the cut mesh, or null when this mesh has no trim. */
export function trimNerve(name, positions, indices) {
  const t = trimFor(name); if (!t) return null;
  const nv = positions.length / 3, P = i => [positions[i * 3], positions[i * 3 + 1], positions[i * 3 + 2]];
  const c0 = t.c.slice(), side = i => { const p = P(i); return (p[0] - c0[0]) * t.n[0] + (p[1] - c0[1]) * t.n[1] + (p[2] - c0[2]) * t.n[2]; };
  // connected pieces (vertices welded by position, 0.01 mm), the piece nearest the seed
  const key = new Map(), weld = new Uint32Array(nv); let nw = 0;
  for (let i = 0; i < nv; i++) { const k = `${Math.round(positions[i * 3] * 1e5)},${Math.round(positions[i * 3 + 1] * 1e5)},${Math.round(positions[i * 3 + 2] * 1e5)}`; let v = key.get(k); if (v === undefined) { v = nw++; key.set(k, v); } weld[i] = v; }
  const par = Array.from({length: nw}, (_, i) => i), find = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let k = 0; k < indices.length; k += 3) { const a = find(weld[indices[k]]), b = find(weld[indices[k + 1]]), c = find(weld[indices[k + 2]]); par[b] = a; par[c] = a; }
  let seedRoot = -1, best = 1e9;
  for (let i = 0; i < nv; i++) { const p = P(i), d = Math.hypot(p[0] - t.seed[0], p[1] - t.seed[1], p[2] - t.seed[2]); if (d < best) { best = d; seedRoot = find(weld[i]); } }
  const inPiece = i => find(weld[i]) === seedRoot;
  // a plane through a ring of vertices would give slivers: it is moved along the axis (at most 1 mm, in steps of 0.05 mm) until no vertex of the piece is within 0.15 mm of it
  for (let step = 0; step < 20; step++) {
    let tooClose = false; for (let i = 0; i < nv; i++) if (inPiece(i) && Math.abs(side(i)) < 1.5e-4) { tooClose = true; break; }
    if (!tooClose) break;
    for (let k = 0; k < 3; k++) c0[k] += t.n[k] * 5e-5;
  }
  const pos = Array.from(positions), idx = [], cutAt = new Map(), onPlane = [], boundary = [];
  const cutPoint = (a, b) => {
    const ka = a < b ? `${a},${b}` : `${b},${a}`; if (cutAt.has(ka)) return cutAt.get(ka);
    const sa = side(a), sb = side(b), u = sa / (sa - sb), pa = P(a), pb = P(b), q = [0, 1, 2].map(k => pa[k] + (pb[k] - pa[k]) * u);
    const id = pos.length / 3; pos.push(...q); cutAt.set(ka, id); onPlane.push(id); return id;
  };
  for (let k = 0; k < indices.length; k += 3) {
    const tri = [indices[k], indices[k + 1], indices[k + 2]];
    if (!inPiece(tri[0])) { idx.push(...tri); continue; }
    const s = tri.map(side), out = s.map(v => v > 0), nOut = out.filter(Boolean).length;
    if (nOut === 0) idx.push(...tri);
    else if (nOut === 3) continue;
    else if (nOut === 1) {   // one vertex beyond: the kept part is a quad
      const o = out.indexOf(true), a = tri[o], b = tri[(o + 1) % 3], c = tri[(o + 2) % 3], ab = cutPoint(a, b), ac = cutPoint(a, c);
      idx.push(ab, b, c, ab, c, ac); boundary.push([ac, ab]);
    } else {                   // two beyond: the kept part is one triangle at the near vertex
      const i0 = out.indexOf(false), a = tri[i0], b = tri[(i0 + 1) % 3], c = tri[(i0 + 2) % 3], ab = cutPoint(a, b), ac = cutPoint(a, c);
      idx.push(a, ab, ac); boundary.push([ab, ac]);
    }
  }
  // the cap: a fan from an apex `dome` out of the plane over the cut loop; each fan triangle takes the loop edge the other way round from the clipped triangle that has it, so the
  // surface stays closed with whatever winding the source mesh has
  if (boundary.length < 3) return null;
  const cen = [0, 1, 2].map(k => onPlane.reduce((m, i) => m + pos[i * 3 + k], 0) / onPlane.length), apex = pos.length / 3;
  pos.push(...[0, 1, 2].map(k => cen[k] + t.n[k] * t.dome));
  for (const [p, q] of boundary) idx.push(q, p, apex);
  // compact: drop the vertices no triangle uses any more
  const used = new Uint8Array(pos.length / 3); for (const i of idx) used[i] = 1;
  const remap = new Int32Array(pos.length / 3).fill(-1); let n2 = 0; for (let i = 0; i < used.length; i++) if (used[i]) remap[i] = n2++;
  const outPos = new Float32Array(n2 * 3); for (let i = 0; i < used.length; i++) if (used[i]) { outPos[remap[i] * 3] = pos[i * 3]; outPos[remap[i] * 3 + 1] = pos[i * 3 + 1]; outPos[remap[i] * 3 + 2] = pos[i * 3 + 2]; }
  return {positions: outPos, indices: Uint32Array.from(idx, i => remap[i])};
}
