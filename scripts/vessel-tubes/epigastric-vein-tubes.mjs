// The superior epigastric veins as continuous round tubes along the superior epigastric arteries (use of the same tube sweep as the leg arteries, scripts/lib/leg-artery-tubes.mjs).
// The atlas holds no mesh of its own for them: the two meshes named "superior epigastric vein" are copies of the superficial epigastric veins of the groin (same bounds, y 0.88 to 1.01), while the artery they should
// accompany runs along the rectus sheath at y 1.09 to 1.25. The meshes keep their ids and names; their geometry is replaced by a tube that
//   - starts at the top end of the inferior epigastric vein of its side (the two veins meet in the rectus sheath),
//   - runs up beside the superior epigastric artery, on its lateral side, a wall's thickness away from it,
//   - and ends where the internal thoracic vein of its side starts (the vein it drains into); where the atlas has no internal thoracic vein the tube ends in a rounded tip a little above the top of the artery.
// Reads only the atlas, so it can run in the stream step.
import {leanWorld, sweepChain} from '../lib/leg-artery-tubes.mjs';
import {centrelineOf} from '../lib/leg-centreline.mjs';

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => Math.hypot(a[0], a[1], a[2]);
const lerp = (a, b, t) => add(mul(a, 1 - t), mul(b, t));
export const VEIN_RADIUS = .0013;
const SIDES = [{w: 'Left', sx: 1}, {w: 'Right', sx: -1}];

/** partId -> {positions, indices, path} for each superior epigastric vein of the atlas. */
export function buildSuperiorEpigastricVeins(w = leanWorld()) {
  const out = new Map();
  for (const S of SIDES) {
    const veinName = `${S.w} superior epigastric vein`, artName = `${S.w} superior epigastric artery`, iev = `${S.w} inferior epigastric vein`, itv = `${S.w} internal thoracic vein`;
    const entry = w.find(veinName).find(e => /^FJ\d+$/.test(e.id)), art = w.find(artName).find(e => /^FJ\d+$/.test(e.id)), ievE = w.find(iev).find(e => /^FJ\d+$/.test(e.id));
    if (!entry || !art || !ievE) continue;
    const line = centrelineOf(art.load()), ievLine = centrelineOf(ievE.load());   // rings run from the highest point down
    const itvE = w.find(itv).find(e => /^FJ\d+$/.test(e.id)), itvLine = itvE ? centrelineOf(itvE.load()) : null;
    const rArt = line.reduce((a, q) => a + q.r, 0) / line.length, off = rArt + VEIN_RADIUS + .0004;
    // beside the artery, on its lateral side (away from the midline)
    const side = [S.sx, 0, 0], beside = q => add(q.c, mul(side, off));
    const ievTop = ievLine[0].c, bottomY = ievTop[1];
    // the points of the artery above the top of the inferior epigastric vein, from the bottom up
    const up = line.filter(q => q.c[1] > bottomY + .006).reverse().map(beside);
    const path = [ievTop, ...up];
    const topEnd = itvLine ? itvLine[itvLine.length - 1].c : add(line[0].c, mul(sub(line[0].c, line[Math.min(3, line.length - 1)].c), .6));
    path.push(itvLine ? topEnd : add(beside(line[0]), mul([0, 1, 0], .004)));
    if (itvLine) path.push(topEnd);
    const rBottom = Math.min(VEIN_RADIUS * 1.15, ievLine[0].r || VEIN_RADIUS), rTop = itvLine ? Math.min(VEIN_RADIUS * 1.15, itvLine[itvLine.length - 1].r || VEIN_RADIUS) : VEIN_RADIUS * .55;
    const clean = path.filter((p, i) => i === 0 || len(sub(p, path[i - 1])) > .0008);
    const m = sweepChain([{path: clean, r0: rBottom, r1: rTop}])[0];
    out.set(entry.id, {...m, name: veinName, side: S.w});
  }
  return out;
}
