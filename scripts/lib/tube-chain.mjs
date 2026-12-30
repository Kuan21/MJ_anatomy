// Tubes joined end to end into one tube (see chainTubes); the build turns each joined tube into its own span of the common tube (tubeGeometry in paokao-build.mjs).

/** Join tubes end to end into one tube: each tube's path is sampled densely (about every `step` metres, on the same Catmull-Rom curve the tube builder uses, or on
 *  straight lines between its points for a tube marked `linear`: one that was built with one ring a point, which keeps its shape) and the
 *  paths are joined (the first point of each later tube is dropped: it is the end of the one before), and each tube becomes the span of that common path that is
 *  its own. All of them get `sides`. The tubes keep their own radii (`r`, `round`, `flare`), measured along their own span. */
export function chainTubes(tubes, sides = 12, step = .0004) {
  const all = [], spans = [];
  for (const t of tubes) {
    const P = t.span ? t.pts.slice(t.span[0], t.span[1] + 1) : t.pts, n = P.length;
    // each segment gets points by its own length, so the rings are about evenly spaced along the tube (the radius of a shaped end is measured along it)
    const at = i => P[Math.max(0, Math.min(n - 1, i))], dense = [];
    for (let s = 0; s < n - 1; s++) for (let k = 0, per = Math.max(1, Math.ceil(Math.hypot(...P[s + 1].map((v, a) => v - P[s][a])) / step)); k < per; k++) {
      const u = k / per, p0 = at(s - 1), p1 = at(s), p2 = at(s + 1), p3 = at(s + 2);
      dense.push(t.linear ? [0, 1, 2].map(a => p1[a] + (p2[a] - p1[a]) * u)
        : [0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * u + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * u * u + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * u ** 3)));
    }
    dense.push(P[n - 1]);
    const start = all.length ? all.length - 1 : 0;
    all.push(...(all.length ? dense.slice(1) : dense)); spans.push([start, all.length - 1]);
  }
  tubes.forEach((t, i) => { t.pts = all; t.span = spans[i]; t.sides = sides; delete t.samples; delete t.linear; });
}

/** The points of a tube's own part: its span of a chained path, or all its points. */
export const ownPts = t => t.span ? t.pts.slice(t.span[0], t.span[1] + 1) : t.pts;
