// Inferior vena cava clear of the lumbar vertebral bodies at L1–L3 (right lumbar splanchnic nerves behind the vena cava; user 2026-12-18 and 2026-12-19, option A). In the source mesh the
// back wall of the vena cava lies on the front of the first to third lumbar vertebral bodies (0 mm apart, in places up to 2.6 mm inside them), so the right lumbar splanchnic nerves,
// which run from the sympathetic trunk to the aortic plexus behind the vena cava (public anatomy references; please verify), had no room there.
// The mesh is a single surface without rings, so its back wall is moved forward at load time, never in the source data: every vertex follows a smooth field of its height y and of how far
// back it lies (z): full from the first lumbar vertebra (y 1128 mm) down to the third (y 1058 mm), faded to zero above (by y 1150 mm, well below the upper part of the vena cava) and
// below (by y 1042 mm, above the junction of the common iliac veins, which stays); full on the back wall, none on the front wall, so the vena cava is a little flatter from front to
// back over this stretch and its front and sides stay. The right renal vein and the right suprarenal vein join the moved stretch: near the vena cava they move with the same field, so
// their junctions stay closed, and the shift fades out along each vein away from the vena cava (X_FADE), before the kidney and the suprarenal gland. Every step is a smootherstep,
// so the field has no kink.
// Values come from wall-to-wall measurements of the gap between the back wall and the vertebral bodies (exact line crossings of the meshes), docs in the pull request.
// Pure functions, no imports, so scripts (scripts/paokao-structures/lumbar-splanchnic.mjs, scripts/test-ivc-shift.mjs) run the same code as the viewer. Units: millimetres in the field, metres in the positions.
/** The lower part of the inferior vena cava (the atlas splits it at about y 1173 mm; the upper part is not moved). */
export const IVC_PARTS = ['FJ3659'];
/** Veins that join the moved stretch: they move with it near the vena cava (the same field), fading out away from it (X_FADE), so each junction stays closed. */
export const TRIBUTARY_PARTS = ['FJ3577', 'FJ3578', 'FJ3580'];   // right renal vein (two pieces), right suprarenal vein
/** Forward (+z) shift of the back wall at full value, mm. */
export const DZ = 3;
/** Height (mm): zero above Y_TOP[0], full from Y_TOP[1] down to Y_BOTTOM[1], zero below Y_BOTTOM[0]. */
export const Y_TOP: [number, number] = [1172, 1130];
export const Y_BOTTOM: [number, number] = [1042, 1062];
/** Back weight: full at Z_BACK[0] mm and behind, none at Z_BACK[1] mm and in front (the vena cava spans z about 8–30 mm over this stretch). */
export const Z_BACK: [number, number] = [11, 22];
/** Tributaries only, side (x, mm): full from X_FADE[0] towards the midline (the right edge of the vena cava lies at about x −24 mm), none from X_FADE[1] outwards. */
export const X_FADE: [number, number] = [-26, -40];
export const smoother = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * x * (x * (x * 6 - 15) + 10); };
/** Forward shift (mm) of a point of the vena cava at height y and depth z (mm). */
export function shiftAt(y: number, z: number): number {
  const top = smoother((Y_TOP[0] - y) / (Y_TOP[0] - Y_TOP[1])), bottom = smoother((y - Y_BOTTOM[0]) / (Y_BOTTOM[1] - Y_BOTTOM[0]));
  const back = smoother((Z_BACK[1] - z) / (Z_BACK[1] - Z_BACK[0]));
  return DZ * top * bottom * back;
}
/** Forward shift (mm) of a point of a tributary at (x, y, z) (mm). */
export function tributaryShiftAt(x: number, y: number, z: number): number {
  return shiftAt(y, z) * smoother((x - X_FADE[1]) / (X_FADE[0] - X_FADE[1]));
}
// the end pieces of the vessel-ends stream (id + '-END') belong to their vessel and move with it
const base = (id: string) => id.endsWith('-END') ? id.slice(0, -4) : id;
export const isIvcPart = (id: string) => IVC_PARTS.includes(base(id)) || TRIBUTARY_PARTS.includes(base(id));
/** Moves the vertices of a part in place (metres). Returns true when the part is the lower inferior vena cava or one of its moved tributaries. */
export function shiftIvcPart(id: string, positions: Float32Array): boolean {
  const ivc = IVC_PARTS.includes(base(id));
  if (!ivc && !TRIBUTARY_PARTS.includes(base(id))) return false;
  for (let v = 0; v < positions.length; v += 3) {
    const x = positions[v] * 1e3, y = positions[v + 1] * 1e3, z = positions[v + 2] * 1e3;
    positions[v + 2] += (ivc ? shiftAt(y, z) : tributaryShiftAt(x, y, z)) / 1e3;
  }
  return true;
}
