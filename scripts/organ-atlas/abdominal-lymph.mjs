// Abdominal lymph detail package. The lymph trunks of the abdomen that the atlas does not have are built here as schematic (示意) smooth tubes: the cisterna chyli (a sac in front of the
// bodies of L1–L2, right of the abdominal aorta, continuing up into the thoracic duct), the right and left lumbar trunks (from beside the aorta at its bifurcation, L4, up to the lower end of
// the cisterna; the left one passes behind the aorta) and the intestinal trunk (from the front of the aorta at the root of the superior mesenteric artery, round the right side of the aorta,
// into the cisterna). Each control point is placed on the course given by the usual anatomical descriptions and then moved to the nearest place that keeps the tube clear of the aorta,
// inferior vena cava, vertebrae, psoas muscles, diaphragm, renal and iliac vessels (a small search around the point; the smallest clearances are printed in the
// build stats). The lower part of the thoracic duct is the project's model (paokao), cut at y 1.20 m. The aorta and its unpaired branches, the inferior
// vena cava, the iliac arteries and the lumbar vertebrae come from the atlas (BodyParts3D, CC BY 4.0) as context. The lymph node groups have no model (card only).
import {clipPlane} from '../lib/organ-mesh.mjs';
import {tube} from '../lib/nerve-schematics.mjs';
import {surfaceIndex} from '../lib/surface-distance.mjs';

export const id = 'abdominal-lymph';
const mm = v => v / 1000;
const P = (x, y, z) => [mm(x), mm(y), mm(z)];
const CONTEXT = {
  arteries: [['Abdominal aorta', ['FJ1932']], ['Celiac trunk', ['FJ3421']], ['Superior mesenteric artery', ['FJ1928']], ['Inferior mesenteric artery', ['FJ3442']],
    ['Left common iliac artery', ['FJ3464']], ['Right common iliac artery', ['FJ3565']], ['Left external iliac artery', ['FJ3466']], ['Right external iliac artery', ['FJ3567']],
    ['Left internal iliac artery', ['FJ3468']], ['Right internal iliac artery', ['FJ3569']]],
  veins: [['Inferior vena cava', ['FJ3659', 'FJ3441']], ['Left renal vein', ['FJ3477', 'FJ3478']]],
  bone: [['Twelfth thoracic vertebra', ['FJ3156']], ['First lumbar vertebra', ['FJ3157']], ['Second lumbar vertebra', ['FJ3159']], ['Third lumbar vertebra', ['FJ3162']],
    ['Fourth lumbar vertebra', ['FJ3165']], ['Fifth lumbar vertebra', ['FJ3168']]],
};
/** Structures the trunks must not run into (atlas ids). */
const OBSTACLES = ['FJ1932', 'FJ3659', 'FJ3441', 'FJ3477', 'FJ3421', 'FJ1928', 'FJ3442', 'FJ3464', 'FJ3565', 'FJ3465', 'FJ3566', 'FJ3156', 'FJ3157', 'FJ3159', 'FJ3162', 'FJ3165', 'FJ3168',
  'FJ1431', 'FJ1431M', 'FJ3131', 'FJ2038', 'FJ2046', 'FJ3476', 'FJ3493'];
const R_TRUNK = 1.0, R_CISTERNA = 3.2, R_DUCT = 1.6;   // mm

const cat = list => { const positions = [], indices = []; let base = 0; for (const m of list) { positions.push(...m.positions); for (const i of m.indices) indices.push(i + base); base += m.positions.length / 3; } return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)}; };

/** Inside test by ray parity along three directions (two of three votes); meshes that are not closed count as never containing the point. */
export function insideOf(m) {
  const T = m.indices, X = m.positions, DIRS = [[.577, .577, .577], [-.7, .1, .707], [.1, -.99, .1]];
  const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (let i = 0; i < X.length; i++) { lo[i % 3] = Math.min(lo[i % 3], X[i]); hi[i % 3] = Math.max(hi[i % 3], X[i]); }
  return p => {
    if (p.some((v, k) => v < lo[k] || v > hi[k])) return false;
    let votes = 0;
    for (const d of DIRS) {
      let n = 0;
      for (let t = 0; t < T.length; t += 3) {
        const a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3, e1 = [X[b] - X[a], X[b + 1] - X[a + 1], X[b + 2] - X[a + 2]], e2 = [X[c] - X[a], X[c + 1] - X[a + 1], X[c + 2] - X[a + 2]];
        const h = [d[1] * e2[2] - d[2] * e2[1], d[2] * e2[0] - d[0] * e2[2], d[0] * e2[1] - d[1] * e2[0]], det = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(det) < 1e-14) continue;
        const f = 1 / det, s = [p[0] - X[a], p[1] - X[a + 1], p[2] - X[a + 2]], u = f * (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]); if (u < 0 || u > 1) continue;
        const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], v = f * (d[0] * q[0] + d[1] * q[1] + d[2] * q[2]); if (v < 0 || u + v > 1) continue;
        if (f * (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) > 0) n++;
      }
      if (n % 2) votes++;
    }
    return votes >= 2;
  };
}

