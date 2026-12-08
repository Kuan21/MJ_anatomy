// The vocal fold, the vestibular fold and the laryngeal ventricle of each side, which BodyParts3D does not have (it has the laryngeal cartilages, the vocal ligament, vocalis and
// thyro-arytenoid, but no lining of the cavity). Each fold is a band with a thickness (schematic), swept front to back along the larynx:
//  - vocal fold: from the vocal process of the arytenoid cartilage to the inner surface of the thyroid cartilage near the angle. Its free edge follows the medial edge of the vocal
//    ligament of this atlas (a little medial to it, so the ligament lies inside the fold), and in front it runs in to the anterior commissure, so the pair is a V from above;
//    laterally it reaches the medial surface of thyro-arytenoid. The section is a rounded triangle with its apex (the free edge) towards the midline: thin
//    at the free edge, deeper below (the conus elasticus slopes down and out from it).
//  - vestibular fold: parallel to the vocal fold and FOLDS.VESTIBULAR.Y above it, from the anterolateral surface of the arytenoid cartilage to the thyroid cartilage near the angle;
//    thicker and softer, and its free edge stands further from the midline than the vocal fold's (the rima vestibuli is wider than the rima glottidis).
//  - laryngeal ventricle: the recess between the two folds, from the opening between their free edges out to thyro-arytenoid, as a thin closed body filling it.
// The distances are measured on this atlas at each section (rays cast sideways from the midline of the larynx onto the vocal ligament, vocalis, thyro-arytenoid and the arytenoid).
// The texts are written for this atlas; positions were checked against public sources (Gray's Anatomy 1918, OpenStax) for position only, and the final check is the user's.
import {add, mul} from '../lib/paokao-util.mjs';

const MM = .001;
/** Midline of the larynx (x, m); front-back range of each fold (z, m); heights (y, m); section (mm): tip = radius of the rounded free edge, tipY = its height above Y;
 *  up / down = height above and below Y at the lateral side; in = how far medial of the measured surface the free edge stands; out = how far the fold reaches into the lateral
 *  surface; front = distance of the vocal fold's free edge from the midline at the anterior commissure; inner = the vestibular fold's free edge from the midline, behind and in front. */
export const FOLDS = {
  X0: -.00065, N: 16,
  VOCAL: {Z: [.0022, .0148], Y: 1.4824, tip: .35, tipY: .2, up: 1.0, down: 2.2, in: .3, out: .25, front: .5},
  VESTIBULAR: {Z: [.0015, .0142], Y: 1.4870, tip: .9, tipY: 0, up: 1.8, down: 1.4, inner: [4.0, 2.0], out: .25},
  VENTRICLE: {Z: [.0035, .0128], gap: .25},
  WALL_Y: 1.4840,
};

const CARDS = {
  'vocal fold': ['聲帶襞', {
    origin: ['The lower pair of folds in the cavity of the larynx, from the vocal process of the arytenoid cartilage forward to the inner surface of the thyroid cartilage near the angle', '喉腔內下方的一對皺襞，由杓狀軟骨聲帶突向前到甲狀軟骨角內面'],
    course: ['Made of the vocal ligament (the thickened upper free edge of the conus elasticus) and vocalis, under thin, tightly bound mucosa that looks pale white; the gap between the two folds is the rima glottidis, the narrowest part of the airway in adults. Tension and position of the folds set the pitch and opening of the voice', '由聲帶韌帶（彈性圓錐增厚的上游離緣）與聲帶肌構成，外覆緊貼的薄黏膜，外觀蒼白；兩側之間的裂隙為聲門裂，是成人呼吸道最窄處。聲帶襞的張力與位置決定音調與聲門開閉'],
    supply: ['The vestibular fold lies above it, separated by the laryngeal ventricle. Recurrent laryngeal nerve (all intrinsic muscles except cricothyroid; sensation below the folds); inferior laryngeal artery', '上方為前庭襞，兩者之間隔著喉室。喉返神經（除環甲肌外的喉內肌，及聲帶以下的感覺）；下喉動脈']}],
  'vestibular fold': ['前庭襞', {
    origin: ['The upper pair of folds in the cavity of the larynx (false vocal cords), from the anterolateral surface of the arytenoid cartilage forward to the thyroid cartilage near the angle, parallel to and above the vocal folds', '喉腔內上方的一對皺襞（假聲帶），由杓狀軟骨前外側面向前到甲狀軟骨角附近，與聲帶襞平行、位於其上方'],
    course: ['Thicker and softer than the vocal fold, covering the vestibular ligament (the lower free edge of the quadrangular membrane) with loose, pink mucosa and glands; set further from the midline, so from above both folds can be seen and the rima vestibuli is wider than the rima glottidis. It plays little part in speech but closes the larynx when straining', '比聲帶襞厚而軟，內含前庭韌帶（方形膜的下游離緣），外覆疏鬆、帶腺體的粉紅色黏膜；離中線較遠，由上方可同時看到兩對皺襞，前庭裂比聲門裂寬。發聲作用不大，但用力閉氣時可關閉喉口'],
    supply: ['The laryngeal ventricle lies below it, then the vocal fold. Internal branch of the superior laryngeal nerve (sensation above the vocal folds); superior laryngeal artery', '下方為喉室，再下為聲帶襞。喉上神經內支（聲帶以上的感覺）；上喉動脈']}],
  'laryngeal ventricle': ['喉室', {
    origin: ['The recess on each side of the cavity of the larynx, between the vestibular fold above and the vocal fold below', '喉腔兩側的隱窩，位於上方的前庭襞與下方的聲帶襞之間'],
    course: ['Opens medially by the slit between the free edges of the two folds and runs out to the side; in front it rises between the vestibular fold and the thyroid cartilage as the laryngeal saccule, whose glands moisten the vocal folds. It divides the cavity into the vestibule above and the infraglottic cavity below the folds', '向內經兩皺襞游離緣之間的裂隙開口，向外側延伸；前部向上伸入前庭襞與甲狀軟骨之間形成喉小囊，其腺體分泌黏液濕潤聲帶。喉腔以此為界，上為喉前庭，聲帶以下為聲門下腔'],
    supply: ['Vestibular fold above, vocal fold below, thyro-arytenoid lateral to it; internal branch of the superior laryngeal nerve; superior laryngeal artery', '上為前庭襞，下為聲帶襞，外側為甲杓肌；喉上神經內支；上喉動脈']}],
};

