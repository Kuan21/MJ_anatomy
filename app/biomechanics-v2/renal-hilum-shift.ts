// Renal hilum order (AB-01). In the source meshes each renal vein runs in front of the renal artery near the midline but turns backward about 20 mm from it and enters the hilum behind the
// artery, level with the renal pelvis; at the hilum the order from front to back is renal vein, renal artery, renal pelvis (Gray's Anatomy 1918; OpenStax Anatomy and Physiology: please verify).
// The meshes are single surfaces without rings, so the vessels are moved at load time, never in the source data: the vein system forward, the artery system backward, the top of the ureter
// (renal pelvis) a little backward. Every vertex follows a smooth field of its lateral distance from the midline u and its height y: zero near the midline (the vein joins the inferior vena cava,
// the artery leaves the aorta, both unchanged), a long ramp to the full value at the hilum, held across the hilum and faded to zero inside the renal sinus, so the intrarenal branches and the
// kidney stay where they are; the same field is faded out above and below the hilum, so tributaries and branches (suprarenal and gonadal veins, suprarenal and ureteric arteries) follow
// near their junction and keep their far ends. Every step is a smootherstep, so the field has no kink. Values come from scripts/measure-renal-hilum.mjs (docs/renal-hilum-shift.md).
// The shift also fades out with the depth inside the kidney (grid sampled from the kidney meshes by scripts/derive-renal-hilum-depth.mjs, renal-hilum-depth.json), so the
// intrarenal branches and the part of the ureter inside the kidney stay inside it and are never pushed out through the kidney surface. Near and inside each kidney the
// shift is then evened out across each vessel (evenCrossSection), so the depth fade and the caps no longer squeeze a thin vessel flat or into a spike.
// Pure functions, no imports other than the depth grid, so scripts/test-renal-hilum-shift.mjs runs the same code as the viewer. Units: millimetres in the field, metres in the position arrays.
import DEPTH from './renal-hilum-depth.json';
export type Side = 'Left' | 'Right';
export type Role = 'vein' | 'artery' | 'pelvis';
export interface Field {
  /** lateral distance from the midline (mm): field 0 up to ramp[0], full from ramp[1] to fall[0], 0 from fall[1] */ ramp: [number, number]; fall: [number, number];
  /** forward (+z) shift at full value, mm (negative: backward) */ dz: number;
}
export interface HilumSpec {
  /** height of the hilum (mm) and the half heights: full within inner, none from outer */ y: number; inner: number; outer: number;
  /** field of each role */ role: Record<Role, Field>;
}
export const SPEC: Record<Side, HilumSpec> = {
  Left: {y: 1118, inner: 22, outer: 46, role: {
    vein: {ramp: [18, 30], fall: [38, 52], dz: 17},
    artery: {ramp: [16, 32], fall: [38, 50], dz: -11},
    pelvis: {ramp: [20, 32], fall: [44, 56], dz: -6},
  }},
  Right: {y: 1108, inner: 12, outer: 28, role: {
    vein: {ramp: [14, 28], fall: [40, 54], dz: 15},
    artery: {ramp: [18, 32], fall: [38, 50], dz: -4},
    pelvis: {ramp: [20, 32], fall: [44, 56], dz: -6},
  }},
};
/** Pelvis role: only the upper end of the ureter moves; full from PELVIS_Y[1] up, none below PELVIS_Y[0] (mm). */
export const PELVIS_Y: [number, number] = [1062, 1085];
/** Parts of each side by role (vessel-end pieces `<id>-END` follow their vessel). The female model has its own ureters (HRAF-…). */
export const PARTS: Record<Side, Record<Role, string[]>> = {
  Left: {
    // renal vein (extrarenal trunk, hilum and intrarenal part); tributaries: left suprarenal vein, inferior phrenic vein (the left testicular vein joins 13–18 mm from the midline, where the field is zero)
    vein: ['FJ3477', 'FJ3478', 'FJ3480', 'FJ3447'],
    // renal artery and its trunk, anterior and posterior divisions, segmental branches; branches near the hilum: inferior suprarenal artery, ureteric branch
    artery: ['FJ2046', 'FJ3476', 'FJ3458', 'FJ3459', 'FJ3460', 'FJ3461', 'FJ3462', 'FJ3463', 'FJ3473', 'FJ3474', 'FJ3475', 'FJ2049', 'FJ2052', 'FJ2053', 'FJ2054', 'FJ3467', 'FJ3481'],
    pelvis: ['FJ3144', 'HRAF-Left-ureter'],
  },
  Right: {
    vein: ['FJ3577', 'FJ3578'],
    artery: ['FJ2038', 'FJ3576', 'FJ3558', 'FJ3559', 'FJ3560', 'FJ3561', 'FJ3562', 'FJ3563', 'FJ3573', 'FJ3574', 'FJ3575', 'FJ2042', 'FJ2043', 'FJ2045', 'FJ3584', 'FJ3581', 'FJ3582'],
    pelvis: ['FJ3146', 'HRAF-Right-ureter'],
  },
};
/**
 * Branches that leave the hilum region: `up` [full, none] (mm): full field up to the junction height, none from the height where the branch reaches its organ (suprarenal vessels into the
 * adrenal gland); `blend` [lo, hi]: the ureteric arteries take the artery field at their origin (y >= hi) and the pelvis field along the ureter (y <= lo), so they stay on both.
 * Junction and contact heights from scripts/measure-renal-hilum.mjs --junctions.
 */
