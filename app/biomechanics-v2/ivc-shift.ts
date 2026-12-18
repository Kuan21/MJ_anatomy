// Inferior vena cava clear of the lumbar vertebral bodies at L2–L3 (right lumbar splanchnic nerves behind the vena cava; user 2026-12-18, option A). In the source mesh the back wall of
// the vena cava lies on the front of the second and third lumbar vertebral bodies (0 mm apart, in places up to 2.6 mm inside them), so the right lumbar splanchnic nerves, which run
// from the sympathetic trunk to the aortic plexus behind the vena cava (public anatomy references; please verify), had no room there.
// The mesh is a single surface without rings, so its back wall is moved forward at load time, never in the source data: every vertex follows a smooth field of its height y and of how far
// back it lies (z): full below the junction of the right renal vein (which joins the back of the vena cava higher up, at about y 1100–1110 mm, and stays where it is) down to above the
// junction of the common iliac veins (below y 1041 mm, also unchanged), faded to zero above (from y 1092 mm, below the renal vein) and below; full on the back wall, none on the front wall, so the vena cava is a little
// flatter from front to back over this stretch and its front, its sides and every tributary junction stay. Every step is a smootherstep, so the field has no kink.
// Values come from wall-to-wall measurements of the gap between the back wall and the vertebral bodies (exact line crossings of the meshes), docs in the pull request.
// Pure functions, no imports, so scripts (scripts/paokao-structures/lumbar-splanchnic.mjs, scripts/test-ivc-shift.mjs) run the same code as the viewer. Units: millimetres in the field, metres in the positions.
/** The lower part of the inferior vena cava (the atlas splits it at about y 1173 mm; the upper part is not moved). */
export const IVC_PARTS = ['FJ3659'];
/** Forward (+z) shift of the back wall at full value, mm. */
export const DZ = 3;
/** Height (mm): zero above Y_TOP[0], full from Y_TOP[1] down to Y_BOTTOM[1], zero below Y_BOTTOM[0]. */
export const Y_TOP: [number, number] = [1092, 1073];
export const Y_BOTTOM: [number, number] = [1042, 1058];
/** Back weight: full at Z_BACK[0] mm and behind, none at Z_BACK[1] mm and in front (the vena cava spans z about 12–29 mm over this stretch). */
export const Z_BACK: [number, number] = [11, 22];
export const smoother = (t: number) => { const x = Math.max(0, Math.min(1, t)); return x * x * x * (x * (x * 6 - 15) + 10); };
/** Forward shift (mm) of a point at height y and depth z (mm). */
export function shiftAt(y: number, z: number): number {
  const top = smoother((Y_TOP[0] - y) / (Y_TOP[0] - Y_TOP[1])), bottom = smoother((y - Y_BOTTOM[0]) / (Y_BOTTOM[1] - Y_BOTTOM[0]));
  const back = smoother((Z_BACK[1] - z) / (Z_BACK[1] - Z_BACK[0]));
  return DZ * top * bottom * back;
}
export const isIvcPart = (id: string) => IVC_PARTS.includes(id);
/** Moves the vertices of a part in place (metres). Returns true when the part is the lower inferior vena cava. */
export function shiftIvcPart(id: string, positions: Float32Array): boolean {
  if (!isIvcPart(id)) return false;
  for (let v = 0; v < positions.length; v += 3) positions[v + 2] += shiftAt(positions[v + 1] * 1e3, positions[v + 2] * 1e3) / 1e3;
  return true;
}
