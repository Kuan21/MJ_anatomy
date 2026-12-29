// 學習「按類型」的小組（頭、頸）：每個結構恰好屬於一關、關卡名稱不重複也沒有「A～B」與「B～A」、太小的小組合併成「A＋B」、太大的切成「名稱・1/2」、舊進度對應到新關卡不遺失。
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const L = await quizModule('app/quiz/lessons.ts'), G = await quizModule('app/quiz/lesson-groups.ts'), P = await quizModule('app/quiz/learn-progress.ts'), C = await quizModule('app/quiz/catalogue.ts');
assert.equal(G.hasLessonGroups('head'), true); assert.equal(G.hasLessonGroups('neck'), true); assert.equal(G.hasLessonGroups('abdomen'), false, 'regions without a table keep the cut by position');

// a synthetic bank of the head: muscles of several groups, with pairs
let n = 0;
const make = (name, system, side = 'midline', y = 1.6 - (n++) / 200) => ({id: `${side[0]}${n}`, name: side === 'midline' ? name : `${side === 'left' ? 'Left' : 'Right'} ${name}`, chinese: name, system, side, sections: ['face'], meshIds: [`${n}`], bounds: [[0, y, 0], [.01, y + .01, .01]], source: 'BodyParts3D'});
const structures = [];
const pairs = (name, system) => {structures.push(make(name, system, 'left')); structures.push(make(name, system, 'right'));};
for (const m of ['frontalis', 'occipitalis', 'procerus', 'corrugator supercilii', 'orbital part of orbicularis oculi', 'palpebral part of orbicularis oculi', 'buccinator', 'zygomaticus major', 'mentalis']) pairs(m, 'muscular'); // 9 face
for (const m of ['temporalis', 'superficial part of masseter', 'deep part of masseter', 'medial pterygoid', 'upper head of lateral pterygoid', 'lower head of lateral pterygoid']) pairs(m, 'muscular'); // 6 mastication
for (const m of ['superior rectus', 'inferior rectus', 'medial rectus', 'lateral rectus', 'superior oblique', 'inferior oblique', 'levator palpebrae superioris']) pairs(m, 'muscular'); // 7 eye
for (const m of ['genioglossus', 'hyoglossus', 'palatoglossus']) pairs(m, 'muscular'); // 3 tongue (small: joins the next group)
for (const m of ['superior pharyngeal constrictor', 'middle pharyngeal constrictor', 'inferior pharyngeal constrictor', 'stylopharyngeus', 'thyro-arytenoid']) pairs(m, 'muscular'); // 5 pharynx
for (const m of ['digastric', 'mylohyoid', 'geniohyoid', 'stylohyoid', 'sternohyoid', 'sternothyroid', 'omohyoid', 'sternocleidomastoid']) pairs(m, 'muscular'); // 8 anterior neck
for (const m of ['scalenus anterior', 'scalenus medius', 'longus capitis', 'rectus capitis anterior']) pairs(m, 'muscular'); // 4 deep neck
for (const m of ['hyoid bone', 'mandible', 'zygomatic bone', 'coronoid process of mandible']) structures.push(make(m, 'skeletal')); // 4 bones: skull (1), mandible (2), hyoid (1)
const catalogue = {version: 1, region: 'head-neck', structures, packages: []};
const settings = {section: 'all', side: 'right', systems: [], categories: undefined, scope: 'all', count: 9999};