export const BRANCH: Record<string, {up?: [number, number]; blend?: [number, number]}> = {
  FJ3480: {up: [1121, 1138]}, // left suprarenal vein: joins the renal vein at y 1116–1121, enters the adrenal gland from 1140
  FJ3447: {up: [1113, 1126]}, // inferior phrenic vein: joins the left renal vein at y 1112–1113, 18–19 mm from the midline, then runs up to the diaphragm
  FJ3467: {up: [1122, 1139]}, // left inferior suprarenal artery: arises at 1118–1122, on the adrenal gland from 1141
  FJ3584: {up: [1110, 1124]}, // right inferior suprarenal artery: arises at 1108–1126, on the adrenal gland from 1124
  FJ3481: {blend: [1100, 1115]}, // ureteric branch (left): arises at 1115–1117, on the ureter up to 1103
  FJ3581: {blend: [1090, 1104]}, // ureteric branch (right): arises at 1102–1107, on the ureter up to 1099
  FJ3582: {blend: [1090, 1104]}, // second right ureteric branch, from FJ3581 and on the ureter (1061–1095)
};
export const smoother = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * x * (x * (x * 6 - 15) + 10); };
/** Weight (0–1) of a field at lateral distance u (mm). */
export const lateral = (s: Field, u: number) => u <= s.ramp[0] ? 0 : u < s.ramp[1] ? smoother((u - s.ramp[0]) / (s.ramp[1] - s.ramp[0])) : u <= s.fall[0] ? 1 : 1 - smoother((u - s.fall[0]) / (s.fall[1] - s.fall[0]));
/** Weight (0–1) of the field at height y (mm). */
export const vertical = (s: HilumSpec, y: number) => 1 - smoother((Math.abs(y - s.y) - s.inner) / (s.outer - s.inner));
/** Depth (mm) over which the shift fades out inside the kidney: full at the surface, none from this depth on. */
export const DEPTH_FADE = 12;
interface Grid {origin: number[]; dims: number[]; data: Uint8Array}
const GRID = {} as Record<Side, Grid>;
const decode = (b64: string) => { const bin = typeof atob === 'function' ? atob(b64) : ''; const out = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i); return out; };
for (const side of ['Left', 'Right'] as Side[]) { const g = (DEPTH as unknown as Record<Side, {origin: number[]; dims: number[]; depth: string}>)[side]; GRID[side] = {origin: g.origin, dims: g.dims, data: decode(g.depth)}; }
/** Depth (mm) of the point inside the kidney of this side (0 outside it or outside the sampled box); trilinear between the grid points. */
export function depthAt(side: Side, x: number, y: number, z: number): number {
  const g = GRID[side], st = (DEPTH as unknown as {step: number}).step, [nx, ny, nz] = g.dims;
  const fx = (x - g.origin[0]) / st, fy = (y - g.origin[1]) / st, fz = (z - g.origin[2]) / st;
  if (fx < 0 || fy < 0 || fz < 0 || fx > nx - 1 || fy > ny - 1 || fz > nz - 1) return 0;
  const i = Math.min(nx - 2, Math.floor(fx)), j = Math.min(ny - 2, Math.floor(fy)), k = Math.min(nz - 2, Math.floor(fz)), a = fx - i, b = fy - j, c = fz - k;
  const at = (di: number, dj: number, dk: number) => g.data[(i + di) + nx * ((j + dj) + ny * (k + dk))] / 10;
  return (1 - c) * ((1 - b) * ((1 - a) * at(0, 0, 0) + a * at(1, 0, 0)) + b * ((1 - a) * at(0, 1, 0) + a * at(1, 1, 0))) + c * ((1 - b) * ((1 - a) * at(0, 0, 1) + a * at(1, 0, 1)) + b * ((1 - a) * at(0, 1, 1) + a * at(1, 1, 1)));
}
/** Forward shift (mm) of the point (x, y, z in mm) for a part of the given side and role, without branch rules. x is the atlas x (left positive). */
export function fieldAt(side: Side, role: Role, x: number, y: number, z: number): number {
  const s = SPEC[side], u = side === 'Left' ? x : -x;
  const f = s.role[role]; let w = lateral(f, u) * vertical(s, y) * (1 - smoother(depthAt(side, x, y, z) / DEPTH_FADE));
  if (role === 'pelvis') w *= smoother((y - PELVIS_Y[0]) / (PELVIS_Y[1] - PELVIS_Y[0]));
  return f.dz * w;
}
/** Forward shift (mm) of the point for the part `id` (branch rules applied). */
export function shiftAt(id: string, side: Side, role: Role, x: number, y: number, z: number): number {
  const b = BRANCH[id.endsWith('-END') ? id.slice(0, -4) : id];
  if (b?.blend) { const a = smoother((y - b.blend[0]) / (b.blend[1] - b.blend[0])); return a * fieldAt(side, 'artery', x, y, z) + (1 - a) * fieldAt(side, 'pelvis', x, y, z); }
  const v = fieldAt(side, role, x, y, z);
  return b?.up ? v * (1 - smoother((y - b.up[0]) / (b.up[1] - b.up[0]))) : v;
}
/** Side and role of a part, or null. */
export function roleOf(id: string): {side: Side; role: Role} | null {
  const base = id.endsWith('-END') ? id.slice(0, -4) : id;
  for (const side of ['Left', 'Right'] as Side[]) for (const role of ['vein', 'artery', 'pelvis'] as Role[]) if (PARTS[side][role].includes(base)) return {side, role};
  return null;
}
export const isHilumPart = (id: string) => roleOf(id) !== null;
/**
 * The trunks of the renal arteries (scripts/patch-renal-artery-trunks.mjs) are round tubes built in place, with the hilum shift already applied to each ring as a whole (a field applied vertex by
 * vertex would shear a thin round tube), so the load-time shift leaves them alone. They stay renal artery parts for every other purpose (role, tests, end pieces).
 * Their vertices come in rings of BAKED_RING_SIDES vertices, from the aorta to the hilum, followed by one centre vertex for each closed end.
 */
