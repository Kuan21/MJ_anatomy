// The names of the atlas concepts, ready to search: the page builds its first search index from this small file (and search-extras) the moment it opens, without waiting for the atlas, the facial/supplement/... packages and the profile of every
// concept to be processed on a busy main thread (on a slow screen that wait was minutes). Run it after every package of the atlas is built (it merges them like the page does), see scripts/checks/check.d/20261229-search-names.txt and the prebuild chain.
import fs from 'node:fs';
import {gzipSync, gunzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const models = new URL('../public/models/', import.meta.url), read = f => fs.readFileSync(new URL(f, models));
{
  const {structureProfile} = await quizModule('app/mj-structure-info.ts'), {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts'), {mergeAtlasStreams} = await quizModule('app/mj-facial-atlas.ts');
  const rd = f => JSON.parse(gunzipSync(read(f))), streams = [];
  for (const f of ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'vessel-ends/vessel-ends-stream.json.gz', 'paokao/paokao-stream.json.gz']) {
    try { streams.push(rd(f)); } catch { /* package not built yet: the run after all packages (npm run build) writes the complete file */ }
  }
  const atlas = mergeAtlasStreams(normalizeAtlasSystems(rd('atlas-stream.json.gz')), streams), parts = new Map(atlas.parts.map(p => [p.id, p]));
  const names = atlas.concepts.map(c => {
    const p = c.elements.map(id => parts.get(id)).find(Boolean), profile = p ? structureProfile(c.name, p.system, p) : undefined;
    return {i: c.id, n: c.name, p: c.elements, e: profile?.english ?? c.name, z: profile?.chinese};
  });
  fs.writeFileSync(new URL('search-names.json.gz', models), gzipSync(Buffer.from(JSON.stringify(names)), {level: 9}));
  console.log(`Search names: ${names.length} atlas concepts for the first search index.`);
}
