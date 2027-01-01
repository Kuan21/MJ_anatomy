// Centrelines and outward directions of the nerves, for the mode「血流與神經走向」. 
//   node scripts/build-nerve-flow.mjs [--out=<file>] [--report]      (default: public/models/nerve-flow/nerves.json)
// Reads the class of every nerve from docs/nerve-direction-draft.md and where it leaves from scripts/nerve-flow/origins.txt. The network runs outwards from the brain and spinal cord;
// `sense` says how the signal runs on it: out (motor), in (sensory: the same lines, played backwards), both (mixed). Same measuring as the blood vessels: a joint that is open in the model stays open.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {loadFullAtlas} from './lib/full-atlas.mjs';
import {buildNetwork, dataProblems} from './blood-flow/network.mjs';

const root = fileURLToPath(new URL('../', import.meta.url)), read = f => fs.readFileSync(path.join(root, f)), arg = n => process.argv.find(a => a.startsWith(`--${n}=`))?.slice(n.length + 3);
const SENSE = {'感覺': 'in', '運動': 'out', '運動（內臟）': 'out', '混合': 'both', '混合（內臟）': 'both'};
export function readClasses(text = read('docs/nerve-direction-draft.md').toString('utf8')) {
  const out = new Map();
  for (const l of text.split('\n')) { const c = l.replace(/^\||\|\s*$/g, '').split(' | ').map(x => x.trim()); if (l.startsWith('| ') && c.length >= 6 && SENSE[c[2]]) out.set(c[0].toLowerCase(), {name: c[0], zh: c[1], class: c[2], sense: SENSE[c[2]], autonomic: c[5] !== '—' || c[2].includes('內臟')}); }
  return out;
}
export function readOrigins(text = read('scripts/nerve-flow/origins.txt').toString('utf8')) {
  const out = [];
  for (const l of text.split('\n')) {
    if (!l.includes(' < ') || l.startsWith('#')) continue;
    for (const c of l.includes('C1..C8') ? [1, 2, 3, 4, 5, 6, 7, 8] : [0]) { const [child, from] = l.trim().replaceAll('C1..C8', `C${c}`).split(' < '), [name, ...same] = child.split(' = '); out.push({name, same, from: from.split(', ')}); }
  }
  return out;
}

const key = n => n.toLowerCase().replace(/\.\d+$/, '');
/** {side: '' | 'left' | 'right', base} of a structure name of the atlas (Left x) or of the nerve stream (x.l.001) */
export function sideOf(name) { const n = key(name), a = n.match(/^(left|right) (.*)$/), b = n.match(/^(.*)\.(l|r)$/); return a ? {side: a[1], base: a[2]} : b ? {side: b[2] === 'l' ? 'left' : 'right', base: b[1]} : {side: '', base: n}; }

/** A mesh of the stream without a side in its name that lies wholly on one side of the body (the left is +x) belongs to that side. */
export function bySide(name, positions) { let lo = Infinity, hi = -Infinity; for (let i = 0; i < positions.length; i += 3) { lo = Math.min(lo, positions[i]); hi = Math.max(hi, positions[i]); } return lo > .005 ? `Left ${key(name)}` : hi < -.005 ? `Right ${key(name)}` : name; }

