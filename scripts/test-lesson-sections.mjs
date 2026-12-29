// ZD-01/02/03: the by-type lessons of the limbs, the chest, the back, the abdomen and the pelvis are cut by the region's own sections: one section per lesson (or two small neighbours as 「A＋B」), named 「類別・區域」, no two lessons with the same name, and the limbs run from the root to the end.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const L = await quizModule('app/quiz/lessons.ts'), C = await quizModule('app/quiz/catalogue.ts');
assert.deepEqual([...L.SECTIONED_REGIONS].sort(), ['abdomen', 'back', 'lower-limb', 'pelvis', 'thorax', 'upper-limb']);
assert.ok(L.hasSectionLessons('upper-limb') && !L.hasSectionLessons('head') && !L.hasSectionLessons('heart'), 'head and neck keep their group tables; the organs are not cut by sections');
const mk = (i, section, y) => ({id: `a${i}`, name: `Artery ${String(i).padStart(2, '0')}`, chinese: `動脈${i}`, system: 'arterial', side: 'midline', sections: [section], meshIds: [`a${i}`], bounds: [[0, y - .01, 0], [1, y + .01, 1]], source: 'x'});
// upper limb, arteries only: the range of each section is the real one, so 'hand' is the lowest and 'shoulder' the highest
const defs = C.QUIZ_REGIONS['upper-limb'].sections.filter(d => d.id !== 'all'), mid = id => { const d = defs.find(x => x.id === id); return (d.range[0] + d.range[1]) / 2; };
const plan = [['shoulder', 6], ['arm', 5], ['elbow', 2], ['forearm', 7], ['hand', 15]];
let n = 0; const reps = [], repOf = new Map();
for (const [sec, count] of plan) for (let k = 0; k < count; k++) { const s = mk(n++, sec, mid(sec) + (k - count / 2) * .001); reps.push(s); repOf.set(s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}); }
const lessons = L.sectionLessons({region: 'upper-limb', structures: reps}, {id: 'arterial', label: '動脈', english: 'Arteries'}, reps, repOf);
const names = lessons.map(l => l.zh);
assert.equal(new Set(names).size, names.length, `no two lessons share a name: ${names.join(' | ')}`);
assert.equal(lessons.reduce((m, l) => m + l.ids.length, 0), reps.length, 'every structure is in exactly one lesson');
assert.ok(lessons.every(l => /^動脈・/.test(l.zh)), 'named 類別・區域');
// the order follows the sections: root first, the hand last
const order = lessons.map(l => l.zh.replace(/^動脈・/, '').replace(/・\d+\/\d+$/, ''));
const rank = t => Math.min(...t.split('＋').map(x => defs.findIndex(d => d.label === x)));
assert.deepEqual([...order].sort((a, b) => rank(a) - rank(b)), order, `root to end: ${order.join(' → ')}`);
// a section of more than MAX_SIZE is cut into numbered parts (腕・手 15 → 2 lessons)
assert.deepEqual(names.filter(x => /腕・手/.test(x)), ['動脈・腕・手・1/2', '動脈・腕・手・2/2'], 'a big section is numbered');
// the small elbow section (2) joins a neighbour as 「A＋B」 only when that neighbour is small too; here its neighbours are big, so it stays alone
assert.ok(names.includes('動脈・肘'), 'a small section next to big ones stays on its own');
// 「A～B」 (a range) is gone
assert.ok(!names.some(x => x.includes('～')), 'no ranges in the names');

