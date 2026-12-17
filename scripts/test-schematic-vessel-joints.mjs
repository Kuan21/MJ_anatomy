// The new schematic vessels of the abdomen and pelvis (scripts/paokao-structures/abdomen-vessels.mjs) at hip poses. Every end of one of them that touches another vessel at rest (a branch leaving its parent, a vein
// draining into its trunk) has to stay joined when the hip moves: the gap may not open past half the vessel's diameter and 1 mm beyond its rest gap (the rule of scripts/test-vessel-motion.mjs).
// The vessels of the trunk and pelvis stay with the pelvis, which is the fixed base; the superficial circumflex iliac veins follow the thigh at the saphenous opening, where the great saphenous vein leaves.
//   node scripts/test-schematic-vessel-joints.mjs
import {loadVessels} from './lib/vessel-segments.mjs';
import {loadPoseModule, createPoser} from './lib/vessel-pose.mjs';

const NAMES = /^(?:Esophageal vein|Median sacral artery|(?:Left|Right) (?:iliolumbar artery|inferior vesical artery|(?:superficial|deep) circumflex iliac vein)|Lumbar azygos vein)$/;
const POSES = {'hip flexion 90': {flexion: 90}, 'hip flexion 120 + knee 130 (limit)': {flexion: 120, knee: 130}, 'hip extension -20 (limit)': {flexion: -20}, 'hip abduction 35 (limit)': {sideBend: 35}, 'hip rotation 20 (limit)': {rotation: 20}};
const TOUCH = .003, GROW_MM = 1;
const m = await loadPoseModule(), V = await loadVessels({mode: 'after'});
const {posed, geo, context} = createPoser(V, m);
const mine = V.bases.filter(p => (p.system === 'arterial' || p.system === 'venous') && NAMES.test(p.name)), others = V.bases.filter(p => (p.system === 'arterial' || p.system === 'venous') && !mine.includes(p));
if (mine.length < 11) { console.error(`Schematic vessel joints: found ${mine.length} of the 11 vessel names`); process.exit(1); }
const pairs = [];
for (const p of mine) {
  const g = geo(p.id).pos;
  for (const t of V.infoOf(p.id).tips) {
    let a = {d: 1e9}; for (let i = 0; i < g.length; i += 3) { const d = Math.hypot(g[i] - t.center[0], g[i + 1] - t.center[1], g[i + 2] - t.center[2]); if (d < a.d) a = {d, i}; }
    let b = {d: TOUCH}; for (const q of others) { const h = geo(q.id).pos; for (let j = 0; j < h.length; j += 3) { const d = Math.hypot(h[j] - g[a.i], h[j + 1] - g[a.i + 1], h[j + 2] - g[a.i + 2]); if (d < b.d) b = {d, id: q.id, j}; } }
    if (b.id) pairs.push({p, a, b, rest: b.d * 1000, diameterMm: +(t.radius * 2000).toFixed(2)});
  }
}
const bad = []; let worst = 0;
for (const side of ['leftLeg', 'rightLeg']) for (const [pn, pose] of Object.entries(POSES)) {
  const ctx = context('leg', side, pose);
  for (const {p, a, b, rest, diameterMm} of pairs) {
    const pa = posed(p.id, 'leg', side, pn + side, ctx), pb = posed(b.id, 'leg', side, pn + side, ctx);
    const gap = Math.hypot(pa[a.i] - pb[b.j], pa[a.i + 1] - pb[b.j + 1], pa[a.i + 2] - pb[b.j + 2]) * 1000; worst = Math.max(worst, gap - rest);
    if (gap > diameterMm / 2 && gap > rest + GROW_MM) bad.push(`${pn}, ${side}: ${p.name} -> ${V.byId.get(b.id).name} opens from ${rest.toFixed(1)} to ${gap.toFixed(1)} mm (diameter ${diameterMm} mm)`);
  }
}
if (bad.length) { console.error(`Schematic vessel joints: ${bad.length} joint(s) open at a hip pose:\n - ` + bad.slice(0, 20).join('\n - ')); process.exit(1); }
console.log(`Schematic vessel joints OK: ${mine.length} vessels, ${pairs.length} joined ends, ${Object.keys(POSES).length} hip poses on both sides, largest opening ${worst.toFixed(1)} mm.`);
