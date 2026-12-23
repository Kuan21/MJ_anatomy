// The search index: every structure is findable by its English name, Chinese name (all accepted spellings), alias and FMA id; at most 50 results;
// and a query is fast enough that typing never waits on it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';

const {buildSearchIndex, querySearchIndex, conceptMatches} = await quizModule('app/mj-search.ts');
const {cranialQuery, matchesCranial, CRANIAL_NERVES} = await quizModule('app/mj-cranial-search.ts');
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const {mergeAtlasStreams} = await quizModule('app/mj-facial-atlas.ts');
const models = new URL('../public/models/', import.meta.url), read = f => JSON.parse(gunzipSync(fs.readFileSync(new URL(f, models))));
const atlas = mergeAtlasStreams(normalizeAtlasSystems(read('atlas-stream.json.gz')), [read('facial/facial-stream.json.gz'), read('supplement/supplement-stream.json.gz')]);
const parts = new Map(atlas.parts.map(p => [p.id, p]));
const sources = atlas.concepts.map(c => {
  const p = c.elements.map(id => parts.get(id)).find(Boolean), profile = p ? structureProfile(c.name, p.system, p) : undefined;
  return {concept: c, english: profile?.english ?? c.name, chinese: profile?.chinese, profile};
});
for (const x of read('search-extras.json.gz')) {
  const profile = structureProfile(x.n, x.s);
  sources.push({concept: {id: `extra:${x.k}:${x.raw ?? x.n}`, name: x.n, elements: []}, english: profile.english ?? x.n, chinese: x.z ?? profile.chinese, kind: x.k, organ: x.o});
}
const index = buildSearchIndex(sources);
const top = (q, n = 5) => querySearchIndex(index, q, 50).slice(0, n);
let checks = 0;
const ok = (cond, msg) => { assert.ok(cond, msg); checks++; };
// the name itself before the longer names that contain it
ok(/thalamus$/i.test(top('Thalamus', 1)[0].english) && !/hypo/i.test(top('Thalamus', 1)[0].english), 'Thalamus lists the thalamus first');
ok(top('視丘', 1)[0].chinese.endsWith('視丘'), '視丘 lists the thalamus first');
// short forms and dotted abbreviations
for (const [q, want] of [['ICA', 'internal carotid artery'], ['SCM', 'sternocleidomastoid'], ['IVC', 'inferior vena cava'], ['SMA', 'superior mesenteric artery'], ['Inf. epigastric a.', 'inferior epigastric artery'], ['inf. epigastric a', 'inferior epigastric']]) {
  const hits = top(q, 3); ok(hits.length > 0 && hits.every(h => h.english.toLowerCase().includes(want)), `${q} finds ${want}: ${hits.map(h => h.english).join(', ')}`);
}
ok(!top('ICA', 10).some(h => /vertebra|arch/i.test(h.english)), 'ICA does not match inside other words');
// a structure found in two models is listed once
for (const q of ['abducens nerve', '外旋神經', 'facial nerve', 'vagus nerve', 'accessory nerve']) {
  const seen = new Set();
  for (const h of querySearchIndex(index, q, 50)) { const key = `${h.english.toLowerCase()}|${h.chinese ?? ''}`; ok(!seen.has(key), `${q}: ${h.english} is listed once`); seen.add(key); }
}
// structures that only an organ detail mode draws are found and say which mode
const organHits = (q, organ) => querySearchIndex(index, q, 50).filter(h => h.kind === 'organ' && h.organ === organ);
for (const [q, organ] of [['Fundus of stomach', 'stomach'], ['胃底', 'stomach'], ['腎盂', 'kidney'], ['Renal pelvis', 'kidney'], ['Falciform ligament', 'liver-gallbladder'], ['鐮狀韌帶', 'liver-gallbladder']]) ok(organHits(q, organ).length > 0, `${q} is found in the ${organ} detail mode`);
const extras = read('search-extras.json.gz').filter(x => x.k === 'organ');
ok(extras.length > 200 && extras.every(x => x.o && x.z), 'organ detail structures carry their mode and Chinese name');
console.log(`search fixes passed: ${checks} checks (${extras.length} organ detail structures searchable)`);