export const BAKED = ['FJ2046', 'FJ3476', 'FJ2038', 'FJ3576'];
export const BAKED_RING_SIDES = 10;
/** Moves the vertices of a part in place (metres). Returns true when the part is one of the hilum parts. */
export function shiftHilumPart(id: string, positions: Float32Array): boolean {
  const r = roleOf(id); if (!r) return false;
  if (BAKED.includes(id.endsWith('-END') ? id.slice(0, -4) : id)) return true;
  // vertices inside a kidney that would be carried out through its surface stop 0.5 mm short of it, and their neighbours are eased towards them (at most 2.5 mm of shift
  // per mm along the mesh), caps from scripts/derive-renal-hilum-depth.mjs
  const capList = (DEPTH as unknown as {caps: Record<string, number[]>}).caps[id], cap = new Map<number, number>();
  if (capList) for (let k = 0; k < capList.length; k += 2) cap.set(capList[k], capList[k + 1] / 10);
  const n = positions.length / 3, d = new Float32Array(n), inKidney = new Float32Array(n);
  for (let v = 0; v < n; v++) {
    const x = positions[v * 3] * 1e3, y = positions[v * 3 + 1] * 1e3, z = positions[v * 3 + 2] * 1e3;
    let s = shiftAt(id, r.side, r.role, x, y, z);
    const c = cap.get(v); if (c !== undefined && Math.abs(s) > c) { s = Math.sign(s) * c; inKidney[v] = 1; }
    else inKidney[v] = smoother(depthAt(r.side, x, y, z) / IN_KIDNEY);
    d[v] = s;
  }
  const opt = EVEN_OPT[r.side], out = EVEN_SIDES.includes(r.side) && (!opt.roles || opt.roles.includes(r.role)) ? evenCrossSection(positions, d, inKidney, opt) : d;
  for (let v = 0; v < n; v++) positions[v * 3 + 2] += out[v] * 1e-3;
  return true;
}
/** Radius (mm) over which the shift is evened out across a vessel near and inside the kidney: wider than the thin vessels of the renal sinus. */
export const EVEN_R = 4.5;
/** Depth (mm) inside the kidney at which a vertex counts fully as inside it (capped vertices count fully). */
export const IN_KIDNEY = 2;
/**
 * Sides where the shift is evened out, and how. On the right the kidney reaches close to the midline, so the renal vein is held by the kidney surface (caps) from 32 mm on
 * and a thin vein branch above the hilum was squeezed into a spike: there the smallest shift is taken over a ball of EVEN_R. On the left the same ball lowers the renal vein
 * where it enters the kidney (40–44 mm from the midline) until it lies behind the artery, so on the left the smallest shift is taken only over a thin column in front of
 * and behind each vertex (`column`, mm across): the front and back walls of a vessel get the same shift, while the shift along the vessel, and so the order at the hilum,
 * stays as it is (scripts/test-renal-hilum-shift.mjs checks both).
 */