/** A closed tube swept through sections: rings[i] is a closed polygon (same count for each); the two ends are capped with a fan from their centre. */
function sweep(rings) {
  const k = rings[0].length, positions = [], indices = [];
  for (const r of rings) for (const p of r) positions.push(...p);
  for (let i = 0; i + 1 < rings.length; i++) for (let j = 0; j < k; j++) {
    const a = i * k + j, b = i * k + (j + 1) % k, c = a + k, d = b + k; indices.push(a, b, d, a, d, c);
  }
  for (const [ring, flip] of [[0, true], [rings.length - 1, false]]) {
    const c = rings[ring].reduce((s, p) => add(s, mul(p, 1 / k)), [0, 0, 0]), ci = positions.length / 3; positions.push(...c);
    for (let j = 0; j < k; j++) { const a = ring * k + j, b = ring * k + (j + 1) % k; if (flip) indices.push(ci, b, a); else indices.push(ci, a, b); }
  }
  let vol = 0;   // wind the triangles outward
  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [indices[t], indices[t + 1], indices[t + 2]].map(i => positions.slice(3 * i, 3 * i + 3));
    vol += a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  if (vol < 0) for (let t = 0; t < indices.length; t += 3) [indices[t + 1], indices[t + 2]] = [indices[t + 2], indices[t + 1]];
  return {positions: Float32Array.from(positions), indices: Uint32Array.from(indices)};
}

/** Section of a fold as a closed polygon of [h, y] (h = distance from the midline): a rounded apex (the free edge, radius r, centre at h = e + r, height y0 + dy) and two
 *  slightly convex faces running out to the lateral side, where the fold is (up + down) high. `bulge` (fraction of the face length) bows the faces outward, so the
 *  section is a rounded triangle, not a flat plate. Always 14 points, so sections of one fold can be swept into a tube. */
function ridge(e, w, y0, r, up, down, dy, bulge) {
  const cx = e + r, cy = y0 + dy, top = [w, y0 + up], bottom = [w, y0 - down], pts = [];
  const face = (a, b, n, sign) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / len * sign, ny = (b[0] - a[0]) / len * sign;
    for (let k = 1; k <= n; k++) { const t = k / (n + 1), s = Math.sin(Math.PI * t) * bulge * len; pts.push([a[0] + (b[0] - a[0]) * t + nx * s, a[1] + (b[1] - a[1]) * t + ny * s]); }
  };
  // apex arc from the upper face round the free edge to the lower face (angles measured from +h, counter-clockwise, y up)
  const angTop = Math.atan2(top[1] - cy, top[0] - cx), angBottom = Math.atan2(bottom[1] - cy, bottom[0] - cx), arc = [];
  const a0 = angTop + Math.PI / 2, a1 = angBottom - Math.PI / 2 + 2 * Math.PI;
  for (let k = 0; k < 5; k++) { const a = a0 + (a1 - a0) * k / 4; arc.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
  pts.push(...arc);                                   // 5 points round the free edge, from the top face to the bottom face
  face(arc[4], bottom, 3, -1); pts.push(bottom);      // lower face (3) and the lower lateral corner
  pts.push([w, y0 + (up - down) / 2]);                // lateral side
  pts.push(top); face(top, arc[0], 3, -1);            // upper lateral corner and upper face (3)
  return pts;                                         // 5 + 3 + 1 + 1 + 1 + 3 = 14
}

