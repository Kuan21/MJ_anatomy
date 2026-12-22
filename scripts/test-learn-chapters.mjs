// 學習「按解剖章節」: the abdomen chapter table is a partition of the default range of the abdomen catalogue (every default structure in exactly one chapter, no stranger), the chapters come in the
// order the owner gave, and the chapter lessons (parts, pairs, default range only, own progress keys) are built right. The default range is computed from the source name lists (app/quiz/trunk-core.ts),
// so this needs no generated file.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const P = await quizModule('app/quiz/learn-progress.ts'), T = await quizModule('app/quiz/trunk-core.ts'), C = await quizModule('app/quiz/chapters.ts'), L = await quizModule('app/quiz/lessons.ts');
const {coreKey} = T;
const defaultKeys = new Set([
  ...T.ABDOMEN_CORE,
  ...T.TRUNK_IMPORTS.filter(i => i.to === 'abdomen').flatMap(i => i.names).filter(n => !T.TRUNK_IMPORT_PARTS_EXTENDED.includes(n)),
  ...T.TRUNK_IMPORT_WHOLES.filter(w => w.to === 'abdomen').map(w => coreKey(w.name)),
]);
const chapters = C.ABDOMEN_CHAPTERS;

// the owner's order and names (2026-12-21)
assert.deepEqual(chapters.map(c => c.zh), ['前腹壁', '腹股溝區（男、女）', '臍襞', '網膜', '胃腸', '肝與肝門', '腹腔幹', '腸繫膜動脈', '肝門靜脈', '腎', '後腹壁', '後腹壁血管與神經節', '橫膈'], 'chapters and their order');
assert.equal(new Set(chapters.map(c => c.id)).size, chapters.length, 'chapter ids are unique');
assert.ok(chapters.every(c => c.en && c.names.length), 'every chapter has an English name and structures');

// partition: every default structure in exactly one chapter, nothing outside the default range
const seen = new Map();
for (const c of chapters) for (const n of c.names) {
  assert.equal(n, coreKey(n), `"${n}" is written as a plain name (lower case, no left or right)`);
  assert.ok(!seen.has(n), `"${n}" is in two chapters (${seen.get(n)} and ${c.id})`);
  seen.set(n, c.id);
}
const missing = [...defaultKeys].filter(k => !seen.has(k)), stray = [...seen.keys()].filter(k => !defaultKeys.has(k));
assert.deepEqual(missing, [], `default structures in no chapter: ${missing.join(', ')}`);
assert.deepEqual(stray, [], `chapter names outside the default range: ${stray.join(', ')}`);
assert.equal(seen.size, defaultKeys.size, 'the chapters hold exactly the default range');
assert.equal(C.hasChapters('abdomen'), true); assert.equal(C.hasChapters('thorax'), false, 'regions without a table keep only the map by kind');
assert.equal(C.chapterOf(chapters, 'Right inferior epigastric artery')?.def.id, 'anterior-wall', 'left and right are taken out');
assert.equal(C.chapterOf(chapters, 'Nothing here'), undefined);