// the bones and joints of the back are named by the part of the spine (never by a muscle layer); the occipital bone is with the cervical spine, the scapula has its own lesson, the spinal ligaments are 「脊柱韌帶」
{
  const mkb = (i, name, sys = 'skeletal') => ({id: `b${i}`, name, chinese: name, system: sys, side: 'midline', sections: ['deep'], meshIds: [`b${i}`], bounds: [[0, 1 - i * .002, 0], [1, 1 - i * .002 + .01, 1]], source: 'x'});
  const names = ['First thoracic vertebra', 'Second thoracic vertebra', 'Third thoracic vertebra', 'Fourth thoracic vertebra', 'Third cervical vertebra', 'Fourth cervical vertebra', 'Atlas', 'Axis', 'Occipital bone', 'First lumbar vertebra', 'Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra', 'Sacrum', 'Coccyx', 'Sacral promontory', 'Sacral hiatus', 'Left scapula', 'Right scapula', 'Anterior longitudinal ligament', 'Posterior longitudinal ligament', 'Ligamenta flava', 'Interspinous ligaments', 'Supraspinous ligament', 'Nuchal ligament'];
  const bs = names.map((n, i) => mkb(i, n)), rep = new Map(bs.map(s => [s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}]));
  // the bones are the bone structures, the joints include the ligaments of the spine
  const run = (cat, label, english) => { const list = cat === 'bone' ? bs.filter(s => !/ligament|flava/i.test(s.name)) : bs.filter(s => !/scapula/i.test(s.name)); return L.sectionLessons({region: 'back', structures: list}, {id: cat, label, english}, list, rep); };
  const z = run('bone', '骨', 'Bones').map(l => l.zh);
  assert.ok(z.includes('骨・枕骨與頸椎') && z.includes('骨・胸椎') && z.includes('骨・腰椎') && z.includes('骨・薦骨與尾骨') && z.includes('骨・肩胛骨'), `spine parts and the scapula: ${z.join(' | ')}`);
  assert.ok(!z.some(n => /背肌|枕下|淺層|中層|深層|其他/.test(n)), 'no muscle layer and no 「其他」 in a bone lesson');
  const js = run('joint', '關節', 'Joints').map(l => l.zh);
  assert.ok(js.some(n => n.startsWith('關節・脊柱韌帶')) && js.every(n => /^關節・(枕骨與頸椎|胸椎|腰椎|薦骨與尾骨|脊柱韌帶|肩胛骨)/.test(n)) && !js.some(n => /其他/.test(n)), `joints too: ${js.join(' | ')}`);
  const ligamentLesson = run('joint', '關節', 'Joints').find(l => l.zh.startsWith('關節・脊柱韌帶'));
  assert.equal(ligamentLesson.ids.length, 6, 'the six ligaments are together (the plural 「Ligamenta flava」 too)');
  assert.ok(!js.some(n => /其他/.test(n)), 'no 「其他」 joint lesson');
  const z2 = run('bone', '骨', 'Bones').map(l => l.zh);
  assert.ok(!z2.some(n => n.includes('＋')), `small parts of the spine and the scapula are never joined into one lesson: ${z2.join(' | ')}`);
  assert.ok(run('muscle', '肌肉', 'Muscles').every(l => /^肌肉・深層固有背肌/.test(l.zh)), 'muscles keep the muscle layers');
}
// the abdominal vessels are named by the vessel they come from, not by numbers; every vessel goes to the right lesson
{
  const mk = (i, name, system) => ({id: `v${i}`, name, chinese: name, system, side: 'midline', sections: ['vessels'], meshIds: [`v${i}`], bounds: [[0, 1 - i * .002, 0], [1, 1 - i * .002 + .01, 1]], source: 'x'});
  const lessonsOf = (cat, label, english, system, groups) => {
    const all = Object.values(groups).flat(), vs = all.map((n, i) => mk(i, n, system)), rep = new Map(vs.map(s => [s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}]));
    const ls = L.sectionLessons({region: 'abdomen', structures: vs}, {id: cat, label, english}, vs, rep), where = new Map(ls.flatMap(l => l.ids.map(id => [vs.find(v => v.id === id).name, l.zh.replace(/・\d+\/\d+$/, '')])));
    return {ls, where, names: ls.map(l => l.zh)};
  };
  const arteries = {
    '動脈・腹腔幹與分支': ['Celiac trunk', 'Left gastric artery', 'Splenic artery', 'Common hepatic artery', 'Hepatic artery proper', 'Cystic artery', 'Gastroduodenal artery', 'Right gastro-epiploic artery', 'Left gastro-epiploic artery', 'Right gastro-omental artery', 'Supraduodenal artery', 'Superior pancreaticoduodenal artery', 'Dorsal pancreatic artery'],
    '動脈・上腸繫膜動脈與分支': ['Superior mesenteric artery', 'Middle colic artery', 'Right colic artery', 'Ileocolic artery', 'Jejunal arteries', 'Ileal arteries', 'Anterior cecal artery', 'Posterior cecal artery', 'Appendicular artery', 'Inferior pancreaticoduodenal artery', 'Anterior inferior pancreaticoduodenal artery', 'Posterior inferior pancreaticoduodenal artery'],
    '動脈・下腸繫膜動脈與分支': ['Inferior mesenteric artery', 'Left colic artery', 'Sigmoid arteries', 'Superior rectal artery'],
    '動脈・腎、腎上腺與生殖腺的動脈': ['Renal artery', 'Inferior suprarenal artery', 'Testicular artery', 'Ovarian artery'],
    '動脈・腹主動脈與其他分支': ['Abdominal aorta', 'Lumbar arteries', 'Inferior phrenic artery', 'Median sacral artery'],
    '動脈・腹壁與髂動脈的分支': ['Superficial circumflex iliac artery', 'Cremasteric artery', 'Iliolumbar artery', 'Inferior epigastric artery'],
  };
  const a = lessonsOf('artery', '動脈', 'Arteries', 'arterial', arteries);
  for (const [lesson, names] of Object.entries(arteries)) for (const n of names) assert.equal(a.where.get(n), lesson, `${n} belongs to ${lesson}, not ${a.where.get(n)}`);
  assert.ok(!a.names.some(n => /腹部血管/.test(n)) && new Set(a.names).size === a.names.length, 'no 「腹部血管」 numbered lessons, no repeated names');
  const veins = {
    '靜脈・肝門靜脈系統': ['Portal vein', 'Splenic vein', 'Superior mesenteric vein', 'Inferior mesenteric vein', 'Ileocolic vein', 'Ileal vein', 'Right colic vein', 'Middle colic vein', 'Left colic vein', 'Sigmoid vein', 'Left gastric vein', 'Right gastro-omental vein', 'Cystic vein', 'Superior rectal vein'],
    '靜脈・下腔靜脈與屬支': ['Inferior vena cava', 'Renal vein', 'Hepatic veins', 'Testicular vein', 'Ovarian vein', 'Lumbar veins', 'Common iliac vein'],
    '靜脈・腹壁、腹股溝與精索的靜脈': ['Superficial circumflex iliac vein', 'Cremasteric vein', 'Pampiniform venous plexus', 'Inferior epigastric vein'],
  };
  const v = lessonsOf('vein', '靜脈', 'Veins', 'venous', veins);
  for (const [lesson, names] of Object.entries(veins)) for (const n of names) assert.equal(v.where.get(n), lesson, `${n} belongs to ${lesson}, not ${v.where.get(n)}`);
}
// a lesson never joins more than two names (A＋B)
{
  const lowerDefs = C.QUIZ_REGIONS['lower-limb'].sections.filter(d => d.id !== 'all'), mkl = (i, sec) => { const d = lowerDefs.find(x => x.id === sec), y = (d.range[0] + d.range[1]) / 2; return {id: `l${i}`, name: `Bone ${i}`, chinese: `骨${i}`, system: 'skeletal', side: 'midline', sections: [sec], meshIds: [`l${i}`], bounds: [[0, y, 0], [1, y + .001, 1]], source: 'x'}; };
  const ls = ['hip', 'thigh', 'knee', 'leg'].flatMap((sec, k) => [0, 1].map(j => mkl(k * 2 + j, sec))), rep = new Map(ls.map(s => [s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}]));
  const z = L.sectionLessons({region: 'lower-limb', structures: ls}, {id: 'bone', label: '骨', english: 'Bones'}, ls, rep).map(l => l.zh);
  assert.ok(z.every(n => n.split('＋').length <= 2), `at most two areas in one lesson: ${z.join(' | ')}`);
}
// wired in the page
const learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
assert.match(learn, /sections: hasSectionLessons\(regionId\)/); assert.match(learn, /hasLessonGroups\(regionId\) \|\| hasSectionLessons\(regionId\) \? buildLessons\(catalogue, settings\)/, 'progress is carried over from the cut by position');
// ZD-01: the home region bar says 腹部 like the learn list
assert.match(fs.readFileSync('app/mj-region-bar.ts', 'utf8'), /key:'abdomen',label:'腹部'/);
console.log(`Lesson sections passed: ${names.length} lessons, one section each, root to end, no repeated names.`);