function main() {
  const classes = readClasses(), origins = readOrigins(), {atlas, geometry} = loadFullAtlas(), meshes = new Map(), put = (name, id, get) => { const {side, base} = sideOf(name), k = side + '|' + base; (meshes.get(k) ?? meshes.set(k, []).get(k)).push({id, get}); };
  for (const p of atlas.parts) if (p.kind !== 'region' && p.kind !== 'landmark') put(p.name, p.id, () => geometry(p));
  const stream = JSON.parse(read('public/models/nerve-stream.json')), cord = [];
  for (const chunk of stream.chunks) {
    const raw = zlib.gunzipSync(read('public' + chunk.url)), cut = (from, bytes) => raw.buffer.slice(raw.byteOffset + from, raw.byteOffset + from + bytes);
    for (const m of chunk.meshes) { const get = () => ({positions: new Float32Array(cut(m.positions, m.vertexCount * 12)), indices: new Uint32Array(cut(m.indices, m.indexCount * 4))}); if (/white matter of spinal cord/i.test(m.name)) cord.push({id: m.name, get}); else put(sideOf(m.name).side ? m.name : bySide(m.name, get().positions), m.name, get); }
  }
  const anchors = {'@brain': ['medulla oblongata', 'pons', 'midbrain'].flatMap(n => meshes.get('|' + n) ?? []), '@cord': cord}, title = {left: 'Left ', right: 'Right ', '': ''};
  const own = (o, side) => [o.name, ...o.same].flatMap(n => meshes.get(side + '|' + n.toLowerCase()) ?? []), byName = new Map(origins.map(o => [o.name.toLowerCase(), o]));
  const drawn = new Map(), noMesh = [];
  for (const o of origins) { const sides = ['left', 'right', ''].filter(s => own(o, s).length); if (!sides.length) noMesh.push(o.name); for (const side of sides) drawn.set(title[side] + o.name, {o, side}); }
  /** the structures a nerve leaves on its own side; one without a mesh passes the question on to its own origin */
  const parents = (o, side, seen = new Set()) => [...new Set(o.from.flatMap(n => {
    if (n[0] === '@') return [n]; const p = byName.get(n.toLowerCase()); if (!p || seen.has(p.name)) return []; seen.add(p.name);
    const hit = (side ? [side, ''] : ['', 'left', 'right']).filter(s => drawn.has(title[s] + p.name)).map(s => title[s] + p.name);
    return hit.length ? side ? hit.slice(0, 1) : hit : parents(p, side, seen);
  }))];
  const vessels = [...drawn].map(([name, {o, side}]) => ({name, kind: 'artery', upstream: parents(o, side), downstream: [], connected: true})), index = new Map(vessels.map(v => [v.name, v]));
  for (const v of vessels) for (const u of v.upstream) index.get(u)?.downstream.push(v.name);
  const data = {version: 1, region: 'nerves', label: {en: 'Nerves', zh: '神經'}, ready: false, vessels}, problems = dataProblems(data); if (problems.length) throw new Error(problems.slice(0, 10).join('\n'));
  const geo = new Map(), meshesOf = name => { if (!geo.has(name)) { const d = drawn.get(name); geo.set(name, (anchors[name] ?? (d ? own(d.o, d.side) : [])).map(m => { const g = m.get(); return {id: m.id, positions: g.positions, indices: g.indices}; })); } return geo.get(name); };
  const {network, report} = buildNetwork(data, meshesOf);
  network.vessels.forEach((v, i) => { const c = classes.get(drawn.get(vessels[i].name).o.name.toLowerCase()); v.kind = 'nerve'; Object.assign(v, {zh: ({left: '左', right: '右'}[drawn.get(vessels[i].name).side] ?? '') + c.zh, sense: c.sense}, c.class.includes('內臟') ? {visceral: true} : {}); });
  const body = JSON.stringify(network); const out = path.resolve(arg('out') ?? path.join(root, 'public/models/nerve-flow/nerves.json')); fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, body);
  const apart = report.gaps.filter(g => g.from !== g.to);
  console.log(`Nerves: ${vessels.length} structures of ${origins.length} names, ${report.joined} joints closed, ${apart.length} open, ${report.gaps.length - apart.length} in several pieces, ${network.owner.length} points, ${(body.length / 1024).toFixed(0)} KB (${(zlib.gzipSync(body).length / 1024).toFixed(0)} KB packed).`);
  console.log('without a mesh:', noMesh.join('; ') || 'none');
  if (process.argv.includes('--report')) { console.log('open joints (mm):\n' + apart.sort((a, b) => (b.mm ?? 999) - (a.mm ?? 999)).map(g => `${g.mm}  ${g.from} > ${g.to}`).join('\n')); for (const k of ['missing', 'unreached', 'turns', 'moved', 'unsure', 'thin', 'flank']) console.log(k, report[k].length, JSON.stringify(report[k]).slice(0, 1500)); }
}
if (process.argv[1] === fileURLToPath(import.meta.url)) main();