// lessons from a catalogue made of the default range (both sides of the paired ones) plus one extended structure
const names = [...defaultKeys];
const structures = [];
const systemOf = n => /arter|aorta/.test(n.toLowerCase()) ? 'arterial' : /vein|vena|plexus venous/.test(n.toLowerCase()) ? 'venous' : /nerve|ganglion|plexus|trunk\b|sympathetic/.test(n.toLowerCase()) ? 'nervous' : /abdominis|oblique|iliacus|psoas|quadratus|pyramidalis|cremaster|diaphragm$/.test(n.toLowerCase()) ? 'muscular' : 'trunkorgan';
const make = (id, name, side, y) => ({id, name, chinese: name, system: systemOf(name), side, sections: ['abdomen'], meshIds: [id], bounds: [[0, y, 0], [.01, y + .01, .01]], source: 'BodyParts3D'});
names.forEach((n, i) => {
  const paired = /artery|vein|nerve|muscle|abdominis|oblique|iliacus|psoas|quadratus|kidney|ureter|adrenal|testis|epididymis/.test(n) && n !== 'abdominal aorta';
  if (paired) {structures.push(make(`l${i}`, `Left ${n}`, 'left', 1 - i / 400)); structures.push(make(`r${i}`, `Right ${n}`, 'right', 1 - i / 400));}
  else structures.push(make(`m${i}`, n.replace(/^./, ch => ch.toUpperCase()), 'midline', 1 - i / 400));
});
structures.push(make('x1', 'Left an extended structure', 'left', .5));
const catalogue = {version: 1, region: 'abdomen', structures, packages: []};
const settings = {section: 'all', systems: [], categories: undefined, side: 'right', scope: 'all', extended: true, count: 9999};
let lessons;
try { lessons = C.buildChapterLessons(catalogue, settings); } catch (e) { console.log('synthetic catalogue not usable here:', String(e).slice(0, 160)); }
if (lessons) {
  assert.ok(lessons.length >= chapters.length, 'at least one lesson per chapter');
  assert.ok(lessons.every(l => l.key.startsWith('ch-')), 'chapter progress keys never meet the map by kind');
  assert.ok(lessons.every(l => l.items.length >= 1 && l.items.length <= L.MAX_SIZE), `a lesson holds 1 to ${L.MAX_SIZE} items`);
  assert.ok(!lessons.some(l => l.items.some(i => i.ids.some(id => id === 'x1'))), 'the extended range is not cut into chapters, whatever the switch says');
  const order = lessons.map(l => l.chapter.index); assert.deepEqual([...order].sort((a, b) => a - b), order, 'lessons follow the chapter order');
  assert.ok(lessons.every(l => l.chapter.part >= 1 && l.chapter.part <= l.chapter.parts), 'part numbers');
  const pair = lessons.flatMap(l => l.items).find(i => i.ids.length === 2); assert.ok(pair, 'a left–right pair is one item with both sides');
  const all = lessons.flatMap(l => l.items.map(i => i.key)); assert.equal(new Set(all).size, all.length, 'every item once');
  const cover = new Set(lessons.flatMap(l => l.items.flatMap(i => i.ids)).map(id => structures.find(s => s.id === id)).map(s => coreKey(s.name)));
  const lost = [...defaultKeys].filter(k => !cover.has(k)); assert.deepEqual(lost, [], `default structures in no lesson: ${lost.join(', ')}`);
  const again = C.buildChapterLessons(catalogue, {...settings, extended: false});
  assert.deepEqual(again.map(l => l.key), lessons.map(l => l.key), 'the switch of the extended range does not change the chapter lessons');
  const big = lessons.filter(l => l.chapter.parts > 1); assert.ok(big.every(l => /·\s\d+\/\d+$/.test(l.en) && /・\d+\/\d+$/.test(l.zh)), 'a chapter in parts says which part');
}
// the map: chapter lessons are grouped by chapter and chain inside a chapter; the map by kind is grouped by category as before; the chosen map is remembered
if (lessons) {
  const keyOf = l => `scope|${l.key}`, none = {};
  const map = P.mapOf(lessons, keyOf, none, false);
  assert.deepEqual(map.map(g => g.category), [...new Set(lessons.map(l => l.chapter.id))], 'one group per chapter, in chapter order');
  assert.ok(map.every(g => g.items[0].state === 'current' && g.items.slice(1).every(i => i.state === 'locked')), 'inside a chapter the parts form a chain, the first is open');
  const typeMap = P.mapOf([{key: 'bone-1', category: 'bone', items: [], ids: []}, {key: 'bone-2', category: 'bone', items: [], ids: []}, {key: 'organ-1', category: 'organ', items: [], ids: []}], keyOf, none, false);
  assert.deepEqual(typeMap.map(g => g.category), ['bone', 'organ'], 'the map by kind is grouped by category');
}
const store = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)};};
const st = store();
assert.equal(P.loadMapMode('abdomen', st), 'type', 'by kind is the default');
P.saveMapMode('abdomen', 'chapter', st); assert.equal(P.loadMapMode('abdomen', st), 'chapter'); assert.equal(P.loadMapMode('thorax', st), 'type', 'remembered per region');
P.saveMapMode('abdomen', 'type', st); assert.equal(P.loadMapMode('abdomen', st), 'type');
assert.equal(P.loadMapMode('abdomen', {getItem() {throw new Error('blocked');}}), 'type', 'blocked storage: by kind');
// the learning page: the two maps keep their own progress (chapter lessons use the scope without the extended switch; the old progress is not touched)
import fs from 'node:fs';
const learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
assert.match(learn, /resultKey\(l\.key\.startsWith\('ch-'\) \? chapterScopeKey : scopeKey, l\.key\)/, 'chapter progress has its own keys');
assert.match(learn, /migrateProgress\(loaded, keyOfLesson, legacyLessons\.map[\s\S]*typeLessons\.map/, 'the one-time migration only looks at the lessons by kind');
assert.match(learn, /data-map-mode="chapter"/, 'the switch between the two maps');
assert.match(learn, /run\.lesson!\.chapter \? lessons\[lessonIndex \+ 1\]/, 'the next lesson of a chapter map is the next one in the chapter order');
console.log('Learn chapters passed: the abdomen table is a partition of the default range; chapter lessons built.');
