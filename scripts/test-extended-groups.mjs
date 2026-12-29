// 頭、頸的「延伸範圍」分組：每個延伸結構只屬一組；預設（沒有打開任何組）題庫與沒有分組之前完全相同；打開一組只加入該組的延伸結構；學習、Quiz、模擬考三處都接上。
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const G = await quizModule('app/quiz/extended-groups.ts'), C = await quizModule('app/quiz/catalogue.ts'), S = await quizModule('app/quiz/setup.ts'), L = await quizModule('app/quiz/lessons.ts'), E = await quizModule('app/quiz/exam-setup.ts');

// the five groups, in the order the owner gave
assert.deepEqual(G.EXT_GROUPS.map(g => g.label), ['骨性結構', '口腔', '鼻腔', '脊柱與頸後', '其他']);
assert.deepEqual([...G.GROUPED_REGIONS].sort(), ['head', 'head-neck', 'neck']);
assert.equal(G.isGroupedRegion('abdomen'), false);

// rules: examples of every group (names of the extended range of the head and neck bank)
const cases = [
  ['Frontal bone', 'skeletal', 'bone'], ['Greater wing of sphenoid bone', 'skeletal', 'bone'], ['Mastoid process', 'skeletal', 'bone'], ['Angle of mandible', 'skeletal', 'bone'], ['Superior nuchal line', 'skeletal', 'bone'], ['Jugular notch', 'skeletal', 'bone'],
  ['Upper central incisor tooth', 'headorgan', 'oral'], ['Gingiva of lower jaw', 'headorgan', 'oral'], ['Tongue', 'headorgan', 'oral'], ['Lip', 'headorgan', 'oral'], ['Accessory parotid gland', 'headorgan', 'oral'], ['Pterygomandibular raphe', 'headorgan', 'oral'], ['Stylomandibular ligament', 'joint', 'oral'], ['Sphenomandibular ligament', 'joint', 'oral'],
  ['Major alar cartilage', 'headorgan', 'nasal'], ['Lateral nasal cartilage', 'headorgan', 'nasal'], ['Nasopharynx', 'headorgan', 'nasal'], ['Nasalis', 'muscular', 'nasal'],
  ['Fourth cervical vertebra', 'skeletal', 'spine'], ['Intervertebral disk of axis', 'skeletal', 'spine'], ['Posterior arch of atlas', 'skeletal', 'spine'], ['Spinous process of axis', 'skeletal', 'spine'], ['C3 spinal nerve', 'nervous', 'spine'], ['Dorsal ramus of C2 spinal nerve', 'nervous', 'spine'], ['Suboccipital nerve', 'nervous', 'spine'], ['Greater occipital nerve', 'nervous', 'spine'],
  ['Obliquus capitis inferior', 'muscular', 'spine'], ['Rectus capitis posterior major', 'muscular', 'spine'], ['Semispinalis capitis', 'muscular', 'spine'], ['Splenius capitis', 'muscular', 'spine'], ['Suboccipital triangle', 'space', 'spine'],
  ['Cornea', 'headorgan', 'other'], ['Lacrimal sac', 'headorgan', 'other'], ['Median thyrohyoid ligament', 'headorgan', 'other'], ['Lateral thyrohyoid ligament', 'headorgan', 'other'], ['Cochlear nerve', 'nervous', 'other'], ['Superficial cervical artery', 'arterial', 'other'], ['Oropharynx', 'headorgan', 'other'], ['Nasolacrimal duct', 'headorgan', 'other'], ['Lacrimal canaliculus', 'headorgan', 'other'],
];
for (const [name, system, group] of cases) assert.equal(G.extGroupOf(name, system), group, `${name} → ${group}`);
assert.equal(G.extGroupOf('Left Mastoid process', 'skeletal'), G.extGroupOf('Right Mastoid process', 'skeletal'), 'left and right are one group');
assert.deepEqual(G.cleanGroups(['oral', 'x', 'bone', 'oral']), ['bone', 'oral'], 'saved groups: known ids once, in order');
assert.deepEqual(G.cleanGroups('bone'), [], 'anything but a list is dropped');

