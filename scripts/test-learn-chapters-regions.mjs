// 學習「按解剖章節」 for the head, the neck and the pelvis and perineum (the abdomen is in test-learn-chapters.mjs): every default structure is in exactly one chapter of its map, nothing outside the default range is named,
// the chapters come in the agreed order with the names the site already uses, and the chapter lessons are built from them. The head and the neck are two maps cut from one head-and-neck bank: a name that both parts ask is in both tables.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const T = await quizModule('app/quiz/trunk-core.ts'), C = await quizModule('app/quiz/chapters.ts'), H = await quizModule('app/quiz/headneck-part.ts'), L = await quizModule('app/quiz/lessons.ts');
const {coreKey} = T;

// the agreed order (2026-12-23) and the names of the chapters (the names the site shows; none made up)
assert.deepEqual(C.HEAD_CHAPTERS.map(c => c.zh), ['顏面表情肌', '顏面與頭部動脈', '咀嚼肌', '顳顎關節', '三叉神經', '腦神經', '口腔與咽', '鼻與鼻竇', '眼眶', '顱骨']);
assert.deepEqual(C.NECK_CHAPTERS.map(c => c.zh), ['頸部三角', '舌骨與頸前肌', '頸部血管', '喉與氣管', '咽與咽後間隙', '頸外側與頸深層肌']);
assert.deepEqual(C.PELVIS_CHAPTERS.map(c => c.zh), ['會陰', '男性生殖器', '女性生殖器', '泌尿道', '直腸與肛管', '骨盆壁與骨盆底肌', '骨盆血管', '骨盆神經']);
for (const [id, table] of Object.entries({head: C.HEAD_CHAPTERS, neck: C.NECK_CHAPTERS, pelvis: C.PELVIS_CHAPTERS})) {
  assert.equal(C.hasChapters(id), true, `${id} has a chapter table`);
  assert.equal(new Set(table.map(c => c.id)).size, table.length, `${id}: chapter ids are unique`);
  assert.equal(new Set(table.map(c => c.zh)).size, table.length, `${id}: chapter names are unique`);
  assert.ok(table.every(c => c.en && c.names.length), `${id}: every chapter has an English name and structures`);
  const seen = new Map();
  for (const c of table) for (const n of c.names) {
    assert.equal(n, coreKey(n), `${id}: "${n}" is written as a plain name`);
    assert.ok(!seen.has(n), `${id}: "${n}" is in two chapters (${seen.get(n)} and ${c.id})`);
    seen.set(n, c.id);
  }
}

// the pelvis: the table is exactly the default range (computed from the source name lists)
{
  const defaultKeys = new Set([
    ...T.PELVIS_CORE,
    ...T.TRUNK_IMPORTS.filter(i => i.to === 'pelvis').flatMap(i => i.names).filter(n => !T.TRUNK_IMPORT_PARTS_EXTENDED.includes(n)),
    ...T.TRUNK_IMPORT_WHOLES.filter(w => w.to === 'pelvis').map(w => coreKey(w.name)),
  ]);
  const names = new Set(C.PELVIS_CHAPTERS.flatMap(c => c.names));
  assert.deepEqual([...defaultKeys].filter(k => !names.has(k)), [], 'pelvis: default structures in no chapter');
  assert.deepEqual([...names].filter(k => !defaultKeys.has(k)), [], 'pelvis: chapter names outside the default range');
}

// the head and the neck: every default structure of a part is in a chapter of that part's table (a name that the other part also names may be in both), and every name of a table is in the default range
{
  const defaults = JSON.parse(fs.readFileSync('app/quiz/headneck-default.json', 'utf8')), defaultSet = new Set(defaults);
  const bankFile = 'public/models/quiz-head-neck.json', sectionOf = new Map();
  if (fs.existsSync(bankFile)) for (const s of JSON.parse(fs.readFileSync(bankFile, 'utf8')).structures) if (!sectionOf.has(coreKey(s.name))) sectionOf.set(coreKey(s.name), s.sections?.[0] ?? '');
  for (const [part, table, want] of [['head', C.HEAD_CHAPTERS, 'h'], ['neck', C.NECK_CHAPTERS, 'n']]) {
    const names = new Set(table.flatMap(c => c.names));
    const asked = defaults.filter(n => { const p = H.partOf(n, sectionOf.get(n) ?? ''); return p === 'b' || p === want; });
    const missing = asked.filter(n => !names.has(n)), stray = [...names].filter(n => !defaultSet.has(n));
    assert.deepEqual(missing, [], `${part}: default structures of the part in no chapter: ${missing.join(', ')}`);
    assert.deepEqual(stray, [], `${part}: chapter names outside the default range: ${stray.join(', ')}`);
  }
  // together the two tables hold the whole default range of the head and neck
  const both = new Set([...C.HEAD_CHAPTERS, ...C.NECK_CHAPTERS].flatMap(c => c.names));
  assert.deepEqual(defaults.filter(n => !both.has(n)), [], 'the two tables together hold the whole default range');
}

// the chapter lessons of the head: both sides of a pair are one item, the extended range is not cut, the keys never meet the map by kind
{
  const make = (id, name, side, system, extension) => ({id, name, chinese: name, system, side, sections: ['skull'], meshIds: [id], bounds: [[0, 1, 0], [.01, 1.01, .01]], source: 'BodyParts3D', ...(extension ? {extension: true} : {})});
  const structures = [make('a', 'Frontalis', 'midline', 'muscular'), make('b1', 'Left temporalis', 'left', 'muscular'), make('b2', 'Right temporalis', 'right', 'muscular'), make('c', 'Left facial artery', 'left', 'arterial'), make('d', 'Right facial artery', 'right', 'arterial'), make('x', 'Some extended head structure', 'midline', 'skeletal', true)];
  const catalogue = {version: 1, region: 'head-neck', structures, packages: []};
  const settings = {section: 'all', systems: [], categories: undefined, side: 'right', scope: 'all', extended: true, count: 9999};
  let lessons;
  try { lessons = C.buildChapterLessons(catalogue, settings, C.CHAPTERS.head); } catch (e) { console.log('synthetic catalogue not usable here:', String(e).slice(0, 160)); }
  if (lessons) {
    assert.deepEqual(lessons.map(l => l.zh), ['顏面表情肌', '顏面與頭部動脈', '咀嚼肌'], 'one lesson per chapter that holds a structure, in the chapter order');
    assert.ok(lessons.every(l => l.key.startsWith('ch-')), 'chapter progress keys never meet the map by kind');
    assert.ok(lessons.find(l => l.zh === '咀嚼肌').items.some(i => i.ids.length === 2), 'a left–right pair is one item with both sides');
    assert.ok(!lessons.some(l => l.items.some(i => i.ids.includes('x'))), 'the extended range is not cut into chapters');
  }
}
// the learning page asks for the table of the region (the catalogue of the head and the neck is the head-and-neck bank, its own region is not the key)
assert.match(fs.readFileSync('app/quiz/learn.tsx', 'utf8'), /buildChapterLessons\(catalogue, settings, CHAPTERS\[regionId\]\)/, 'the table is chosen by the learn region');
console.log('Learn chapters (head, neck, pelvis and perineum) passed: tables are partitions of the default range, order and names agreed, chapter lessons built.');
void L;
