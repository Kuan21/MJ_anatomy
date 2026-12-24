// Centrelines and flow directions for the blood-flow animation.
//   node scripts/build-blood-flow.mjs [--report] [--data=<dir> --out=<dir>]
// Reads scripts/blood-flow/data/<region>.json (what joins what; names only), writes public/models/blood-flow/<region>.json and index.json. A region goes into the index only when its
// data say `ready: true` (their notes on varying origins go to app/mj-vessel-variation.json for the information cards); with no such region the index is empty and the site shows no blood-flow button. --report lists the open joints for the vessel repairs.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {buildNetwork, dataProblems, variationNotes} from './blood-flow/network.mjs';
import {brainVesselMeshes} from './blood-flow/brain.mjs';
import {quizModule} from './quiz-modules.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), arg = (n, d) => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const dataDir = path.resolve(root, arg('data', 'scripts/blood-flow/data')), outDir = path.resolve(root, arg('out', 'public/models/blood-flow')), report = process.argv.includes('--report');
const files = fs.existsSync(dataDir) ? fs.readdirSync(dataDir).filter(f => f.endsWith('.json')).sort() : [];
fs.mkdirSync(outDir, {recursive: true});
for (const f of fs.readdirSync(outDir)) if (f.endsWith('.json')) fs.unlinkSync(path.join(outDir, f));
const index = {version: 1, regions: []};
let bad = 0;
if (files.length) {
  const {atlas, geometry} = loadFullAtlas(), byName = new Map();
  for (const p of atlas.parts) if (p.kind !== 'region' && p.kind !== 'landmark') (byName.get(p.name) ?? byName.set(p.name, []).get(p.name)).push(p);
  // the small shifts the viewer applies when it loads a mesh (app/scene.tsx): the centreline must run in the vessel as it is drawn
  const [{shiftHilumPart}, {shiftIvcPart}, {shiftSubclavianPart}] = await Promise.all(['renal-hilum-shift', 'ivc-shift', 'subclavian-shift'].map(m => quizModule(`app/biomechanics-v2/${m}.ts`)));
  // the carotids and the internal jugular veins are drawn from a model of their own (app/biomechanics-v2/neck-vessels.ts), which takes the place of the atlas meshes; its mesh names serve as part ids
  const {neckVesselMeshes} = await import('./blood-flow/neck.mjs'), neck = await neckVesselMeshes(root);
  const meshesOf = name => neck.get(name) ?? (byName.get(name) ?? []).map(p => { const g = geometry(p), positions = Float32Array.from(g.positions); for (const s of [shiftSubclavianPart, shiftHilumPart, shiftIvcPart]) s(p.id, positions); return {id: p.id, positions, indices: g.indices}; });
  for (const f of files) {
    const data = JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8')), problems = dataProblems(data);
    if (problems.length) { bad += problems.length; console.error(`${data.region}: ${problems.length} problems in the joints`); for (const p of problems.slice(0, 20)) console.error('  ' + p); continue; }
    // the brain detail mode draws a model of its own; what lies outside it (the carotids and jugular veins of the neck) only tells where its vessels begin and end
    const brain = data.model === 'brain' ? await brainVesselMeshes() : null; if (brain) for (const v of data.vessels) v.zh ??= brain.get(v.name)?.[0].zh;
    const {network, report: r} = buildNetwork(data, brain ? n => brain.get(n) ?? neck.get(n) ?? [] : meshesOf), body = JSON.stringify(network);
    fs.writeFileSync(path.join(outDir, `${data.region}.json`), body);
    if (data.ready) index.regions.push({id: data.region, label: data.label, url: `models/blood-flow/${data.region}.json`});
    console.log(`Blood flow ${data.region}: ${r.vessels} vessels, ${r.joined} joints closed, ${r.gaps.length} open, ${network.owner.length} points, ${(body.length / 1024).toFixed(0)} KB.`);
    if (report) console.log(JSON.stringify(r, null, 1));
  }
}
if (dataDir === path.join(root, 'scripts/blood-flow/data')) fs.writeFileSync(path.join(root, 'app/mj-vessel-variation.json'), JSON.stringify(variationNotes(files.map(f => JSON.parse(fs.readFileSync(path.join(dataDir, f), 'utf8'))).filter(d => d.ready)), null, 1) + '\n');
fs.writeFileSync(path.join(outDir, 'index.json'), JSON.stringify(index));
console.log(`Blood flow: ${index.regions.length} regions on the site.`);
if (bad) process.exit(1);
