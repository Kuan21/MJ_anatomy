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

// the bones and joints of the back are named by the part of the spine, never by a muscle layer
{
  const back = C.QUIZ_REGIONS.back.sections.find(d => d.id === 'deep'), mkb = (i, name, sys = 'skeletal') => ({id: `b${i}`, name, chinese: name, system: sys, side: 'midline', sections: ['deep'], meshIds: [`b${i}`], bounds: [[0, 1 - i * .002, 0], [1, 1 - i * .002 + .01, 1]], source: 'x'});
  const names = ['First thoracic vertebra', 'Second thoracic vertebra', 'Third thoracic vertebra', 'Fourth thoracic vertebra', 'Third cervical vertebra', 'Fourth cervical vertebra', 'Atlas', 'Axis', 'First lumbar vertebra', 'Second lumbar vertebra', 'Third lumbar vertebra', 'Fourth lumbar vertebra', 'Sacrum', 'Coccyx', 'Sacral promontory', 'Sacral hiatus'];
  const bs = names.map((n, i) => mkb(i, n)), rep = new Map(bs.map(s => [s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}]));
  const ls = L.sectionLessons({region: 'back', structures: bs}, {id: 'bone', label: '骨', english: 'Bones'}, bs, rep), z = ls.map(l => l.zh);
  assert.deepEqual(z, ['骨・頸椎', '骨・胸椎', '骨・腰椎', '骨・薦骨與尾骨'], `spine parts, top to bottom: ${z.join(' | ')}`);
  assert.ok(!z.some(n => /背肌|枕下|淺層|中層|深層/.test(n)), 'no muscle layer in a bone lesson');
  const js = L.sectionLessons({region: 'back', structures: bs}, {id: 'joint', label: '關節', english: 'Joints'}, bs, rep).map(l => l.zh);
  assert.ok(js.every(n => /^關節・(頸椎|胸椎|腰椎|薦骨與尾骨)/.test(n)), `joints too: ${js.join(' | ')}`);
  const muscle = L.sectionLessons({region: 'back', structures: bs}, {id: 'muscle', label: '肌肉', english: 'Muscles'}, bs, rep).map(l => l.zh);
  assert.ok(muscle.every(n => /^肌肉・深層固有背肌/.test(n)), 'muscles keep the muscle layers');
}
// the abdominal vessels are named by the vessel they come from, not by numbers
{
  const mka = (i, name) => ({id: `v${i}`, name, chinese: name, system: 'arterial', side: 'midline', sections: ['vessels'], meshIds: [`v${i}`], bounds: [[0, 1 - i * .002, 0], [1, 1 - i * .002 + .01, 1]], source: 'x'});
  const names = ['Celiac trunk', 'Left gastric artery', 'Splenic artery', 'Common hepatic artery', 'Superior mesenteric artery', 'Middle colic artery', 'Ileocolic artery', 'Jejunal arteries', 'Inferior mesenteric artery', 'Sigmoid arteries', 'Left colic artery', 'Superior rectal artery', 'Renal artery', 'Suprarenal arteries', 'Testicular artery', 'Ovarian artery', 'Lumbar arteries', 'Inferior phrenic artery', 'Median sacral artery', 'Abdominal aorta'];
  const as = names.map((n, i) => mka(i, n)), rep = new Map(as.map(s => [s.id, {item: {key: s.id, id: s.id, ids: [s.id]}, rep: s}]));
  const z = L.sectionLessons({region: 'abdomen', structures: as}, {id: 'artery', label: '動脈', english: 'Arteries'}, as, rep).map(l => l.zh);
  assert.ok(z.includes('動脈・腹腔幹與分支') && z.includes('動脈・腸繫膜上動脈與分支') && z.includes('動脈・腸繫膜下動脈與分支') && z.some(n => n.startsWith('動脈・腎、腎上腺與生殖腺的動脈')), `named by vessel: ${z.join(' | ')}`);
  assert.ok(!z.some(n => /腹部血管/.test(n)), 'no 「腹部血管」 numbered lessons');
  assert.equal(new Set(z).size, z.length, 'no repeated names');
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