// the pool: nothing on = the pool as before the groups; a group adds its own extended structures only; the default structures never change
const make = (id, name, system, extension) => ({id, name, chinese: name, system, side: 'midline', sections: ['skull'], meshIds: [id], bounds: [[0, 1, 0], [.01, 1.01, .01]], source: 'BodyParts3D', ...(extension ? {extension: true} : {})});
const structures = [make('d1', 'Mandible', 'skeletal'), make('d2', 'Facial nerve (vii)', 'nervous'), make('e1', 'Frontal bone', 'skeletal', true), make('e2', 'Tongue', 'headorgan', true), make('e3', 'Major alar cartilage', 'headorgan', true), make('e4', 'C3 spinal nerve', 'nervous', true), make('e5', 'Cornea', 'headorgan', true)];
const settings = extra => ({section: 'all', side: 'both', systems: [], categories: C.QUIZ_CATEGORIES.map(c => c.id), count: 9999, ...extra});
const ids = (region, extra) => C.questionPool({version: 1, region, structures, packages: []}, settings(extra)).map(s => s.id).sort();
for (const region of ['head', 'neck', 'head-neck']) {
  const base = ids(region, {});
  assert.deepEqual(base, ['d1', 'd2'], `${region}: default range only`);
  assert.deepEqual(ids(region, {extendedGroups: []}), base, `${region}: no group on = the same pool`);
  assert.deepEqual(ids(region, {extendedGroups: undefined}), base);
  assert.deepEqual(ids(region, {extendedGroups: ['bone']}), ['d1', 'd2', 'e1'], `${region}: bone group`);
  assert.deepEqual(ids(region, {extendedGroups: ['oral', 'nasal']}), ['d1', 'd2', 'e2', 'e3'], `${region}: several groups`);
  assert.deepEqual(ids(region, {extendedGroups: G.EXT_GROUP_IDS}), ['d1', 'd2', 'e1', 'e2', 'e3', 'e4', 'e5'], `${region}: every group = the whole extended range`);
  assert.deepEqual(ids(region, {extended: true}), ['d1', 'd2', 'e1', 'e2', 'e3', 'e4', 'e5'], 'the old single switch still means everything');
}
// other regions never read the groups
assert.deepEqual(C.questionPool({version: 1, region: 'abdomen', structures: [make('x', 'Frontal bone', 'skeletal', true)], packages: []}, settings({extendedGroups: ['bone']})).map(s => s.id), [], 'a region without groups ignores them');

// settings: Quiz setup, learning scope key, exam setup
const setup = {...S.defaultSetup(), regions: {head: ['all'], abdomen: ['all']}};
assert.deepEqual(setup.extendedGroups, [], 'default: all groups off');
assert.equal(S.settingsFor(setup, 'head').extendedGroups, undefined, 'no group → the settings of before');
assert.deepEqual(S.settingsFor({...setup, extendedGroups: ['bone']}, 'head').extendedGroups, ['bone']);
assert.equal(S.settingsFor({...setup, extended: true}, 'head').extended, false, 'the single switch (for the abdomen) does not open the head groups');
assert.equal(S.settingsFor({...setup, extended: true}, 'abdomen').extended, true, 'and still works for the abdomen');
assert.notEqual(L.scopeKeyOf({side: 'right', section: 'all', scope: 'all'}), L.scopeKeyOf({side: 'right', section: 'all', scope: 'all', extendedGroups: ['bone']}), 'lessons of other groups keep their own progress');
assert.equal(L.scopeKeyOf({side: 'right', section: 'all', scope: 'all', extendedGroups: []}), 'right|all|all', 'no group → the old key (progress kept)');
assert.equal(L.scopeKeyOf({side: 'right', section: 'all', scope: 'all', extendedGroups: ['oral', 'bone']}), L.scopeKeyOf({side: 'right', section: 'all', scope: 'all', extendedGroups: ['bone', 'oral']}), 'the order does not matter');
assert.deepEqual(E.defaultExamSetup().extendedGroups, [], 'exam: all groups off');

