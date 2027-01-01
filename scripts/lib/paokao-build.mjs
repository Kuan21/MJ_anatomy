// Turns the structure specs (scripts/paokao-structures/*.mjs) into geometry. A spec gives tubes (arteries, veins, nerves), ribbons, sheets or ready-made geometry.
import {makeUtil, merge} from './paokao-util.mjs';
import {loadWorld} from './paokao-world.mjs';
import thorax from '../paokao-structures/thorax-vessels.mjs';
import thoraxNerves from '../paokao-structures/thorax-nerves.mjs';
import upperLimb from '../paokao-structures/upper-limb.mjs';
import limbVeins from '../paokao-structures/limb-veins.mjs';
import lowerLimb from '../paokao-structures/lower-limb.mjs';
import abdomenVessels from '../paokao-structures/abdomen-vessels.mjs';
import thoraxExtra from '../paokao-structures/thorax-extra.mjs';
import landmarks from '../paokao-structures/landmarks.mjs';
import membranes from '../paokao-structures/membranes.mjs';
import knee from '../paokao-structures/knee.mjs';
import spacesMuscles from '../paokao-structures/spaces-muscles.mjs';
import lungs from '../paokao-structures/lungs.mjs';
import neckBreastVulva from '../paokao-structures/neck-breast-vulva.mjs';
import tendonsUpperLimb from '../paokao-structures/tendons-upper-limb.mjs';
import zanatomyUpperLimb from '../paokao-structures/zanatomy-upper-limb.mjs';
import ligamentsUpperLimb from '../paokao-structures/ligaments-upper-limb.mjs';
import tendonsLowerLimb from '../paokao-structures/tendons-lower-limb.mjs';
import zanatomyLowerLimb from '../paokao-structures/zanatomy-lower-limb.mjs';
import ligamentsLowerLimb from '../paokao-structures/ligaments-lower-limb.mjs';

import perinealMuscles from '../paokao-structures/perineal-muscles.mjs';
import perinealDeep from '../paokao-structures/perineal-deep.mjs';
import ovarianVessels from '../paokao-structures/ovarian-vessels.mjs';
import crusPenis from '../paokao-structures/crus-penis.mjs';
import membranousUrethra from '../paokao-structures/membranous-urethra.mjs';
import clitoralArtery from '../paokao-structures/clitoral-artery.mjs';
import bulbourethralGlands from '../paokao-structures/bulbourethral-glands.mjs';
import clitoralDorsalNerve from '../paokao-structures/clitoral-dorsal-nerve.mjs';
import vestibularGlandOpenings from '../paokao-structures/vestibular-gland-openings.mjs';
import posteriorLabial from '../paokao-structures/posterior-labial.mjs';
import paraurethralOpenings from '../paokao-structures/paraurethral-openings.mjs';
import headBoneLandmarks from '../paokao-structures/head-bone-landmarks.mjs';
import occipitalAponeurosis from '../paokao-structures/occipital-aponeurosis.mjs';
import neckLymphatics from '../paokao-structures/neck-lymphatics.mjs';
import pelvisOrganRegions from '../paokao-structures/pelvis-organ-regions.mjs';
import pelvisPerineumRegions from '../paokao-structures/pelvis-perineum-regions.mjs';
import pelvisRegions, {pelvisBoneLandmarks} from '../paokao-structures/pelvis-regions.mjs';
import lumbosacralPlexus from '../paokao-structures/lumbosacral-plexus.mjs';
import abdomenNerves from '../paokao-structures/abdomen-nerves.mjs';
import pelvisSplanchnicUmbilical from '../paokao-structures/pelvis-splanchnic-umbilical.mjs';
import neckSchematic from '../paokao-structures/neck-schematic.mjs';
import retropharyngealSpace from '../paokao-structures/retropharyngeal-space.mjs';
import headSpaces from '../paokao-structures/head-spaces.mjs';
import headMucosa from '../paokao-structures/head-mucosa.mjs';
import headSpecialSpaces from '../paokao-structures/head-special-spaces.mjs';
import headneckGlands from '../paokao-structures/headneck-glands.mjs';
import headneckNeckParts from '../paokao-structures/headneck-neck-parts.mjs';
import headneckBellies from '../paokao-structures/headneck-bellies.mjs';
import headneckSinuses from '../paokao-structures/headneck-sinuses.mjs';
import headneckPharynx from '../paokao-structures/headneck-pharynx.mjs';
import headneckLarynxFolds from '../paokao-structures/headneck-larynx-folds.mjs';
import headBoneSurface from '../paokao-structures/head-bone-surface.mjs';
import headneckTongueMuscles from '../paokao-structures/headneck-tongue-muscles.mjs';
import headneckSmallArteries from '../paokao-structures/headneck-small-arteries.mjs';
import headneckFasciae from '../paokao-structures/headneck-fasciae.mjs';
import headneckNeckGaps from '../paokao-structures/headneck-neck-gaps.mjs';
import ecaBranches from '../paokao-structures/eca-branches.mjs';
import faceSmallBranches from '../paokao-structures/face-small-branches.mjs';
import faceVeins from '../paokao-structures/face-veins.mjs';
import neckSmallBranches from '../paokao-structures/neck-small-branches.mjs';
import orbitalArteries from '../paokao-structures/orbital-arteries.mjs';
import sphenoparietalSinus from '../paokao-structures/sphenoparietal-sinus.mjs';
import lumbarSplanchnic from '../paokao-structures/lumbar-splanchnic.mjs';
import penileDorsalNerve from '../paokao-structures/penile-dorsal-nerve.mjs';
import {clearBones} from './nerve-bone-clearance.mjs';

