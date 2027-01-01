// The atlas as the app sees it at run time (source overrides applied, facial, supplement, female, serous, vessel-end and schematic streams appended), with a reader for each part's geometry.
import fs from 'node:fs';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';
import {LARYNX_REPAIR, repairSheet, repairPasses} from './larynx-repair.mjs';
import {packedNormals} from './mesh-smooth.mjs';
const root = new URL('../../', import.meta.url), file = f => fileURLToPath(new URL(f, root));
const readJson = f => JSON.parse(f.endsWith('.gz') ? zlib.gunzipSync(fs.readFileSync(file(f))) : fs.readFileSync(file(f), 'utf8'));
// VESSEL_ENDS_MANIFEST=<file>: read the vessel-ends manifest from another file (to measure an earlier state of the connectors against the same meshes)
const readStream = s => s.startsWith('vessel-ends') && process.env.VESSEL_ENDS_MANIFEST ? JSON.parse(zlib.gunzipSync(fs.readFileSync(process.env.VESSEL_ENDS_MANIFEST))) : readJson('public/models/' + s);
export const STREAMS = ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'vessel-ends/vessel-ends-stream.json.gz', 'paokao/paokao-stream.json.gz'];
export function loadFullAtlas({streams = STREAMS} = {}) {
  const atlas = readJson('public/models/atlas.json'), over = readJson('app/anatomy-source-overrides.json'), ex = new Set(over.exclude);
  const parts = atlas.parts.filter(p => !ex.has(p.id)).map(p => ({...p, ...(over.parts[p.id] || {})})), chunks = [...atlas.chunks];
  for (const s of streams) { const j = readStream(s), off = chunks.length; for (const p of j.parts) parts.push({...p, chunk: off + p.chunk, stream: s.split('/')[0]}); chunks.push(...j.chunks); }
  const cache = new Map(), buf = i => { if (!cache.has(i)) cache.set(i, fs.readFileSync(file('public' + chunks[i].url))); return cache.get(i); };
  // A vessel the stream step swept again (scripts/lib/vessel-resweep.mjs) is read as it is delivered (the swept tube), not as the crumpled source mesh: the audits and checks then measure what the viewer shows.
  const swept = (() => { try { const ids = new Set(Object.keys(JSON.parse(fs.readFileSync(file('work/resweep-ends.json'), 'utf8')))); /* a vessel whose coincident faces were moved apart in the stream step (scripts/lib/coincident-offset.mjs) is read as delivered as well */ const stream = readJson('public/models/atlas-stream.json'), cache2 = new Map(), buf2 = i => { if (!cache2.has(i)) cache2.set(i, fs.readFileSync(file('public' + stream.chunks[i].url))); return cache2.get(i); }; const out = new Map(); for (const q of stream.parts) if ((ids.has(q.id) && q.resweep) || q.coincidentOffset || q.fragmentLinks) { const b = buf2(q.chunk); let positions; if (q.pq) { const u = new Uint16Array(b.buffer.slice(b.byteOffset + q.positions, b.byteOffset + q.positions + q.vertexCount * 6)); positions = Float32Array.from(u, (v, i) => q.pq[i % 3] + v * q.pq[3 + i % 3]); } else positions = new Float32Array(b.buffer.slice(b.byteOffset + q.positions, b.byteOffset + q.positions + q.vertexCount * 12)); const indices = q.u16 ? Uint32Array.from(new Uint16Array(b.buffer.slice(b.byteOffset + q.indices, b.byteOffset + q.indices + q.indexCount * 2))) : new Uint32Array(b.buffer.slice(b.byteOffset + q.indices, b.byteOffset + q.indices + q.indexCount * 4)); out.set(q.id, {positions, indices, normals: packedNormals(positions, indices)}); } return out; } catch { return null; } })();
  const geometry = p => { if (!p.stream && swept?.has(p.id)) return swept.get(p.id); const g = rawGeometry(p); if (p.stream || !LARYNX_REPAIR.has(p.id)) return g; const r = repairSheet(g.positions, g.indices, {passes: repairPasses(p.id)}); return {positions: r.positions, indices: r.indices, normals: r.normals}; };
  const rawGeometry = p => { const b = buf(p.chunk); return {positions: new Float32Array(b.buffer, b.byteOffset + p.positions, p.vertexCount * 3).slice(), indices: new Uint32Array(b.buffer, b.byteOffset + p.indices, p.indexCount).slice(), normals: new Int16Array(b.buffer, b.byteOffset + p.normals, p.vertexCount * 3).slice()}; };
  return {atlas: {...atlas, parts, chunks}, geometry, rawGeometry};
}