export async function build({atlasPart, paokaoPart, writer}) {
  const obstacles = OBSTACLES.map(id => { const m = atlasPart(id); return {id, ix: surfaceIndex(m.positions, m.indices), inside: insideOf(m)}; });
  /** Clearance (mm) of a point: distance to the nearest obstacle surface, negative inside one. */
  const clearance = p => { let best = Infinity; for (const o of obstacles) { const d = o.ix.distance(p, .02) * 1000; if (o.inside(p)) return -(Number.isFinite(d) ? d : 20); best = Math.min(best, d); } return best; };
  /** The point nearest to the target (in the plane y = const) whose clearance is at least `need` mm (search ±`win` mm in x and z, 0.5 mm steps). */
  const place = (target, need, win = 8) => {
    let best = null, bc = Infinity;
    for (let dx = -win; dx <= win; dx += .5) for (let dz = -win; dz <= win; dz += .5) {
      const cost = dx * dx + dz * dz; if (cost >= bc) continue;
      const p = [target[0] + mm(dx), target[1], target[2] + mm(dz)]; if (clearance(p) >= need) { best = p; bc = cost; }
    }
    if (!best) throw new Error(`no clear place within ${win} mm of ${target.map(v => (v * 1000).toFixed(1))}`);
    return best;
  };
  /** The point near the target (plane y = const, ±`win` mm) with the largest clearance, less 0.15 mm per mm of distance from the target. */
  const placeMax = (target, win = 8) => {
    let best = null, bs = -Infinity;
    for (let dx = -win; dx <= win; dx += .5) for (let dz = -win; dz <= win; dz += .5) {
      const p = [target[0] + mm(dx), target[1], target[2] + mm(dz)], c = clearance(p), score = Math.min(c, 4) - .15 * Math.hypot(dx, dz); if (score > bs) { bs = score; best = p; }
    }
    return best;
  };
  /** Free distance (mm) from point c along unit direction d before coming within `gap` mm of a neighbouring surface (0.1 mm steps, at most `max`). */
  const free = (c, d, max, gap = .35) => { let s = 0; while (s < max) { const q = [c[0] + mm(d[0] * (s + .1)), c[1] + mm(d[1] * (s + .1)), c[2] + mm(d[2] * (s + .1))]; const cl = clearance(q); if (cl < gap) break; s += .1; } return s; };
  /** A closed sac along a Catmull-Rom centre line; ring radius per direction = min(plan(t), free space), smoothed around the ring and along the sac, then clamped again. */
  const sac = (points, plan, samples = 40, sides = 20) => {
    const n = points.length, at = i => points[Math.max(0, Math.min(n - 1, i))], path = [];
    for (let s = 0; s < n - 1; s++) for (let k = 0; k < samples / (n - 1); k++) { const t = k / (samples / (n - 1)), p0 = at(s - 1), p1 = at(s), p2 = at(s + 1), p3 = at(s + 2);
      path.push([0, 1, 2].map(a => .5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t * t + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t ** 3))); }
    path.push(points[n - 1]);
    const norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    let prev = null; const frames = path.map((p, i) => { const a = path[Math.max(0, i - 1)], b = path[Math.min(path.length - 1, i + 1)], tan = norm(b.map((v, k) => v - a[k]));
      let up = prev ?? [0, 0, 1]; const side = norm(cr(tan, up)); up = norm(cr(side, tan)); prev = up; return {side, up}; });
    const dirs = (i, j) => { const ang = j / sides * Math.PI * 2, f = frames[i]; return [0, 1, 2].map(k => f.side[k] * Math.cos(ang) + f.up[k] * Math.sin(ang)); };
    const lim = path.map((p, i) => Array.from({length: sides}, (_, j) => (i === 0 ? R_DUCT : free(p, dirs(i, j), plan(i / (path.length - 1)) + .5))));
    let r = lim.map((row, i) => row.map(v => Math.min(v, plan(i / (path.length - 1)))));
    for (let pass = 0; pass < 3; pass++) r = r.map((row, i) => row.map((v, j) => { const nb = [row[(j + 1) % sides], row[(j + sides - 1) % sides], (r[i - 1] ?? row)[j], (r[i + 1] ?? row)[j]]; return Math.min(lim[i][j], plan(i / (path.length - 1)), (2 * v + nb.reduce((a, b) => a + b, 0)) / 6); }));
    r[0] = r[0].map(() => R_DUCT);
    const positions = [], indices = [];
    path.forEach((p, i) => { for (let j = 0; j < sides; j++) { const d = dirs(i, j), rr = Math.max(.3, r[i][j]); positions.push(p[0] + mm(d[0] * rr), p[1] + mm(d[1] * rr), p[2] + mm(d[2] * rr)); } });
    for (let i = 0; i < path.length - 1; i++) for (let j = 0; j < sides; j++) { const a = i * sides + j, b = i * sides + (j + 1) % sides, c = (i + 1) * sides + j, d = (i + 1) * sides + (j + 1) % sides; indices.push(a, c, b, b, c, d); }
    for (const [ring, flip] of [[0, false], [path.length - 1, true]]) { const centre = positions.length / 3; positions.push(...path[ring]); for (let j = 0; j < sides; j++) { const a = ring * sides + j, b = ring * sides + (j + 1) % sides; indices.push(...(flip ? [centre, a, b] : [centre, b, a])); } }
    const flat = r.flat(); return {positions: new Float32Array(positions), indices: new Uint32Array(indices), radii: [+Math.min(...flat).toFixed(2), +Math.max(...flat).toFixed(2)]};
  };
  const stats = {};
  const report = (name, pts, r) => { stats[name] = {points: pts.map(p => p.map(v => +(v * 1000).toFixed(1))), minClearanceMm: +Math.min(...pts.map(clearance)).toFixed(2), radiusMm: r}; };

  // ---- thoracic duct (lower part): its lowest ring is the top of the cisterna chyli
  const duct = paokaoPart('Thoracic duct'), dv = []; for (let i = 0; i < duct.positions.length; i += 3) dv.push([duct.positions[i], duct.positions[i + 1], duct.positions[i + 2]]);
  const yLow = Math.min(...dv.map(p => p[1])), ring = dv.filter(p => p[1] < yLow + .002), top = [0, 1, 2].map(k => ring.reduce((t, p) => t + p[k], 0) / ring.length);
  const ductLow = clipPlane(duct.positions, duct.indices, [0, 1, 0], 1.20);
  writer.addMesh('Thoracic duct', ductLow.positions, ductLow.indices, {});

  // ---- cisterna chyli: from the lower end of the thoracic duct down to the level of the disc between L2 and L3, in the narrow space between the front of the vertebral bodies and
  // the back of the aorta (right part). The space is only a few millimetres deep here, so the sac is shaped to it: along a smooth centre line each ring is pushed out to at most the
  // planned radius and at most up to 0.35 mm short of the nearest neighbouring surface in that direction (so it is flattened from front to back, as the sac is in the body).
  const centres = [1080, 1074, 1068, 1062, 1056].map((y, i) => placeMax(P(2 - i * .3, y, 15.5), 6));
  const cis = [top, ...centres];
  const cisMesh = sac(cis, t => R_DUCT + (R_CISTERNA - R_DUCT) * Math.sin(Math.PI / 2 * Math.min(1, t / .3)) * (t > .8 ? .55 + .45 * Math.cos(Math.PI / 2 * (t - .8) / .2) : 1), 44, 20);
  writer.addMesh('Cisterna chyli', cisMesh.positions, cisMesh.indices, {}); report('Cisterna chyli', centres, R_CISTERNA); stats['Cisterna chyli'].ringRadiiMm = cisMesh.radii;
  const cisLow = cis[cis.length - 1], into = (p, dy) => [p[0], p[1] + mm(dy), p[2]];

  // ---- lumbar trunks: from the lateral aortic (lumbar) nodes beside the aorta at its bifurcation (L4) up to the lower end of the cisterna
  const right = [...[[-9, 1030, 9], [-8, 1042, 10], [-7, 1050, 11]].map(([x, y, z]) => place(P(x, y, z), R_TRUNK + .6)), into(cisLow, 1.5)];
  const left = [...[[19, 1030, 12], [17, 1040, 12], [12, 1047, 11], [3, 1051, 11]].map(([x, y, z]) => place(P(x, y, z), R_TRUNK + .6)), into(cisLow, 1.5)];
  for (const [name, pts] of [['Right lumbar trunk', right], ['Left lumbar trunk', left]]) { const m = tube(pts, mm(R_TRUNK), mm(R_TRUNK), 12 * (pts.length - 1), 10); writer.addMesh(name, m.positions, m.indices, {}); report(name, pts.slice(0, -1), R_TRUNK); }

  // ---- intestinal trunk: from the pre-aortic nodes at the root of the superior mesenteric artery, round the right side of the aorta, into the front of the cisterna
  const gut = [...[[-1, 1122, 26], [-3, 1104, 21], [-4, 1090, 17]].map(([x, y, z]) => place(P(x, y, z), R_TRUNK + .6)), into(cis[1], 3)];
  { const m = tube(gut, mm(R_TRUNK), mm(R_TRUNK), 12 * (gut.length - 1), 10); writer.addMesh('Intestinal trunk', m.positions, m.indices, {}); report('Intestinal trunk', gut.slice(0, -1), R_TRUNK); }

  // ---- context
  const band = (m, hiY = 1.22, loY = .95) => { const up = clipPlane(m.positions, m.indices, [0, 1, 0], hiY); return clipPlane(up.positions, up.indices, [0, -1, 0], -loY); };
  for (const list of Object.values(CONTEXT)) for (const [name, ids] of list) { const m = band(cat(ids.map(atlasPart))); writer.addMesh(name, m.positions, m.indices, {}); }
  return {stats};
}
