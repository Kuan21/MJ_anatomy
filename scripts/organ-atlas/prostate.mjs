// Prostate and seminal vesicle detail package. Sources:
//   - the prostate with its zones, the prostatic ducts, utricle, seminal colliculus and ejaculatory ducts, the seminal vesicles and the lower part of the vasa deferentia come from the Human
//     Reference Atlas 3D prostate (male, version 1.2, CC BY 4.0, https://humanatlas.io), downloaded from the pinned cdn.humanatlas.io address and checked against its sha256;
//   - they are fitted onto the BodyParts3D prostate and seminal vesicles of the atlas (box fit, closest-point passes, one smooth thin-plate warp for the whole assembly:
//     scripts/lib/multi-register.mjs), so the gland lies in the atlas prostate and the ducts that join the groups stay joined (modified);
//   - the bladder, the urethra and the rectum are copied from the atlas as context.
// The zones are marked on the prostate mesh (zone channel: 1 peripheral, 2 central, 3 transition, 4 anterior fibromuscular stroma).
import {readGlb, weld, simplify, clipPlane} from '../lib/organ-mesh.mjs';
import {registerGroups} from '../lib/multi-register.mjs';
import {merge} from '../lib/organ-supply.mjs';

export const id = 'prostate';
const SOURCE = {url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/prostate-male/v1.2/assets/3d-vh-m-prostate.glb', sha: 'b456bf89571b8ad46f7c01941cdc45d6c2176c1554849755b009819231142321'};
const cat = list => merge(list.map(m => ({positions: m.positions, indices: m.indices})));

// the farthest vertex in each direction from the centre: a sample of the outer surface of an assembly of zones
function outerSample(all) {
  const c = [0, 0, 0]; for (let i = 0; i < all.length; i += 3) for (let k = 0; k < 3; k++) c[k] += all[i + k] / (all.length / 3);
  const best = new Map();
  for (let i = 0; i < all.length; i += 3) {
    const d = [all[i] - c[0], all[i + 1] - c[1], all[i + 2] - c[2]], r = Math.hypot(...d), az = Math.floor((Math.atan2(d[2], d[0]) + Math.PI) / (2 * Math.PI) * 48), el = Math.floor(Math.acos(d[1] / r) / Math.PI * 24), key = az * 100 + el, b = best.get(key);
    if (!b || r > b.r) best.set(key, {r, p: [all[i], all[i + 1], all[i + 2]]});
  }
  return new Float32Array([...best.values()].flatMap(b => b.p));
}

export async function build({atlasPart, writer, download}) {
  const g = readGlb(await download(SOURCE.url, SOURCE.sha)), by = re => g.filter(m => re.test(m.name));
  const zoneMeshes = by(/peripheral|central|transition|anterior_fibro/), ends = by(/apex_of|base_of/);
  const outer = outerSample(cat([...zoneMeshes, ...ends]).positions);
  const svAtlas = cat([atlasPart('FJ3137'), atlasPart('FJ3143')]);
  const reg = registerGroups([
    {name: 'prostate', points: outer, atlas: atlasPart('FJ3139')},
    {name: 'seminal vesicles', points: cat(by(/seminal_vesicle/)).positions, atlas: svAtlas, box: true},
  ]);
  const T = m => ({positions: reg.apply(m.positions), indices: m.indices});
  const part = (key, m, extra) => { const w = weld(m.positions, m.indices, 1e-6); return writer.addMesh(key, w.positions, w.indices, extra); };
  const lighter = (m, ratio) => { const w = weld(m.positions, m.indices, 1e-6), s = simplify(w.positions, w.indices, ratio, .002); return {positions: s.positions, indices: s.indices}; };

  // the prostate: the zones as one mesh with a zone channel
  const tagged = [[/peripheral/, 1], [/central/, 2], [/transition/, 3], [/anterior_fibro/, 4]].flatMap(([re, z]) => by(re).map(m => ({m: T(m), z})));
  const welded = tagged.map(({m, z}) => ({w: weld(m.positions, m.indices, 1e-6), z}));
  const pm = merge(welded.map(({w}) => w)), zone = new Uint8Array(pm.indices.length / 3); let off = 0;
  for (const {w, z} of welded) { const n = w.indices.length / 3; zone.fill(z, off, off + n); off += n; }
  const prostate = writer.addMesh('Prostate', pm.positions, pm.indices, {}); prostate.triZone = writer.addBytes(zone);
  part('Base of prostate', T(ends.find(m => /base_of/.test(m.name)))); part('Apex of prostate', T(ends.find(m => /apex_of/.test(m.name))));
  // ducts and the utricle (very fine in the source: reduced)
  part('Prostatic ducts', T(cat(by(/prostate_duct/)))); part('Ejaculatory ducts', T(lighter(by(/ejaculatory_duct/)[0], .35))); part('Prostatic utricle', T(lighter(by(/prostatic_utricle/)[0], .35))); part('Seminal colliculus', T(by(/seminal_colliculus/)[0]));
  // the seminal vesicles (one source mesh: the two sides are separated by the side of the middle line after the fit)
  const svm = T(by(/seminal_vesicle/)[0]), svw = weld(svm.positions, svm.indices, 1e-6), side = [[], []];
  for (let t = 0; t < svw.indices.length; t += 3) { const a = svw.indices[t], b = svw.indices[t + 1], c = svw.indices[t + 2], x = (svw.positions[a * 3] + svw.positions[b * 3] + svw.positions[c * 3]) / 3; side[x > 0 ? 0 : 1].push(a, b, c); }
  const sub = idx => ({positions: svw.positions, indices: Uint32Array.from(idx)});
  const compact = m => { const map = new Map(), pos = [], ind = []; for (const i of m.indices) { if (!map.has(i)) { map.set(i, pos.length / 3); pos.push(m.positions[i * 3], m.positions[i * 3 + 1], m.positions[i * 3 + 2]); } ind.push(map.get(i)); } return {positions: Float32Array.from(pos), indices: Uint32Array.from(ind)}; };
  part('Left seminal vesicle', compact(sub(side[0]))); part('Right seminal vesicle', compact(sub(side[1])));
  // the vasa deferentia: the side is the side of the middle line after the fit (x > 0 is the left of the patient)
  const vas = [...by(/vas_deferens/)].map(T).map(m => ({m, x: m.positions.reduce((s, v, i) => i % 3 === 0 ? s + v : s, 0) / (m.positions.length / 3)}));
  for (const {m, x} of vas) part(x > 0 ? 'Left vas deferens' : 'Right vas deferens', m);
  // context from the atlas
  part('Urinary bladder', atlasPart('FJ3149'));
  const u = atlasPart('FJ3148'); part('Urethra', clipPlane(u.positions, u.indices, [0, -1, 0], -0.835));
  part('Rectum', atlasPart('FJ2571'));
  return {stats: {registration: reg.report, zone: [1, 2, 3, 4].map(z => zone.reduce((a, x) => a + (x === z), 0))}};
}
