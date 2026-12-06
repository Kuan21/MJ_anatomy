// Reads a built organ detail package (public/models/organ/<organ>/, committed) so that another package can reuse its meshes and surface labels.
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';

const cache = new Map();
/** Mesh `key` of package `organ`: {positions, indices, zone?, line?} (zone and line are per-triangle labels when the package has them). */
export function organPart(organ, key) {
  if (!cache.has(organ)) {
    const dir = new URL(`../../public/models/organ/${organ}/`, import.meta.url);
    cache.set(organ, {json: JSON.parse(fs.readFileSync(new URL(`${organ}.json`, dir))), bin: gunzipSync(fs.readFileSync(new URL(`${organ}.bin.gz`, dir)))});
  }
  const {json, bin} = cache.get(organ), p = json.parts.find(x => x.id === key); if (!p) throw new Error(`Missing ${key} in the ${organ} package`);
  const cut = (off, n, T) => new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + n * T.BYTES_PER_ELEMENT));
  const nt = p.indexCount / 3;
  return {positions: cut(p.positions, p.vertexCount * 3, Float32Array), indices: cut(p.indices, p.indexCount, Uint32Array),
    zone: p.triZone !== undefined ? cut(p.triZone, nt, Uint8Array) : null, line: p.triLine !== undefined ? cut(p.triLine, nt, Uint8Array) : null};
}

/** Vertices of the triangles whose label (zone or line) passes `test`, as [x, y, z] (each vertex once). */
export function labelledVertices(m, channel, test) {
  const lab = m[channel], seen = new Set(), out = [];
  for (let t = 0; t < m.indices.length / 3; t++) if (test(lab[t])) for (let k = 0; k < 3; k++) { const v = m.indices[t * 3 + k]; if (!seen.has(v)) { seen.add(v); out.push([m.positions[v * 3], m.positions[v * 3 + 1], m.positions[v * 3 + 2]]); } }
  return out;
}

/** Mesh `name` of the BodyParts3D supplement (public/models/supplement/supplement-stream.json.gz, made by npm run build from the pinned source): {positions, indices}. */
export function supplementPart(name) {
  const models = new URL('../../public/models/', import.meta.url);
  if (!cache.has('#supplement')) cache.set('#supplement', JSON.parse(gunzipSync(fs.readFileSync(new URL('supplement/supplement-stream.json.gz', models)))));
  const s = cache.get('#supplement'), p = s.parts.find(x => x.name === name); if (!p) throw new Error(`Missing ${name} in the supplement`);
  const file = new URL('.' + s.chunks[p.chunk].url, new URL('../', models)), b = fs.existsSync(file) ? fs.readFileSync(file) : gunzipSync(fs.readFileSync(new URL(file.href + '.gz')));
  const cut = (off, n, T) => new T(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + n * T.BYTES_PER_ELEMENT));
  return {positions: cut(p.positions, p.vertexCount * 3, Float32Array), indices: cut(p.indices, p.indexCount, Uint32Array)};
}
