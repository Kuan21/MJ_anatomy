// Prevertebral fascia (a sheet) and pretracheal fascia (a sleeve), scripts/paokao-structures/headneck-fasciae.mjs: size of each and every structure it comes close to. Read-only.
//   node scripts/measure-neck-fasciae.mjs
// For each nearby structure: the smallest distance from a sheet vertex to its surface (mm) and how many sheet vertices lie inside it (ray parity).
import {loadWorld} from './lib/paokao-world.mjs';
import {makeUtil} from './lib/paokao-util.mjs';
import {ray} from './lib/heart-geom.mjs';
import {fasciaSheet, fasciaSleeve, PREVERTEBRAL, PRETRACHEAL} from './paokao-structures/headneck-fasciae.mjs';
const w = loadWorld({paokao: true}), U = makeUtil(w);
const inside = (m, p) => { const votes = [0, .0002, -.0002].map(dy => { let c = 0, from = [p[0], p[1] + dy, p[2]]; for (let k = 0; k < 12; k++) { const h = ray(m, from, [1, 0, 0]); if (!h) break; c++; from = [h.point[0] + 1e-6, from[1], from[2]]; } return c % 2; }); return votes.reduce((a, b) => a + b, 0) >= 2; };
const near = ['Retropharyngeal space', 'Esophagus', 'Trachea', 'Thyroid gland', 'Isthmus of thyroid gland', 'Left common carotid artery', 'Right common carotid artery', 'Left internal jugular vein', 'Right internal jugular vein', 'Left internal carotid artery', 'Right internal carotid artery',
  'Left longus capitis', 'Right longus capitis', 'Left scalenus anterior', 'Right scalenus anterior', 'Left sternothyroid', 'Right sternothyroid', 'Left sternohyoid', 'Right sternohyoid', 'Left inferior pharyngeal constrictor', 'Right inferior pharyngeal constrictor',
  'Left thyrohyoid', 'Right thyrohyoid', 'Left omohyoid', 'Right omohyoid', 'Left middle pharyngeal constrictor', 'Right middle pharyngeal constrictor', 'Sympathetic trunk.l', 'Sympathetic trunk.r', 'Vagus nerve (X).l', 'Vagus nerve (X).r', 'Left inferior thyroid artery', 'Right inferior thyroid artery', 'Cricoid cartilage', 'Thyroid cartilage', 'Manubrium', 'Left clavicle', 'Right clavicle',
  'Left sternocleidomastoid', 'Right sternocleidomastoid', 'Seventh cervical vertebra', 'Axis', 'Left anterior jugular vein', 'Right anterior jugular vein', 'Left recurrent laryngeal nerve', 'Right recurrent laryngeal nerve', 'Left phrenic nerve', 'Right phrenic nerve', 'Hyoid bone', 'Atlas', 'Occipital bone'];
for (const [label, opt, make] of [['Prevertebral fascia', PREVERTEBRAL, fasciaSheet], ['Pretracheal fascia', PRETRACHEAL, fasciaSleeve]]) {
  const g = make(U, opt), P = g.positions, pts = []; for (let i = 0; i < P.length; i += 3) pts.push([P[i], P[i + 1], P[i + 2]]);
  const lo = [0, 1, 2].map(k => Math.min(...pts.map(p => p[k]))), hi = [0, 1, 2].map(k => Math.max(...pts.map(p => p[k])));
  const extra = g.dropped ? `${g.contact} vertices on surfaces that a neighbour already touches, ${g.dropped.length} more where the space is too narrow` : `${g.slices} slices, ${g.contact} outline points pulled in (or under a neighbour) off the hull`;
  console.log(`${label}: ${pts.length / 2} vertices per face, ${g.indices.length / 3} triangles, ${extra}, x ${lo[0].toFixed(4)}..${hi[0].toFixed(4)}, y ${lo[1].toFixed(4)}..${hi[1].toFixed(4)}, z ${lo[2].toFixed(4)}..${hi[2].toFixed(4)}`);
  for (const nm of near) { if (!U.has(nm)) continue; const m = U.mesh(nm); let d = 1e9, inn = 0; for (const p of pts) { const q = U.dist(nm, p); if (q < d) d = q; if (q < .02 && inside(m, p)) inn++; }
    if (d < .003 || inn) console.log(`  ${nm.padEnd(42)} min ${(d * 1000).toFixed(2)} mm, inside ${inn}`); }
}
if (process.argv.includes('--map')) for (const [label, opt] of [['Prevertebral fascia', PREVERTEBRAL]]) {
  const g = fasciaSheet(U, opt), P = g.positions, n = P.length / 6, have = new Set();
  for (let i = 0; i < n; i++) have.add(`${Math.round((P[i * 3] - opt.x[0]) / opt.dx)},${Math.round((opt.y[1] - P[i * 3 + 1]) / opt.dy)}`);
  console.log(label + ' (rows from top, columns right→left of the body = -x→+x)');
  const nx = Math.round((opt.x[1] - opt.x[0]) / opt.dx), ny = Math.round((opt.y[1] - opt.y[0]) / opt.dy);
  for (let j = 0; j <= ny; j++) { let r = ''; for (let i = 0; i <= nx; i++) r += have.has(`${i},${j}`) ? '#' : '.'; console.log((opt.y[1] - j * opt.dy).toFixed(4) + ' ' + r); }
}