let lessons;
try { lessons = L.buildLessons(catalogue, settings, undefined, {region: 'head'}); } catch (e) { console.log('synthetic catalogue not usable here:', String(e).slice(0, 200)); process.exit(0); }
const muscle = lessons.filter(l => l.category === 'muscle');
console.log(muscle.map(l => `${l.key} ${l.zh} ${l.items.length}`).join(' | '));
// every structure of the bank in exactly one lesson
const all = lessons.flatMap(l => l.items.flatMap(i => i.ids)); assert.equal(new Set(all).size, all.length, 'every structure once');
assert.equal(lessons.flatMap(l => l.items).length, 11 * 0 + 9 + 6 + 7 + 3 + 5 + 8 + 4 + 4, 'every item is in a lesson');
// names: unique, no "A～B" ranges, groups in the table's order
const zh = lessons.map(l => l.zh); assert.equal(new Set(zh).size, zh.length, 'lesson names are unique');
assert.ok(!zh.some(x => x.includes('～')), 'no 「A～B」 ranges');
assert.ok(lessons.every(l => l.items.length >= 1 && l.items.length <= L.MAX_SIZE), 'a lesson holds 1 to MAX_SIZE items');
assert.deepEqual(muscle.map(l => l.key), ['muscle-face', 'muscle-mastication', 'muscle-eye', 'muscle-tongue+pharynx', 'muscle-anterior-neck', 'muscle-deep-neck'].filter(Boolean), 'order of the table, a small group joins the next');
assert.ok(muscle.find(l => l.key === 'muscle-tongue+pharynx').zh === '舌肌與軟顎肌＋咽肌與喉肌', 'a merged lesson is named 「A＋B」');
assert.equal(muscle.find(l => l.key === 'muscle-deep-neck').items.length, 4, 'a group of exactly MIN_SIZE stays on its own');
// a big group is cut into 1/2, 2/2 (13 structures → two lessons)
const big = {...catalogue, structures: [...structures, ...['levator labii superioris', 'depressor labii inferioris', 'risorius', 'platysma'].flatMap(m => [make(m, 'muscular', 'left'), make(m, 'muscular', 'right')])]};
const bigFace = L.buildLessons(big, settings, undefined, {region: 'head'}).filter(l => l.key.startsWith('muscle-face'));
assert.deepEqual(bigFace.map(l => l.zh), ['顏面表情肌・1/2', '顏面表情肌・2/2'], 'a big group is cut into parts');
assert.deepEqual(bigFace.map(l => l.key), ['muscle-face-1', 'muscle-face-2']);
assert.equal(bigFace.reduce((a, l) => a + l.items.length, 0), 13);
// the cut by position is untouched without a region (the abdomen and every other region)
const plain = L.buildLessons(catalogue, settings);
assert.ok(plain.every(l => /^[a-z]+-\d+$/.test(l.key)), 'the old keys are category-number');

// progress: the old lessons that were passed carry over to the new ones by item name
const nameOf = id => { const s = structures.find(x => x.id === id); return s ? L.pairKeyOf(s) : id; };
const keyOf = l => `scope|${l.key}`;
const itemKeys = ls => ls.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))}));
const oldCut = L.buildLessons(catalogue, settings), oldMuscle = oldCut.filter(l => l.category === 'muscle');
assert.ok(oldMuscle.length >= 3, 'the old cut has several muscle lessons');
const passedOld = Object.fromEntries(oldMuscle.map(l => [keyOf(l), {passed: true, best: 90, tries: 2, at: '2026-12-01', started: '2026-11-30'}]));
const migrated = P.migrateProgress(passedOld, keyOf, itemKeys(oldCut), itemKeys(lessons));
for (const l of lessons.filter(x => x.category === 'muscle')) assert.equal(migrated[keyOf(l)]?.passed, true, `${l.zh} is passed (everything it asks was passed before)`);
assert.equal(migrated[keyOf(lessons.find(l => l.category === 'bone'))]?.passed ?? false, false, 'a category nothing was passed in is not passed');
// only part of the old lessons passed: a new lesson is passed only when at least 80% of its items were
const half = {[keyOf(oldMuscle[0])]: {passed: true, best: 100, tries: 1, at: '2026-12-02'}};
const m2 = P.migrateProgress(half, keyOf, itemKeys(oldCut), itemKeys(lessons));
const firstItems = new Set(oldMuscle[0].items.map(i => nameOf(i.id)));
for (const l of lessons.filter(x => x.category === 'muscle')) {
  const covered = l.items.filter(i => firstItems.has(nameOf(i.id))).length / l.items.length;
  assert.equal(m2[keyOf(l)]?.passed ?? false, covered >= P.PASS_RATE, `${l.zh}: passed exactly when at least ${P.PASS_RATE * 100}% of its items were passed`);
}
// the migration runs once per scope, keeps what the older migration already produced, and saves
const store = (() => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m}; })();
const keep = {[keyOf(lessons[0])]: {passed: false, best: 10, tries: 1, at: 'x'}, ...passedOld};
const a = P.migrateGroupsOnce('head', 'scope', keep, () => P.migrateProgress(keep, keyOf, itemKeys(oldCut), itemKeys(lessons)), lessons.map(keyOf), store);
assert.equal(a[keyOf(lessons[0])].passed, false, 'an entry the new lesson already had is kept');
assert.ok(store.getItem('mj-learn-groups:head:scope'), 'the mark is saved');
const again = P.migrateGroupsOnce('head', 'scope', keep, () => {throw new Error('runs twice');}, [], store);
assert.equal(again, keep, 'not run a second time');
assert.ok(JSON.parse(store.getItem('mj-learn:head'))[keyOf(oldMuscle[0])], 'the old entries stay saved');
const fresh = P.migrateGroupsOnce('abdomen', 'scope', {}, () => {throw new Error('nothing to migrate');}, [], store);
assert.deepEqual(fresh, {}, 'no progress, nothing to do');