/** A tube's radius along its path (0 to 1) with a domed end where `round` asks for one ([start, end]): within one radius of that end the radius follows a quarter circle down
 *  to a tenth of it, so a free end reads as rounded rather than cut flat. The arc length is measured on the control points. */
/** The geometry of one tube of a spec. A tube with `span` [a, b] is the piece from ring a to ring b of one tube along its whole `pts` (one ring a point): tubes made
 *  by chainTubes share the end ring of one piece and the start ring of the next exactly, so they meet without a gap and without overlapping. */
export function tubeGeometry(U, t) {
  if (!t.span) return U.tube(t.pts, t.round || t.flare ? shapedRadius(t) : t.r[0], t.r[1] ?? t.r[0], t.samples ?? 24, t.sides ?? 12);
  const [a, b] = t.span, n = t.pts.length, sides = t.sides ?? 12, own = {...t, pts: t.pts.slice(a, b + 1)};
  const rOwn = own.round || own.flare ? shapedRadius(own) : u => t.r[0] + ((t.r[1] ?? t.r[0]) - t.r[0]) * u;
  // the radius of a ring is looked up by its distance along the piece (its rings need not be evenly spaced)
  const along = [0]; for (let i = a + 1; i <= b; i++) along.push(along[along.length - 1] + Math.hypot(...t.pts[i].map((v, k) => v - t.pts[i - 1][k])));
  const total = along[along.length - 1] || 1;
  const g = U.tube(t.pts, v => { const i = Math.round(v * (n - 1)); return rOwn(i <= a ? 0 : i >= b ? 1 : along[i - a] / total); }, 0, n - 1, sides);
  const pos = Array.from(g.positions.subarray(a * sides * 3, (b + 1) * sides * 3)), idx = [], rings = b - a + 1;
  for (let i = 0; i < rings - 1; i++) for (let j = 0; j < sides; j++) {
    const p = i * sides + j, q = i * sides + (j + 1) % sides, c = (i + 1) * sides + j, d = (i + 1) * sides + (j + 1) % sides;
    idx.push(p, c, q, q, c, d);
  }
  // the end caps get their own copies of the end rings: a cap sharing the ring's vertices tilts their normals towards its own, and the wall then shows a light or
  // dark band at the joint where the next piece goes on (its cap is hidden inside). An end at a joint (the path carries on into the next piece) is closed with a dome
  // one radius long that lies inside that next piece, so it is hidden while the next piece is shown and reads as a rounded end when the next piece is hidden (a view
  // that shows only one of the pieces, such as the pelvic-organ sub-region without the aortic plexus); the two true ends of the path keep their flat caps.
  const LAT = 4;
  for (const [ring, atEnd, joint] of [[0, false, a > 0], [rings - 1, true, b < n - 1]]) {
    const first = pos.length / 3, rim = j => [0, 1, 2].map(k => pos[(ring * sides + j) * 3 + k]);
    const c = [0, 1, 2].map(k => { let v = 0; for (let j = 0; j < sides; j++) v += rim(j)[k]; return v / sides; });
    if (!joint) {
      for (let j = 0; j < sides; j++) pos.push(...rim(j));
      const centre = pos.length / 3; pos.push(...c);
      for (let j = 0; j < sides; j++) { const p = first + j, q = first + (j + 1) % sides; idx.push(...(atEnd ? [centre, p, q] : [centre, q, p])); }
      continue;
    }
    const nb = ring === 0 ? 1 : rings - 2, cn = [0, 1, 2].map(k => { let v = 0; for (let j = 0; j < sides; j++) v += pos[(nb * sides + j) * 3 + k]; return v / sides; });
    const dir = (() => { const d = c.map((v, k) => v - cn[k]), l = Math.hypot(...d) || 1; return d.map(v => v / l); })();
    let R = 0; for (let j = 0; j < sides; j++) R += Math.hypot(...rim(j).map((v, k) => v - c[k])); R /= sides;
    for (let L = 0; L < LAT; L++) {
      const th = L / LAT * Math.PI / 2, cs = Math.cos(th), sn = Math.sin(th);
      for (let j = 0; j < sides; j++) { const v = rim(j); pos.push(...[0, 1, 2].map(k => c[k] + (v[k] - c[k]) * cs + dir[k] * R * sn)); }
    }
    const apex = pos.length / 3; pos.push(...c.map((v, k) => v + dir[k] * R));
    // the dome goes on in the direction of the walls at the far end and against it at the near end, so its triangles are wound like the walls or the other way round
    for (let L = 0; L < LAT; L++) for (let j = 0; j < sides; j++) {
      const p = first + L * sides + j, q = first + L * sides + (j + 1) % sides;
      if (L < LAT - 1) { const cc = p + sides, d = q + sides; idx.push(...(atEnd ? [p, cc, q, q, cc, d] : [p, q, cc, q, d, cc])); }
      else idx.push(...(atEnd ? [p, apex, q] : [p, q, apex]));
    }
  }
  return {positions: new Float32Array(pos), indices: new Uint32Array(idx)};
}