export const EVEN_SIDES: Side[] = ['Right', 'Left'];
export interface EvenOpt {
  /** radius (mm) of the neighbourhood for the smallest shift and for the mean */ r: number;
  /** if set, the smallest shift is taken only over neighbours within this distance (mm) across, measured in the horizontal plane (front and back walls) */ column?: number;
  /** roles evened out (all when not set) */ roles?: Role[];
}
/** Left: with the column the mean of the neighbours could exceed a vertex's own shift, so there it is also held to that shift (never more than the plain field).
 * The renal vein is left as it is (evening it makes a step where it enters the kidney; its slight squeeze lies 23–25 mm from the midline, outside the kidney). */
export const EVEN_OPT: Record<Side, EvenOpt> = {Right: {r: EVEN_R}, Left: {r: 3, column: 1.2, roles: ['artery', 'pelvis']}};
/**
 * The depth fade and the caps can give the front and the back wall of a thin vessel near the renal sinus different shifts, which squeezes it flat or into a spike.
 * Each vertex first takes the smallest shift of its neighbours (within opt.r, or within the column in front of and behind it), so both walls of a thin vessel get the
 * same value, then the mean of those values within opt.r (no step). The result is blended in by how much the neighbourhood lies inside the kidney (inKidney, 0–1), so
 * away from the kidney the shift is unchanged. Both steps only lower the shift, so the caps and the zero zones stay as they are. Within a part every shift has the same
 * sign (forward or backward).
 */
export function evenCrossSection(positions: Float32Array, d: Float32Array, inKidney: Float32Array, opt: EvenOpt = {r: EVEN_R}): Float32Array {
  const n = d.length; let any = false; for (let v = 0; v < n; v++) if (d[v] !== 0) { any = true; break; }
  if (!any) return d;
  const R = opt.r * 1e-3, cells = new Map<string, number[]>(), cellOf = (v: number) => [Math.floor(positions[v * 3] / R), Math.floor(positions[v * 3 + 1] / R), Math.floor(positions[v * 3 + 2] / R)];
  for (let v = 0; v < n; v++) { const k = cellOf(v).join(','); const a = cells.get(k); if (a) a.push(v); else cells.set(k, [v]); }
  const near = (v: number, f: (w: number) => void) => {
    const [cx, cy, cz] = cellOf(v);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (let c = -1; c <= 1; c++) for (const w of cells.get(`${cx + a},${cy + b},${cz + c}`) ?? []) {
      if (Math.hypot(positions[v * 3] - positions[w * 3], positions[v * 3 + 1] - positions[w * 3 + 1], positions[v * 3 + 2] - positions[w * 3 + 2]) <= R) f(w);
    }
  };
  const low = new Float32Array(n), out = new Float32Array(n);
  const C = (opt.column ?? 0) * 1e-3;
  for (let v = 0; v < n; v++) { let m = Math.abs(d[v]); near(v, w => { if (C && Math.hypot(positions[v * 3] - positions[w * 3], positions[v * 3 + 1] - positions[w * 3 + 1]) > C) return; m = Math.min(m, Math.abs(d[w])); }); low[v] = m; }
  for (let v = 0; v < n; v++) {
    if (d[v] === 0) continue;
    let s = 0, k = 0, b = 0; near(v, w => { s += low[w]; k++; b = Math.max(b, inKidney[w]); });
    out[v] = (1 - b) * d[v] + b * Math.sign(d[v]) * (opt.column ? Math.min(Math.abs(d[v]), s / k) : s / k);
  }
  return out;
}