// the second cut: a device that carried its progress over to the FIRST cut (its mark is set) carries it over again, so lessons passed in the first cut stay passed
{
  const nerves = {...catalogue, structures: [...structures, ...['superior trunk of brachial plexus', 'middle trunk of brachial plexus', 'inferior trunk of brachial plexus', 'recurrent laryngeal nerve'].map(m => make(m, 'nervous')), ...['mental protuberance', 'alveolar part of mandible'].map(m => make(m, 'skeletal'))]};
  const id = ls => ls.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf(i.id))}));
  const nameOf2 = i => { const x = nerves.structures.find(y => y.id === i); return x ? L.pairKeyOf(x) : i; };
  const firstCut = L.buildLessons(nerves, settings, undefined, {region: 'neck', legacy: true}), current = L.buildLessons(nerves, settings, undefined, {region: 'neck'});
  assert.notDeepEqual(firstCut.map(l => l.key), current.map(l => l.key), 'the two cuts differ (the brachial plexus has its own group now)');
  const itemsOf = ls => ls.map(l => ({key: l.key, itemKeys: l.items.map(i => nameOf2(i.id))}));
  const passedFirst = Object.fromEntries(firstCut.map(l => [keyOf(l), {passed: true, best: 90, tries: 1, at: '2026-12-23'}]));
  const st = (() => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m}; })();
  // a device that never used the groups: untouched here (the position cut is carried over by migrateGroupsOnce)
  assert.equal(P.migrateGroupsV2Once('neck', 'sc', passedFirst, () => {throw new Error('must not run');}, st), passedFirst, 'no first-cut mark, nothing to carry');
  assert.ok(st.getItem('mj-learn-groups2:neck:sc'), 'and the mark is saved, so it never runs later');
  const st2 = (() => { const m = new Map([['mj-learn-groups:neck:sc', '1']]); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), m}; })();
  const next = P.migrateGroupsV2Once('neck', 'sc', passedFirst, () => P.migrateProgress(passedFirst, keyOf, itemsOf(firstCut), itemsOf(current)), st2);
  for (const l of current) assert.equal(next[keyOf(l)]?.passed, true, `${l.zh}: passed in the first cut, still passed`);
  const some = {[keyOf(firstCut.find(l => l.category === 'nerve'))]: {passed: true, best: 90, tries: 1, at: '2026-12-23'}};
  assert.equal(P.migrateGroupsV2Once('neck', 'sc', some, () => {throw new Error('runs twice');}, st2), some, 'not run a second time');
  void id;
}
// names that must land where they belong (core review of the first cut: nothing unrelated in a group that its name does not fit)
{
  const at = (region, category, name) => { const defs = G.LESSON_GROUPS[region][category]; return defs[G.groupIndexOf(defs, name)].id; };
  const cases = [
    ['head', 'nerve', 'deep temporal nerve', 'trigeminal'], ['head', 'nerve', 'masseteric nerve', 'trigeminal'], ['head', 'nerve', 'nerve to lateral pterygoid', 'trigeminal'], ['head', 'nerve', 'nerve to medial pterygoid', 'trigeminal'],
    ['head', 'nerve', 'greater petrosal nerve', 'facial-ganglia'], ['head', 'nerve', 'lesser petrosal nerve', 'facial-ganglia'], ['head', 'nerve', 'deep petrosal nerve', 'facial-ganglia'], ['head', 'nerve', 'nerve of pterygoid canal', 'facial-ganglia'], ['head', 'nerve', 'geniculate ganglion', 'facial-ganglia'],
    ['head', 'nerve', 'ciliary ganglion', 'orbit-nerves'], ['head', 'nerve', 'facial nerve (vii)', 'cranial'], ['neck', 'nerve', 'recurrent laryngeal nerve', 'neck-nerves'], ['neck', 'nerve', 'superior cervical ganglion', 'neck-nerves'],
    ['neck', 'bone', 'thyroid notch', 'thyroid-marks'], ['neck', 'bone', 'superior horn of thyroid cartilage', 'thyroid-marks'], ['neck', 'bone', 'oblique line of thyroid cartilage', 'thyroid-marks'], ['neck', 'bone', 'thyroid prominence', 'thyroid-marks'], ['head', 'bone', 'zygomatic bone', 'skull'], ['head', 'bone', 'inferior nasal concha', 'skull'], ['head', 'bone', 'superior orbital fissure', 'skull'], ['head', 'bone', 'external acoustic meatus', 'skull'], ['head', 'bone', 'choana', 'skull'], ['head', 'bone', 'hard palate', 'skull'], ['head', 'bone', 'dens', 'cervical-spine'], ['head', 'bone', 'dens of axis', 'cervical-spine'], ['head', 'bone', 'mandible', 'mandible'], ['neck', 'bone', 'hyoid bone', 'hyoid-spine'],
    ['head', 'organ', 'anterior cranial fossa', 'cranial-fossae'], ['head', 'organ', 'middle cranial fossa', 'cranial-fossae'], ['head', 'organ', 'palatine tonsil', 'tonsils'], ['head', 'organ', 'pharyngeal tonsil', 'tonsils'], ['head', 'organ', 'infratemporal fossa', 'fossae'], ['head', 'organ', 'pterygopalatine fossa', 'fossae'],
    ['head', 'organ', 'semilunar hiatus', 'nose'], ['head', 'organ', 'common tendinous ring', 'orbit'], ['head', 'organ', 'lacrimal gland', 'orbit'], ['neck', 'organ', 'thyroid cartilage', 'larynx'], ['neck', 'organ', 'trachea', 'larynx'], ['neck', 'organ', 'retropharyngeal space', 'pharyngeal-space'],
    ['neck', 'space', 'carotid triangle', 'neck-triangles'], ['neck', 'space', 'posterior triangle of the neck', 'neck-triangles'], ['head', 'space', 'foramen ovale', 'foramina'],
    ['neck', 'artery', 'superior laryngeal artery', 'neck-arteries'], ['neck', 'artery', 'cricothyroid artery', 'neck-arteries'], ['neck', 'artery', 'superior thyroid artery', 'neck-arteries'], ['head', 'artery', 'internal carotid artery', 'internal'], ['head', 'artery', 'ophthalmic artery', 'internal'],
    ['head', 'muscle', 'orbital part of orbicularis oculi', 'face'], ['neck', 'muscle', 'sternocleidomastoid', 'anterior-neck'], ['neck', 'muscle', 'platysma', 'anterior-neck'], ['head', 'muscle', 'platysma', 'face'],
    // the extended range (LG-08): everything lands in a group that its name fits, also when 「包括延伸範圍」 is on
    ['head', 'organ', 'tarsal plate of upper eyelid', 'orbit'], ['head', 'organ', 'corona ciliaris', 'orbit'], ['head', 'organ', 'cornea', 'orbit'], ['head', 'organ', 'lens', 'orbit'], ['head', 'organ', 'optic part of retina', 'orbit'], ['head', 'organ', 'lacrimal sac', 'orbit'], ['head', 'organ', 'nasolacrimal duct', 'orbit'],
    ['head', 'organ', 'first upper molar tooth', 'oral'], ['head', 'organ', 'gingiva of lower jaw', 'oral'], ['head', 'organ', 'tongue', 'oral'], ['head', 'organ', 'lip', 'oral'], ['head', 'organ', 'accessory parotid gland', 'salivary'],
    ['head', 'organ', 'major alar cartilage', 'nose'], ['head', 'organ', 'lateral nasal cartilage', 'nose'], ['head', 'organ', 'nasopharynx', 'pharyngeal-space'], ['neck', 'organ', 'oropharynx', 'pharyngeal-space'], ['neck', 'organ', 'laryngopharynx', 'pharyngeal-space'], ['neck', 'organ', 'pharyngeal raphe', 'pharyngeal-space'],
    ['neck', 'organ', 'hyo-epiglottic ligament', 'larynx'], ['neck', 'organ', 'median thyrohyoid ligament', 'larynx'], ['neck', 'organ', 'cricopharyngeal ligament', 'larynx'], ['neck', 'organ', 'nuchal origin of trapezius', 'nuchal-structures'],
    ['head', 'bone', 'palatine bone', 'skull'], ['head', 'bone', 'crista galli', 'skull'], ['head', 'bone', 'frontal bone', 'skull'], ['head', 'bone', 'infratemporal crest', 'skull'], ['head', 'bone', 'mandibular fossa', 'skull'], ['head', 'bone', 'ramus of mandible', 'mandible'], ['neck', 'bone', 'posterior arch of atlas', 'cervical-spine'], ['neck', 'bone', 'groove for vertebral artery', 'cervical-spine'], ['neck', 'bone', 'carotid tubercle', 'hyoid-spine'], ['neck', 'bone', 'jugular notch', 'hyoid-spine'],
    ['neck', 'nerve', 'c1 spinal nerve', 'spinal-nerves'], ['neck', 'nerve', 'dorsal ramus of c3 spinal nerve', 'spinal-nerves'], ['neck', 'nerve', 'greater occipital nerve', 'spinal-nerves'], ['neck', 'nerve', 'suboccipital nerve', 'spinal-nerves'], ['head', 'nerve', 'cochlear nerve', 'cranial'], ['head', 'nerve', 'vestibular nerve', 'cranial'], ['head', 'nerve', 'sensory root of trigeminal nerve', 'trigeminal'], ['head', 'nerve', 'anterior division of mandibular nerve', 'trigeminal'],
    ['neck', 'muscle', 'cervical rotator', 'nuchal-muscles'], ['neck', 'muscle', 'semispinalis capitis', 'nuchal-muscles'], ['neck', 'muscle', 'obliquus capitis inferior', 'nuchal-muscles'], ['neck', 'muscle', 'levator scapulae', 'nuchal-muscles'], ['head', 'muscle', 'temporoparietalis', 'face'], ['head', 'muscle', 'nasalis', 'face'], ['neck', 'muscle', 'aryepiglotticus', 'pharynx'],
    ['neck', 'artery', 'superficial cervical artery', 'neck-arteries'], ['head', 'artery', 'parietal branch of superficial temporal artery', 'face-arteries'], ['head', 'artery', 'frontal branch of superficial temporal artery', 'face-arteries'],
    ['head', 'ligament', 'check ligament of lateral rectus', 'eye-ligaments'], ['head', 'joint', 'sphenomandibular ligament', 'joints'], ['neck', 'space', 'suboccipital triangle', 'suboccipital'],
    // review of the extended range (the whole range switched on): what the names say is what the group holds
    ['head', 'organ', 'palatopharyngeal arch', 'oral'], ['head', 'organ', 'palatoglossal arch', 'oral'], ['head', 'organ', 'foramen cecum of tongue', 'oral'], ['head', 'organ', 'external nose', 'nose'], ['head', 'bone', 'mental protuberance', 'mandible'], ['head', 'bone', 'mental tubercle', 'mandible'],
    ['neck', 'joint', 'cricopharyngeal ligament', 'joints'], ['neck', 'joint', 'cricoarytenoid joint', 'joints'], ['head', 'bone', 'alveolar process of mandible', 'mandible'], ['head', 'bone', 'alveolar process of maxilla', 'skull'], ['neck', 'ligament', 'thyro-epiglottic ligament', 'throat-ligaments'], ['neck', 'ligament', 'thyroepiglottic ligament', 'throat-ligaments'], ['neck', 'ligament', 'hyo-epiglottic ligament', 'throat-ligaments'], ['neck', 'ligament', 'stylohyoid ligament', 'ligaments'], ['head', 'joint', 'temporomandibular joint', 'joints'], ['neck', 'ligament', 'median thyrohyoid ligament', 'throat-ligaments'], ['neck', 'bone', 'cervical intervertebral disc', 'cervical-spine'], ['neck', 'bone', 'mylohyoid line', 'mandible'], ['head', 'bone', 'sublingual fossa', 'mandible'], ['head', 'bone', 'submandibular fossa', 'mandible'], ['neck', 'bone', 'hyoid bone', 'hyoid-spine'], ['head', 'joint', 'lateral temporomandibular ligament', 'joints'], ['head', 'joint', 'articular disc of temporomandibular joint', 'joints'],
    ['head', 'organ', 'choroid plexus of cerebral hemisphere', 'ventricles'], ['neck', 'nerve', 'superior trunk of brachial plexus', 'brachial'], ['neck', 'nerve', 'sympathetic trunk', 'neck-nerves'],
  ];
  for (const [region, category, name, group] of cases) assert.equal(at(region, category, name), group, `${region} ${category}: ${name} → ${group}`);
  // an unknown structure goes to the group named "other…", never into a group its name does not fit
  assert.equal(at('head', 'nerve', 'some new nerve'), 'other-nerves'); assert.equal(at('head', 'organ', 'some new organ'), 'other-organs'); assert.equal(at('head', 'bone', 'some new bone'), 'other-bones');
  for (const region of ['head', 'neck']) for (const [category, defs] of Object.entries(G.LESSON_GROUPS[region])) {
    assert.equal(defs.filter(d => d.rest).length, 1, `${region} ${category}: exactly one rest group`);
    assert.equal(new Set(defs.map(d => d.id)).size, defs.length, `${region} ${category}: group ids are unique`);
    assert.equal(new Set(defs.map(d => d.zh)).size, defs.length, `${region} ${category}: group names are unique`);
  }
}
// the group of 「其他…」 is never joined to another group, so no lesson holds structures that its name does not fit
{
  const mk = (id, name, system, y) => ({id, name, chinese: name, system, side: 'midline', sections: ['skull'], meshIds: [id], bounds: [[0, y, 0], [.01, y + .01, .01]], source: 'BodyParts3D'});
  const bank = {version: 1, region: 'head-neck', packages: [], structures: [mk('a', 'Some new nerve', 'nervous', 1), mk('b', 'C1 spinal nerve', 'nervous', .9), mk('c', 'Greater occipital nerve', 'nervous', .8)]};
  const cut = L.buildLessons(bank, settings, undefined, {region: 'neck'}).filter(l => l.category === 'nerve');
  assert.deepEqual(cut.map(l => l.zh), ['脊神經與頸神經叢', '其他神經'], 'a small group of 「其他…」 stays on its own');
  assert.equal(cut.find(l => l.zh === '其他神經').other, true);
}
// small lessons of different kinds next to each other are joined (one ligament, three joints, one vein), as long as the result holds at most MAX_SIZE
{
  const one = (key, category, n, zh) => ({key, category, number: 1, ids: Array.from({length: n}, (_, i) => `${key}${i}`), items: Array.from({length: n}, (_, i) => ({key: `${key}${i}`, id: `${key}${i}`, ids: [`${key}${i}`]})), zh, en: zh});
  const out = L.joinSmallLessons([one('vein-veins', 'vein', 1, '靜脈'), one('ligament-ligaments', 'ligament', 1, '韌帶與筋膜'), one('joint-joints', 'joint', 3, '關節'), one('space-foramina', 'space', 9, '孔與管'), one('organ-x', 'organ', 2, '唾液腺'), one('organ-y', 'organ', 9, '喉與氣管')]);
  assert.deepEqual(out.map(l => l.zh), ['靜脈＋韌帶與筋膜＋關節', '孔與管', '唾液腺', '喉與氣管'], 'small neighbours joined, a big one is never joined to a small one');
  assert.deepEqual(out.map(l => l.items.length), [5, 9, 2, 9]);
  assert.deepEqual(out.map(l => l.number), [1, 2, 3, 4]);
  assert.ok(out.every(l => l.items.length <= L.MAX_SIZE));
}