// wiring: the three places show the groups
const read = f => fs.readFileSync(f, 'utf8');
assert.match(read('app/quiz/learn.tsx'), /onGroups=\{onGroups\}/, 'learning shows them');
assert.match(read('app/quiz/page.tsx'), /onGroups=\{extendedGroups => setSettings/, 'Quiz shows them');
assert.match(read('app/quiz/setup-page.tsx'), /onGroups=\{extendedGroups => update\(\{extendedGroups\}\)\}/, 'Quiz setup shows them');
assert.match(read('app/quiz/exam.tsx'), /groupsOnly/, 'the mock exam shows them');
assert.match(read('app/quiz/exam.tsx'), /extended: false, extendedGroups: setup\.extendedGroups/, 'the exam adds only the chosen groups');
assert.match(read('app/quiz/chapters.ts'), /extended: false, extendedGroups: undefined/, 'chapter lessons stay on the default range');

// with a generated bank (node scripts/prepare-quiz.mjs): every extended structure of the head and neck is in exactly one group, and the counts
const bank = new URL('../public/models/quiz-head-neck.json', import.meta.url);
if (fs.existsSync(bank)) {
  const cat = JSON.parse(fs.readFileSync(bank, 'utf8'));
  const ext = cat.structures.filter(s => !s.contextOnly && C.extendedOnly(s, 'head-neck'));
  const counts = {}; for (const s of ext) counts[G.extGroupOf(s.name, s.system)] = (counts[G.extGroupOf(s.name, s.system)] ?? 0) + 1;
  assert.equal(Object.values(counts).reduce((a, b) => a + b, 0), ext.length, 'every extended structure is in a group');
  console.log('extended structures per group (head and neck bank):', JSON.stringify(counts), 'of', ext.length);
}
console.log('Extended groups passed: groups, default pool unchanged, settings and the three pages.');
// "oral" is a word, not a piece of "temporal"
assert.equal(G.extGroupOf('Temporal bone', 'skeletal'), 'bone');
assert.equal(G.extGroupOf('Infratemporal crest', 'skeletal'), 'bone');
assert.equal(G.extGroupOf('Frontal branch of superficial temporal artery', 'arterial'), 'other');

// EG-01/02: a group with no question in the region is not shown; the groove of the vertebral artery goes with the atlas to 脊柱與頸後
{
  const K = await quizModule('app/quiz/ext-group-counts.ts');
  assert.equal(G.extGroupOf('Groove for vertebral artery', 'skeletal'), 'spine');
  assert.equal(G.extGroupOf('Posterior arch of atlas', 'skeletal'), 'spine');
  assert.equal(G.extGroupOf('Groove for vertebral artery of atlas', 'skeletal'), 'spine');
  const mk = (id, name, system, extension) => ({id, name, chinese: name, system, side: 'midline', sections: ['neck'], meshIds: [id], bounds: [[0, 1, 0], [.01, 1.01, .01]], source: 'BodyParts3D', ...(extension ? {extension: true} : {})});
  const neck = {version: 1, region: 'head-neck', packages: [], structures: [mk('d', 'Hyoid bone', 'skeletal'), mk('a', 'Fourth cervical vertebra', 'skeletal', true), mk('b', 'Jugular notch', 'skeletal', true), mk('c', 'C3 spinal nerve', 'nervous', true), {...mk('v', 'Tongue', 'headorgan', true), viewOnly: true}]};
  assert.deepEqual(K.extGroupCounts(neck), {bone: 1, oral: 0, nasal: 0, spine: 2, other: 0}, 'the other part\'s structure (viewOnly) does not count: the tongue is not asked in the neck');
  assert.equal(K.sumExtGroupCounts([]), undefined, 'no catalogue: unknown, show every group');
  assert.equal(K.sumExtGroupCounts([neck, undefined]), undefined, 'a catalogue still loading: unknown');
  assert.deepEqual(K.sumExtGroupCounts([neck, neck]), {bone: 2, oral: 0, nasal: 0, spine: 4, other: 0});
  const parts = fs.readFileSync('app/quiz/setup-parts.tsx', 'utf8');
  assert.match(parts, /EXT_GROUPS\.filter\(g => !counts \|\| counts\[g\.id\] !== 0 \|\| picked\.includes\(g\.id\)\)/, 'a group of 0 is hidden, unless it is on');
  for (const f of ['learn', 'page', 'setup-page']) assert.match(fs.readFileSync(`app/quiz/${f}.tsx`, 'utf8'), /counts=\{/, `${f} passes the counts`);
}