export default function headneckLarynxFolds(U) {
  const out = [], F = FOLDS, lerp = (a, b, t) => a + (b - a) * t;
  for (const [W, zh, sx] of [['Right', '右', -1], ['Left', '左', 1]]) {
    /** Distance (m) from the midline to the first of `names` reached sideways at (y, z). */
    const reach = (names, y, z) => {
      let best = null;
      for (const n of names) { const h = U.rayHit(n, [F.X0, y, z], [sx, 0, 0]); if (h) { const d = sx * (h.point[0] - F.X0); if (best == null || d < best) best = d; } }
      if (best == null) throw new Error(`larynx folds: nothing reached on the ${W.toLowerCase()} side at y ${y}, z ${z}`);
      return best;
    };
    const P = (h, y, z) => [F.X0 + sx * h, y, z];
    const muscle = `${W} thyro-arytenoid`, edgeOf = [`${W} vocal ligament`, `${W} vocalis`, `${W} arytenoid cartilage`];
    const zs = ([z0, z1]) => Array.from({length: F.N}, (_, i) => lerp(z0, z1, i / (F.N - 1)));
    // vocal fold: a ridge with a roughly triangular section, its apex (the free edge) pointing to the midline, its base on thyro-arytenoid. The free edge runs from the vocal
    // process behind to the anterior commissure in front, where the two sides meet just off the midline: from above the pair forms a V open behind (user 2026-12-08)
    const V = F.VOCAL, vocalRows = zs(V.Z).map((z, i) => {
      const t = i / (F.N - 1), measured = reach(edgeOf, V.Y, z) - V.in * MM, back = reach(edgeOf, V.Y, V.Z[0]) - V.in * MM;
      const e = Math.max(.0003, Math.min(measured, lerp(back, V.front * MM, t))), w = Math.max(e + .0018, reach([muscle], F.WALL_Y, z) + V.out * MM);
      return {z, e, w};
    });
    const vocal = sweep(vocalRows.map(({z, e, w}) => ridge(e, w, V.Y, V.tip * MM, V.up * MM, V.down * MM, V.tipY * MM, .06).map(([h, y]) => P(h, y, z))));
    // vestibular fold: the same V higher up, thicker and blunter, set further out (it projects less towards the midline than the vocal fold)
    const S = F.VESTIBULAR, vestE = z => lerp(S.inner[0], S.inner[1], (z - S.Z[0]) / (S.Z[1] - S.Z[0])) * MM, vestRows = zs(S.Z).map(z => {
      const e = vestE(z), w = Math.max(e + .0024, reach([muscle], S.Y, z) + S.out * MM);
      return {z, e, w};
    });
    const vestibular = sweep(vestRows.map(({z, e, w}) => ridge(e, w, S.Y, S.tip * MM, S.up * MM, S.down * MM, S.tipY * MM, .1).map(([h, y]) => P(h, y, z))));
    // laryngeal ventricle: between the top of the vocal fold and the bottom of the vestibular fold, from the opening out to thyro-arytenoid
    const R = F.VENTRICLE, lo = V.Y + V.up * MM + R.gap * MM, hi = S.Y - S.down * MM - R.gap * MM;
    const ventricle = sweep(zs(R.Z).map(z => {
      const e = vestE(z), w = reach([muscle], (lo + hi) / 2, z) - .0003;   // 0.3 mm short of thyro-arytenoid, so its wall does not share a plane with the vocal fold's lateral face
      const loE = V.Y + V.tipY * MM + V.tip * MM + R.gap * MM, hiE = S.Y + S.tipY * MM - S.tip * MM - R.gap * MM;
      return [P(e, hiE, z), P(w, hi, z), P(w, lo, z), P(e, loE, z)];
    }));
    for (const [key, geometry, system, kind] of [['vocal fold', vocal, 'respiratory', 'organ'], ['vestibular fold', vestibular, 'respiratory', 'organ'], ['laryngeal ventricle', ventricle, 'respiratory', 'space']]) {
      const [lzh, card] = CARDS[key];
      out.push({name: `${W} ${key}`, zh: zh + lzh, system, kind, geometry: [geometry], card, refs: []});
    }
  }
  return out;
}