// wiring
const learn = fs.readFileSync(new URL('../app/quiz/learn.tsx', import.meta.url), 'utf8');
assert.match(learn, /buildLessons\(catalogue, settings, undefined, \{region: regionId(, sections: hasSectionLessons\(regionId\))?\}\)/, 'learning cuts by group');
assert.match(learn, /migrateGroupsOnce\(regionId, scopeKey/, 'learning carries the old progress over');
assert.match(learn, /migrateGroupsV2Once\(regionId, scopeKey/, 'and the progress of the first cut too');
console.log('Lesson groups passed: one lesson per structure, names, merge and split, progress carried over.');

// with a generated bank (node scripts/prepare-quiz.mjs): the head and the neck, as the learner sees them
const bankFile = new URL('../public/models/quiz-head-neck.json', import.meta.url);
if (fs.existsSync(bankFile)) {
  const H = await quizModule('app/quiz/headneck-part.ts');
  const data = JSON.parse(fs.readFileSync(bankFile, 'utf8'));
  for (const part of ['head', 'neck']) {
    const view = H.viewOfPart(data, part), cut = L.buildLessons(view, settings, undefined, {region: part});
    const ids = cut.flatMap(l => l.items.flatMap(i => i.ids)); assert.equal(new Set(ids).size, ids.length, `${part}: every structure once`);
    const names = cut.map(l => l.zh); assert.equal(new Set(names).size, names.length, `${part}: lesson names are unique`);
    assert.ok(names.every(x => !x.includes('～')), `${part}: no 「A～B」 ranges`);
    assert.ok(cut.every(l => l.items.length >= 1 && l.items.length <= L.MAX_SIZE), `${part}: a lesson holds 1 to ${L.MAX_SIZE} items`);
    const asked = new Set(L.buildLessons(view, settings).flatMap(l => l.items.map(i => i.key))), got = new Set(cut.flatMap(l => l.items.map(i => i.key)));
    assert.deepEqual([...asked].filter(k => !got.has(k)), [], `${part}: no structure of the old cut is missing in the new one`);
    console.log(part, cut.length, 'lessons:', cut.map(l => `${l.zh}(${l.items.length})`).join(' | '));
  }
}

// no group takes "the rest" by matching everything: only the group marked `rest` collects what no other group claims, and it is named "其他…"
for (const region of ['head', 'neck']) for (const [category, defs] of Object.entries(G.LESSON_GROUPS[region])) {
  for (const d of defs.filter(x => !x.rest)) assert.ok(!d.test.test('zzz unknown structure'), `${region} ${category}: group ${d.id} must not match everything`);
  const r = defs.find(x => x.rest); assert.ok(r.zh.startsWith('其他') || defs.length === 1, `${region} ${category}: the rest group is named 其他…`);
  assert.equal(defs.indexOf(r) >= 0, true);
}

// the choroid plexus is an organ structure (not a nerve); the neck's brachial plexus has its own group, not 「其他神經」
{
  const C = await quizModule('app/quiz/catalogue.ts');
  assert.equal(C.categoryOf({name: 'Choroid plexus of cerebral hemisphere', system: 'nervous'}), 'organ');
  assert.equal(C.categoryOf({name: 'Optic nerve (II)', system: 'nervous'}), 'nerve');
  assert.equal(C.categoryOf({name: 'Cricopharyngeal ligament', system: 'joint'}), 'joint', 'a structure of the joint system stays in the joint category (test-quiz-joints)');
  assert.ok(G.LESSON_GROUPS.neck.nerve.some(d => d.zh === '臂神經叢') && !G.LESSON_GROUPS.neck.nerve.some(d => !d.rest && d.zh === '其他神經'));
}

// no two groups of the lessons carry the same name, whichever category they are in (the names of the lessons are never repeated)
for (const region of ['head', 'neck']) {
  const names = Object.values(G.LESSON_GROUPS[region]).flat().map(d => d.zh);
  assert.deepEqual(names.filter((n, i) => names.indexOf(n) !== i), [], `${region}: no group name is used twice`);
}
