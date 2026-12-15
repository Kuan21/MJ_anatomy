// Phrenic nerve roots (NV-02, scripts/paokao-structures/thorax-nerves.mjs): for each tube of the left and right phrenic nerve, the structures it comes close to or enters. Read-only.
//   node scripts/measure-phrenic-roots.mjs
import {loadWorld} from './lib/paokao-world.mjs';
import {makeUtil} from './lib/paokao-util.mjs';
import {ray} from './lib/heart-geom.mjs';
import thoraxNerves from './paokao-structures/thorax-nerves.mjs';
const w = loadWorld({paokao: true}), U = makeUtil(w);
const inside = (m, p) => { const votes = [0, .0002, -.0002].map(dy => { let c = 0, from = [p[0], p[1] + dy, p[2]]; for (let k = 0; k < 12; k++) { const h = ray(m, from, [1, 0, 0]); if (!h) break; c++; from = [h.point[0] + 1e-6, from[1], from[2]]; } return c % 2; }); return votes.reduce((a, b) => a + b, 0) >= 2; };
const specs = thoraxNerves(U).filter(s => /phrenic nerve$/.test(s.name));
for (const s of specs) {
  const side = s.name.startsWith('Right') ? 'Right' : 'Left', sl = side === 'Right' ? 'r' : 'l';
  const near = [`${side} scalenus anterior`, `${side} scalenus medius`, `${side} longus capitis`, `${side} longus colli`, `${side} sternocleidomastoid`, `Vagus nerve (X).${sl}`, `Sympathetic trunk.${sl}`, `${side} vertebral artery`, `${side} internal jugular vein`, `${side} common carotid artery`,
    `${side} ascending cervical artery`, `${side} inferior thyroid artery`, `${side} transverse cervical artery`, 'Third cervical vertebra', 'Fourth cervical vertebra', 'Fifth cervical vertebra', `${side} C3 spinal nerve`, `${side} C4 spinal nerve`, `${side} C5 spinal nerve`, `${side} C6 spinal nerve`,
    `Great auricular nerve.${sl}`, `Lesser occipital nerve.${sl}`, `${side} inferior root of ansa cervicalis`, `${side} superior root of ansa cervicalis`, `${side} levator scapulae`];
  s.tubes.forEach((t, i) => {
    const g = U.tube(t.pts, t.r[0], t.r[1] ?? t.r[0], t.samples ?? 24, 12), P = g.positions, pts = [];
    for (let k = 0; k < P.length; k += 3) if (i > 0 || P[k + 1] > 1.44) pts.push([P[k], P[k + 1], P[k + 2]]);
    console.log(`${s.name} tube ${i} (${i ? ['C3', 'C4', 'C5'][i - 1] + ' root' : 'trunk, part above y 1.44'}): ${pts.length} vertices`);
    for (const nm of near) { if (!U.has(nm)) continue; const m = U.mesh(nm); let d = 1e9, inn = 0; for (const p of pts) { const q = U.dist(nm, p); if (q < d) d = q; if (q < .01 && inside(m, p)) inn++; }
      if (d < .002 || inn) console.log(`  ${nm.padEnd(40)} min ${(d * 1000).toFixed(2)} mm, inside ${inn}`);
      if (process.argv.includes("--where") && inn) { const ins = pts.filter(p => U.dist(nm, p) < .01 && inside(m, p)); console.log("    deepest", (Math.max(...ins.map(p => U.dist(nm, p))) * 1000).toFixed(2), "mm; inside at", ins.filter((_, j) => j % 4 === 0).map(p => p.map(v => (v * 1000).toFixed(1)).join(",")).join("  ")); } }
  });
}