function shapedRadius(t) {
  // the radius along a tube (u from 0 to 1) when its ends are shaped: `flare` [start, end] takes an end from flare.r to the tube's radius over flare.len metres (narrower:
  // the end matches a thinner tube it joins; wider: it matches a thicker one), and `round` [start, end] closes an end with a dome one radius long instead of a flat disc
  const r0 = t.r[0], r1 = t.r[1] ?? r0, P = t.pts, round = t.round ?? [false, false], flare = t.flare ?? [null, null]; let L = 0;
  for (let i = 1; i < P.length; i++) L += Math.hypot(...P[i].map((v, a) => v - P[i - 1][a]));
  const dome = (d, r) => d >= r ? 1 : Math.max(.1, Math.sqrt(1 - (1 - d / r) ** 2));
  const ease = x => x >= 1 ? 1 : x * x * (3 - 2 * x);
  const widen = (f, d, r) => f ? f.r + (r - f.r) * ease(d / f.len) : r;
  return u => {
    const d0 = u * L, d1 = (1 - u) * L;
    let r = r0 + (r1 - r0) * u;
    r = widen(flare[1], d1, widen(flare[0], d0, r));   // a flare may narrow or widen an end
    return r * Math.min(round[0] ? dome(d0, r) : 1, round[1] ? dome(d1, r) : 1);
  };
}

