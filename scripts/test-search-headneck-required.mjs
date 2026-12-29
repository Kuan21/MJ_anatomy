// RG-06 (head and neck): every required head-and-neck name is found by the main search, either as a structure or alias of its own or
// through a related search (the closest structures, app/mj-related-search.json). The names the site does not model at all are listed below
// and must still find nothing, so that adding one of them is noticed and the list shrinks. Prints pass/fail and counts only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {quizModule} from './quiz-modules.mjs';

const {buildSearchIndex, querySearchIndex} = await quizModule('app/mj-search.ts');
const {relatedResults, unmodeledFor, UNMODELED_ENTRIES} = await quizModule('app/mj-related-search.ts');
const {structureProfile} = await quizModule('app/mj-structure-info.ts');
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const {mergeAtlasStreams} = await quizModule('app/mj-facial-atlas.ts');
const models = new URL('../public/models/', import.meta.url), read = f => JSON.parse(gunzipSync(fs.readFileSync(new URL(f, models))));
const STREAMS = [...fs.readFileSync(new URL('../app/mj-facial-atlas.ts', import.meta.url), 'utf8').matchAll(/\['([^']*-stream\.json\.gz)'/g)].map(m => m[1]);
const atlas = mergeAtlasStreams(normalizeAtlasSystems(read('atlas-stream.json.gz')), STREAMS.map(read));
const parts = new Map(atlas.parts.map(p => [p.id, p]));
const sources = atlas.concepts.map(c => {
  const p = c.elements.map(id => parts.get(id)).find(Boolean), profile = p ? structureProfile(c.name, p.system, p) : undefined;
  return {concept: c, english: profile?.english ?? c.name, chinese: profile?.chinese};
});
for (const x of read('search-extras.json.gz')) {
  const profile = structureProfile(x.n, x.s);
  sources.push({concept: {id: `extra:${x.k}:${x.raw ?? x.n}`, name: x.n, elements: []}, english: profile.english ?? x.n, chinese: x.z ?? profile.chinese, kind: x.k, organ: x.o});
}
const index = buildSearchIndex(sources);
const finds = q => querySearchIndex(index, q, 50).length > 0 || !!relatedResults(index, q);

// [Chinese, English] of the required names that the main search used to miss
const FOUND = [
  ['額葉', 'Frontal lobe'], ['頂葉', 'Parietal lobe'], ['顳葉', 'Temporal lobe'], ['間腦', 'Diencephalon'], ['四疊體', 'Corpora quadrigemina'],
  ['嗅球', 'Olfactory bulb'], ['大腦縱裂', 'Longitudinal fissure'], ['硬腦膜', 'Dura mater'], ['腦膜層', 'Meningeal layer'],
  ['硬腦膜靜脈竇', 'Dural venous sinuses'], ['大腦動脈環', 'Cerebral arterial circle'], ['大腦動脈環', 'Circle of Willis'], ['副鼻竇', 'Paranasal sinuses'],
  ['恆齒', 'Permanent teeth'], ['卵圓窗', 'Oval window'], ['圓窗', 'Round window'], ['耳蝸孔', 'Helicotrema'], ['界溝', 'Terminal sulcus'],
  ['顱頂腱膜', 'Epicranial aponeurosis'], ['內喉神經', 'Internal laryngeal nerve'], ['外喉神經', 'External laryngeal nerve'], ['頸胸神經節', 'Cervicothoracic ganglion'],
  ['頸橫動脈深支', 'Deep branch of transverse cervical artery'], ['頸橫動脈淺支', 'Superficial branch of transverse cervical artery'],
  ['懸壅垂肌', 'Musculus uvulae'], ['玻璃狀液', 'Vitreous humor'], ['小帶纖維', 'Zonular fibers'], ['角膜緣', 'Corneal limbus'],
  ['顳肌神經', 'Temporalis nerve'], ['腦膜分支', 'Meningeal nerve of V3'], ['外翼板', 'Lateral pterygoid plate'], ['枕內隆突', 'Internal occipital protuberance'],
  ['結膜', 'Conjunctiva'], ['瞼結膜', 'Palpebral conjunctiva'], ['半規管', 'Semicircular canal'], ['半規導管', 'Semicircular duct'], ['後顱窩', 'Posterior cranial fossa'],
];
// not modeled anywhere on the site (main atlas, brain, eye and ear modes): left for a model, not given a made-up closest structure
const NOT_MODELED = [
  ['蜘蛛膜', 'Arachnoid mater'], ['軟腦膜', 'Pia mater'], ['蜘蛛膜下腔', 'Subarachnoid space'], ['小腦延腦池', 'Cerebellomedullary cistern'],
  ['大池', 'Cisterna magna'], ['硬膜外腔', 'Epidural space'], ['骨膜層', 'Periosteal layer'], ['中腦膜動脈', 'Middle meningeal artery'], ['翼靜脈叢', 'Pterygoid plexus'],
];
let n = 0;
for (const [zh, en] of FOUND) { assert.ok(finds(zh), `search finds ${zh}`); assert.ok(finds(en), `search finds ${en}`); n += 2; }
// the shown name of the structure an alias finds is the site's own: an alias never renames
assert.ok(querySearchIndex(index, '內喉神經', 50).some(e => e.chinese?.endsWith('上喉神經內支')), '內喉神經 finds the internal branch of the superior laryngeal nerve');
assert.ok(querySearchIndex(index, '頸橫動脈深支', 50).some(e => e.chinese?.endsWith('肩胛背動脈')), '頸橫動脈深支 finds the dorsal scapular artery');
assert.ok(querySearchIndex(index, '頸胸神經節', 50).some(e => e.chinese?.endsWith('下頸交感神經節')), '頸胸神經節 finds the inferior cervical ganglion');
for (const [zh, en] of NOT_MODELED) assert.ok(!relatedResults(index, zh) && !relatedResults(index, en), `${en} has no made-up related entry`);
// searching a name without a model says so (app/search-panel.tsx shows the note and no rows), instead of listing structures that only share a
// word with it: 'Middle meningeal artery' used to list the meningeal branch of the maxillary nerve
for (const [zh, en] of NOT_MODELED) for (const q of [zh, en, en.toLowerCase()]) assert.ok(unmodeledFor(q), `${q} is announced as not modeled`);
assert.ok(querySearchIndex(index, 'Middle meningeal artery', 50).length > 0, 'the ordinary search alone still matches a word of it (so the note is needed)');
// the list only holds names the site really lacks: no structure of the index has one of them as its own name, and no related entry uses one
const fold = s => s.toLowerCase().replace(/[\s\-–]+/g, '');
const own = new Set(index.flatMap(e => [e.english, e.chinese].filter(Boolean).map(s => fold(s.replace(/^(left|right)\s+|^[左右]/i, '')))));
for (const e of UNMODELED_ENTRIES) for (const t of [e.en, e.zh, ...(e.more ?? [])]) {
  assert.ok(!own.has(fold(t)), `${t} is a structure of the site, not a missing one`);
  assert.ok(!relatedResults(index, t), `${t} is not also a related search`);
}
assert.ok(!unmodeledFor('Middle meningeal') && !unmodeledFor('meningeal'), 'only the whole name is announced, a part of it searches as usual');
console.log(`Head-and-neck required search OK: ${n} names found, ${NOT_MODELED.length} not modeled (listed for a model, and the search says so).`);
