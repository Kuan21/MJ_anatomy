// The page builds its first search index from search-names.json.gz and search-extras.json.gz (no atlas needed) and keeps it as the only index: it must answer exactly like the index built from the whole atlas.
// Runs after scripts/prepare-search-names.mjs (every package of the atlas is built by then).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';
const {buildSearchIndex, querySearchIndex} = await quizModule('app/mj-search.ts');
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const {mergeAtlasStreams} = await quizModule('app/mj-facial-atlas.ts');
const models = new URL('../public/models/', import.meta.url), read = f => JSON.parse(gunzipSync(fs.readFileSync(new URL(f, models))));
{
  const names = read('search-names.json.gz');
  {
    const quickSources = names.map(c => ({concept: {id: c.i, name: c.n, elements: c.p}, english: c.e, chinese: c.z}));
    for (const x of read('search-extras.json.gz')) { const profile = structureProfile(x.n, x.s); quickSources.push({concept: {id: `extra:${x.k}:${x.raw ?? x.n}`, name: x.n, elements: []}, english: profile.english ?? x.n, chinese: x.z ?? profile.chinese, kind: x.k, group: x.g, organ: x.o}); }
    const quick = buildSearchIndex(quickSources);
    // the index the page builds from the whole atlas (every package it merges, as in app/mj-facial-atlas.ts)
    const pkgs = []; for (const f of ['facial/facial-stream.json.gz', 'supplement/supplement-stream.json.gz', 'female/female-stream.json.gz', 'serous/serous-stream.json.gz', 'vessel-ends/vessel-ends-stream.json.gz', 'paokao/paokao-stream.json.gz']) { try { pkgs.push(read(f)); } catch { /* not built */ } }
    const whole = mergeAtlasStreams(normalizeAtlasSystems(read('atlas-stream.json.gz')), pkgs), wholeParts = new Map(whole.parts.map(p => [p.id, p]));
    const wholeSources = whole.concepts.map(c => { const p = c.elements.map(id => wholeParts.get(id)).find(Boolean), profile = p ? structureProfile(c.name, p.system, p) : undefined; return {concept: c, english: profile?.english ?? c.name, chinese: profile?.chinese}; });
    for (const q of quickSources.filter(x => x.kind)) wholeSources.push(q);
    const index = buildSearchIndex(wholeSources);
    assert.equal(quick.length, index.length, 'the names index has the same entries');
    for (const q of ['latiss', '闊背', '背闊肌', 'median nerve', '正中神經', 'rectus', '腹直肌', 'femur', '股骨', 'vertebral artery', '椎動脈', 'heart', 'ventricle', 'ulnar nerve', '尺神經', 'FMA13358', 'facial', '顏面', 'cranial nerve'])
      assert.deepEqual(querySearchIndex(quick, q, 50).map(e => e.concept.id), querySearchIndex(index, q, 50).map(e => e.concept.id), `"${q}": same results, same order`);
  }
}

console.log('Search names passed: the first index (names file + extras) answers like the index built from the whole atlas.');