export function buildAll() {
  const w = loadWorld(), U = makeUtil(w), specs = [...thorax(U), ...thoraxNerves(U), ...upperLimb(U), ...limbVeins(U), ...lowerLimb(U), ...thoraxExtra(U), ...landmarks(U), ...membranes(U), ...knee(U), ...spacesMuscles(U), ...lungs(U), ...neckBreastVulva(U)], built = [];
  const lateSpecs = [...lungs(U, 'late'), ...tendonsUpperLimb(U, w), ...zanatomyUpperLimb(), ...ligamentsUpperLimb(U), ...tendonsLowerLimb(), ...zanatomyLowerLimb(U), ...ligamentsLowerLimb(U), ...occipitalAponeurosis(U, w), ...neckLymphatics(U), ...headBoneLandmarks(U), ...retropharyngealSpace(U)], late = [];
  lateSpecs.push(...perinealMuscles(U, specs));   // the clitoral complex is built by now; last in the list, so that the ids of every earlier structure stay as they are (some code files name them)
  lateSpecs.push(...ecaBranches(U));   // external carotid branches: appended last so that earlier structure ids stay as they are
  lateSpecs.push(...perinealDeep(U, specs));   // after the muscles: last in the list, ids of everything before stay as they are
  lateSpecs.push(...pelvisRegions(U));   // the region marks of the pelvis (scripts/paokao-structures/pelvis-regions.mjs), after everything else so earlier ids stay
  lateSpecs.push(...lumbosacralPlexus(U));   // lumbar and sacral plexuses, lumbosacral trunk, lumbar/sacral sympathetic trunk, pelvic plexus (scripts/paokao-structures/lumbosacral-plexus.mjs)
  lateSpecs.push(...ovarianVessels(U));   // left and right ovarian artery and vein (female): upper course from the testicular partners, then the suspensory ligament of the ovary (scripts/paokao-structures/ovarian-vessels.mjs)
  lateSpecs.push(...crusPenis(U));   // last again: ids of everything before stay as they are
  lateSpecs.push(...membranousUrethra(U, [...specs, ...lateSpecs]));   // membranous urethra (patches on the urethra): after the sphincters it reads
  lateSpecs.push(...bulbourethralGlands(U, [...specs, ...lateSpecs]));   // bulbourethral glands (schematic ovoids beside the membranous urethra), after the sphincter they are placed from; ids of everything before stay
  lateSpecs.push(...headneckGlands());   // thyroid, parathyroid and parotid glands from the Z-Anatomy visceral model (scripts/paokao-structures/headneck-glands.mjs), last so earlier ids stay
  lateSpecs.push(...headneckNeckParts(U));   // sternal and clavicular heads of sternocleidomastoid (marks) and the three cervical sympathetic ganglia (schematic), last so earlier ids stay
  lateSpecs.push(...neckSchematic(U));   // external and anterior jugular veins, ansa cervicalis and its roots, superior laryngeal nerve and its branches (scripts/paokao-structures/neck-schematic.mjs)
  lateSpecs.push(...headneckBellies(U));   // bellies of digastric and omohyoid (marks), last so earlier ids stay
  lateSpecs.push(...headneckSinuses(U));   // paranasal sinuses (Z-Anatomy; the maxillary sinus built from the maxilla), last so earlier ids stay
  lateSpecs.push(...headneckPharynx(U));   // pharynx, nasal mucosa (Z-Anatomy), superior and middle conchae (ethmoid regions), tonsils, last so earlier ids stay
  lateSpecs.push(...headneckLarynxFolds(U));   // vocal and vestibular folds and the laryngeal ventricle (schematic bands), last so earlier ids stay
  lateSpecs.push(...abdomenNerves(U, [...specs, ...lateSpecs]));   // ganglion impar, aortic and renal plexuses, white rami T10–L2 (schematic) and thoraco-abdominal nerves (marks), after the plexuses they join; last so earlier ids stay
  lateSpecs.push(...abdomenVessels(U, [...specs, ...lateSpecs]));   // abdominal and pelvic vessels the atlas lacks (scripts/paokao-structures/abdomen-vessels.mjs), last so earlier ids stay
  lateSpecs.push(...clitoralArtery(U, [...specs, ...lateSpecs]));   // left and right deep artery of the clitoris, from the end of the internal pudendal artery into the crus (scripts/paokao-structures/clitoral-artery.mjs)
  lateSpecs.push(...clitoralDorsalNerve(U, [...specs, ...lateSpecs]));   // left and right dorsal nerve of the clitoris (female, schematic): from the pudendal nerve along the internal pudendal artery, the crus and the body to the glans
  lateSpecs.push(...vestibularGlandOpenings(U, [...specs, ...lateSpecs]));   // left and right opening (duct) of the greater vestibular gland (female, schematic): from the gland to the side of the vaginal orifice
  lateSpecs.push(...posteriorLabial(U, [...specs, ...lateSpecs]));   // left and right posterior labial nerve and artery (female, schematic): from the pudendal nerve and the internal pudendal artery below the bulb of the vestibule, last so earlier ids stay
  lateSpecs.push(...paraurethralOpenings(U));   // left and right opening of the paraurethral duct (female, schematic): along the lower urethral wall to the vestibule beside the external urethral orifice, last so earlier ids stay
  lateSpecs.push(...headBoneSurface(U));   // sutures, craniometric points, sella region, pterygoid process and styloid process marked on the skull (scripts/paokao-structures/head-bone-surface.mjs), last so earlier ids stay
  lateSpecs.push(...headneckTongueMuscles(U, [...specs, ...lateSpecs]));   // styloglossus and palatoglossus (schematic); reads the palatine tonsils, last so earlier ids stay
  lateSpecs.push(...headneckSmallArteries(U));   // ascending cervical, ascending palatine and tonsillar arteries (schematic tubes, scripts/paokao-structures/headneck-small-arteries.mjs), last so earlier ids stay
  lateSpecs.push(...headneckFasciae(U));   // prevertebral and pretracheal fascia (schematic sheets, scripts/paokao-structures/headneck-fasciae.mjs), last so earlier ids stay
  lateSpecs.push(...faceSmallBranches(U, w));   // small nerves of the face and the infratemporal and pterygopalatine fossae, their ganglia, the spinal root of XI (scripts/paokao-structures/face-small-branches.mjs), last so earlier ids stay
  lateSpecs.push(...faceVeins(U, w));   // veins of the face, the temple and the infratemporal fossa (scripts/paokao-structures/face-veins.mjs), last so earlier ids stay
  lateSpecs.push(...neckSmallBranches(U, w));   // small nerves and arteries of the neck (scripts/paokao-structures/neck-small-branches.mjs), last so earlier ids stay
  lateSpecs.push(...sphenoparietalSinus(U, w));   // the sphenoparietal sinus along the lesser wing of the sphenoid (scripts/paokao-structures/sphenoparietal-sinus.mjs), last so earlier ids stay
  lateSpecs.push(...pelvisOrganRegions(U));   // marks on the pelvic organs (scripts/paokao-structures/pelvis-organ-regions.mjs), last so earlier ids stay
  lateSpecs.push(...pelvisPerineumRegions(U));   // peritoneal fossae and pouches of the pelvis (scripts/paokao-structures/pelvis-perineum-regions.mjs), last so earlier ids stay
  lateSpecs.push(...pelvisBoneLandmarks(U));   // bony landmarks of the pelvis added 2026-12-12 (built with pelvis-regions.mjs, returned separately), last so earlier ids stay
  lateSpecs.push(...pelvisSplanchnicUmbilical(U, [...specs, ...lateSpecs]));   // sacral splanchnic nerves and the patent part of the umbilical artery and the superior vesical artery (schematic), last so earlier ids stay
  lateSpecs.push(...headneckNeckGaps(U, [...specs, ...lateSpecs]));   // superior horn and oblique line of thyroid cartilage, dens of axis (marks), submandibular duct and inferior laryngeal nerve (schematic), last so earlier ids stay
  lateSpecs.push(...headSpaces(U));   // orbit, cranial fossae, temporal, infratemporal and pterygopalatine fossae (scripts/paokao-structures/head-spaces.mjs): last, so that earlier ids stay as they are
  lateSpecs.push(...lumbarSplanchnic(U, [...specs, ...lateSpecs]));   // lumbar splanchnic nerves L1–L4 (schematic), after the plexuses they join; last so earlier ids stay
  lateSpecs.push(...headMucosa(U, [...specs, ...lateSpecs]));   // palatopharyngeal and palatoglossal arches, aryepiglottic folds, external nose, foramen cecum (scripts/paokao-structures/head-mucosa.mjs), last so earlier ids stay
  lateSpecs.push(...headSpecialSpaces());   // soft palate, fauces, nasal cavity, laryngeal inlet: special spaces, marker only (scripts/paokao-structures/head-special-spaces.mjs), last so earlier ids stay
  lateSpecs.push(...penileDorsalNerve(U, w, [...specs, ...lateSpecs]));   // left and right dorsal nerve of the penis (male, schematic): from the cut end of the pudendal nerve along the dorsal artery of the penis to the glans (scripts/paokao-structures/penile-dorsal-nerve.mjs), last so earlier ids stay
  lateSpecs.push(...orbitalArteries(U, w));   // branches of the ophthalmic artery (its two terminal branches included), its terminal part and the infraorbital artery (schematic tubes, scripts/paokao-structures/orbital-arteries.mjs), last so earlier ids stay
  for (const s of [...specs, ...lateSpecs]) {
    const pieces = [];
    for (const t of s.tubes ?? []) pieces.push(tubeGeometry(U, t));
    for (const r of s.ribbons ?? []) pieces.push(U.ribbon(r.pts, r.width, r.thick, r.hint));
    for (const g of s.geometry ?? []) pieces.push(g);
    if (!pieces.length) throw new Error(`paokao: ${s.name} has no geometry`);
    const geometry = merge(pieces);
    // the two ends of every vessel tube (position, outward direction, radius, length of the path): scripts/lib/paokao-vessel-tips.mjs rounds the free ones
    const vesselEnds = [];
    if ((s.system === 'arterial' || s.system === 'venous') && !s.connector) for (const t of s.tubes ?? []) {
      const P = t.pts, n = P.length, d = (a, b) => { const v = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], l = Math.hypot(...v) || 1; return v.map(x => x / l); };
      let len = 0; for (let i = 1; i < n; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]);
      vesselEnds.push({center: P[0], dir: d(P[0], P[1]), radius: t.r[0], pathLength: len}, {center: P[n - 1], dir: d(P[n - 1], P[n - 2]), radius: t.r[1] ?? t.r[0], pathLength: len});
    }
    // nerve tubes that cross a leg or foot bone (the straight branches on the dorsum of the foot) are moved out through the bone surface, like the nerves of the nerve stream
    if (s.system === 'nervous' && s.kind === 'nerve' && geometry.indices.length) clearBones(geometry.positions, geometry.indices);
    (lateSpecs.includes(s) ? late : built).push({...s, geometry, ...(vesselEnds.length ? {vesselEnds} : {})});
    // further parts of the same structure (a tendon cut from several muscle meshes): same name, card and concept, their own geometry and motion binding
    for (const sib of s.siblings ?? []) late.push({...s, siblings: undefined, bellies: undefined, geometry: merge(sib.geometry), binding: sib.binding, kind: sib.kind ?? s.kind, sex: sib.sex ?? s.sex, parent: sib.parent ?? s.parent, hosts: sib.hosts ?? s.hosts, ...(sib.bridge ? {bridge: true} : {}), sibling: true});
  }
  // `late` (the lung surface areas of the name labels, then the tendons) is appended to `built` after the connectors, so no earlier structure changes its id
  return {built, late, w, U};
}
