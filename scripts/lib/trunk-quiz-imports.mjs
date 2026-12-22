// Abdomen and pelvis-and-perineum quizzes: copies the structures that the organ detail catalogues hold (ligaments of the liver, the inguinal canal, the uterine tube …) into the region catalogue, so that
// they are asked with the region by default, and builds the wholes the model draws only in parts (liver, uterus, uterine tube). The names come from app/quiz/trunk-core.ts (TRUNK_IMPORTS, TRUNK_IMPORT_WHOLES).
// Run by scripts/prepare-quiz.mjs after every catalogue is written. The meshes are copied unchanged into new content-addressed packages.
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {gzipSync} from 'node:zlib';
import {quizModule} from '../quiz-modules.mjs';

export async function importTrunkStructures(models, output) {
  const core = await quizModule('app/quiz/trunk-core.ts'), trunk = await quizModule('app/quiz/trunk.ts');
  const read = short => JSON.parse(fs.readFileSync(new URL(`quiz-${short}.json`, models), 'utf8'));
  const sources = new Map(), source = short => { if (!sources.has(short)) sources.set(short, read(short)); return sources.get(short); };
  const report = [];
  for (const to of ['abdomen', 'pelvis']) source(to); // snapshots of the catalogues before anything is added to them
  const meshBytes = new Map();
  const bytesOf = (url) => { if (!meshBytes.has(url)) meshBytes.set(url, fs.readFileSync(new URL('public' + url, new URL('../../', import.meta.url)))); return meshBytes.get(url); };
  for (const to of ['abdomen', 'pelvis']) {
    const cat = JSON.parse(JSON.stringify(source(to))), have = new Set(cat.structures.map(s => core.coreKey(s.name))), haveIds = new Set(cat.structures.map(s => s.id));
    const items = [], added = [];
    const FROM_SECTION = {inguinal: 'wall', 'abdominal-wall': 'wall', diaphragm: 'retro', kidney: 'retro', 'liver-gallbladder': 'hpbs', 'duodenum-pancreas-spleen': 'hpbs'};
    const sectionOf = (name, system, sex, from) => to === 'abdomen' ? (system === 'trunkorgan' && FROM_SECTION[from] ? (/psoas/i.test(name) ? 'retro' : FROM_SECTION[from]) : trunk.abdomenSection(name, system)) : trunk.pelvisSection(name, system, sex);
    const layerOf = name => to === 'abdomen' ? trunk.abdomenLayerOf(name) : trunk.pelvisLayerOf(name);
    for (const group of core.TRUNK_IMPORTS.filter(g => g.to === to)) {
      const src = source(group.from), wanted = new Set(group.names);
      const sourceId = new Map(src.structures.map(s => [s.id, s]));
      for (const s of src.structures) {
        if (s.contextOnly || !wanted.has(core.coreKey(s.name))) continue;
        const key = core.coreKey(s.name);
        if (have.has(key)) { report.push(`${to}: ${s.name} already in the catalogue`); continue; }
        const system = s.system === 'viscera' ? 'trunkorgan' : s.system;
        const sex = group.from === 'uterus' ? 'female' : group.from === 'prostate' ? 'male' : s.sex;
        let id = s.id.replace(/^viscera:/, 'trunkorgan:'); if (haveIds.has(id)) id = `${id}|import`;
        const copy = {...s, imported: true, id, system, sections: [sectionOf(s.name, system, sex, group.from)], source: s.source === 'Organ detail' ? 'Organ detail' : s.source};
        if (sex) copy.sex = sex;
        const layer = system === 'trunkorgan' ? layerOf(s.name) : undefined; if (layer) copy.layer = layer; else delete copy.layer;
        for (const meshId of s.meshIds) {
          const pkg = src.packages.find(p => p.meshes.some(m => m.id === meshId)), mesh = pkg?.meshes.find(m => m.id === meshId);
          if (!mesh) throw Error(`import ${to}: mesh ${meshId} of ${s.name} (${group.from}) not found`);
          const raw = bytesOf(pkg.url);
          items.push({id: meshId, structureId: id, system: copy.system, side: pkg.side, vertexCount: mesh.vertexCount, indexCount: mesh.indexCount,
            positions: raw.subarray(mesh.positions, mesh.positions + mesh.vertexCount * 12), normals: raw.subarray(mesh.normals, mesh.normals + mesh.vertexCount * 6), indices: raw.subarray(mesh.indices, mesh.indices + mesh.indexCount * 4), pkgSide: pkg.side, pkgSystem: pkg.system});
        }
        cat.structures.push(copy); added.push(copy); haveIds.add(id);
      }
    }
    // wholes drawn as their parts
    for (const whole of core.TRUNK_IMPORT_WHOLES.filter(w => w.to === to)) {
      for (const side of whole.perSide ? ['left', 'right'] : ['midline']) {
        const parts = cat.structures.filter(a => !a.contextOnly && !a.parts && whole.parts.includes(core.coreKey(a.name)) && (side === 'midline' || a.side === side));
        if (parts.length !== (whole.perSide ? whole.parts.length : parts.length) || !parts.length) throw Error(`import ${to}: whole ${whole.name} (${side}) found ${parts.length} of ${whole.parts.length} parts`);
        const name = side === 'midline' ? whole.name : `${side === 'left' ? 'Left' : 'Right'} ${whole.name.toLowerCase()}`, chinese = side === 'midline' ? whole.chinese : `${side === 'left' ? '左' : '右'}${whole.chinese}`;
        const bounds = [[0, 1, 2].map(k => Math.min(...parts.map(p => p.bounds[0][k]))), [0, 1, 2].map(k => Math.max(...parts.map(p => p.bounds[1][k])))];
        const id = `trunkorgan:${name.toLowerCase()}`;
        if (haveIds.has(id)) throw Error(`import ${to}: ${id} exists`);
        const w = {id, name, chinese, system: 'trunkorgan', side, sections: [sectionOf(name, 'trunkorgan', whole.sex)], meshIds: [], parts: parts.map(p => p.id), bounds, source: 'Organ detail', imported: true};
        if (whole.sex) w.sex = whole.sex;
        const layer = layerOf(name); if (layer) w.layer = layer;
        cat.structures.push(w); haveIds.add(id); report.push(`${to}: whole ${name} drawn as ${parts.length} parts`);
      }
    }
    // packages of the copied meshes
    const short = to;
    for (const system of [...new Set(items.map(i => i.system))]) for (const side of [...new Set(items.filter(i => i.system === system).map(i => i.side))]) {
      let buffers = [], bytes = 0, meshes = [];
      const append = data => { const pad = (4 - bytes % 4) % 4; if (pad) { buffers.push(Buffer.alloc(pad)); bytes += pad; } const offset = bytes; buffers.push(Buffer.from(data)); bytes += data.length; return offset; };
      const flush = () => {
        if (!meshes.length) return;
        const buffer = Buffer.concat(buffers), hash = createHash('sha256').update(buffer).digest('hex').slice(0, 20), name = `quiz-${short}-in-${hash}.bin`, compressed = gzipSync(buffer, {level: 9});
        fs.writeFileSync(new URL(name, output), buffer); fs.writeFileSync(new URL(name + '.gz', output), compressed);
        cat.packages.push({system, side, url: '/models/stream/' + name, gzip: '/models/stream/' + name + '.gz', bytes, gzipBytes: compressed.length, meshes});
        buffers = []; bytes = 0; meshes = [];
      };
      for (const it of items.filter(i => i.system === system && i.side === side)) {
        if (bytes > 420000) flush();
        meshes.push({id: it.id, structureId: it.structureId, positions: append(it.positions), normals: append(it.normals), indices: append(it.indices), vertexCount: it.vertexCount, indexCount: it.indexCount});
      }
      flush();
    }
    fs.writeFileSync(new URL(`quiz-${to}.json`, models), JSON.stringify(cat));
    report.push(`${to}: ${added.length} structures copied in, now ${cat.structures.length}`);
  }
  return report;
}
