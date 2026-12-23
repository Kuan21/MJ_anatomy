// Mock exam: a left–right pair is asked at most once in one exam (RG-13: both sides of the obturator nerve, the obturator internus, the epididymis, the renal artery … were on one paper).
// The pool is cut to one side per pair (chosen by chance) before the draw and before the spare stations are taken, so neither the draw nor the swap of a station can bring the other side in.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const E = await quizModule('app/quiz/exam-difficulty.ts'), L = await quizModule('app/quiz/lessons.ts');
const seeded = seed => {let a = seed >>> 0; return () => {a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
const st = (id, name, side, sex) => ({id, name, chinese: name, system: 'nervous', side, sex, sections: ['x'], meshIds: [id], bounds: [[0, 0, 0], [1, 1, 1]]});
const q = (region, s, difficulty = 'medium') => ({region, structure: s, difficulty});
const names = ['Obturator nerve', 'Obturator internus', 'Epididymis', 'Renal artery', 'Celiac ganglion', 'Iliohypogastric nerve', 'Psoas major', 'Testis'];
const pool = [];
names.forEach((n, i) => {pool.push(q('abdomen', st(`l${i}`, `Left ${n}`, 'left'), i % 3 === 0 ? 'hard' : 'medium')); pool.push(q('abdomen', st(`r${i}`, `Right ${n}`, 'right'), i % 3 === 0 ? 'hard' : 'medium'));});
['Aorta', 'Liver', 'Rectum', 'Bladder', 'Sacrum'].forEach((n, i) => pool.push(q('abdomen', st(`m${i}`, n, 'midline'), 'easy')));
// the same name in another region is another question (a pelvis copy of the obturator nerve is not the abdomen one)
pool.push(q('pelvis', st('pl', 'Left Obturator nerve', 'left'))); pool.push(q('pelvis', st('pr', 'Right Obturator nerve', 'right')));
// the pelvic copies of the two sexes are different structures (the key includes the sex)
pool.push(q('pelvis', st('ml', 'Left Ureter', 'left', 'male'))); pool.push(q('pelvis', st('mr', 'Right Ureter', 'right', 'male'))); pool.push(q('pelvis', st('fl', 'Left Ureter', 'left', 'female'))); pool.push(q('pelvis', st('fr', 'Right Ureter', 'right', 'female')));

const single = E.onePerPair(pool, seeded(1));
assert.equal(single.length, names.length + 5 + 1 + 2, 'one entry per pair (8 abdomen pairs, 5 single, 1 pelvis pair, 2 ureter pairs of the sexes)');
const keyOf = x => `${x.region}|${L.pairKeyOf(x.structure)}`;
assert.equal(new Set(single.map(keyOf)).size, single.length, 'no pair twice in the pool');
assert.equal(single.filter(x => x.structure.side === 'midline').length, 5, 'structures that are not sided are all kept');
// both sides come up over many exams (the side is drawn by chance), and no exam asks a pair twice
const sides = new Set();
for (let seed = 1; seed <= 300; seed++) {
  const random = seeded(seed), cut = E.onePerPair(pool, random), count = 5 + (seed % 12);
  const exam = E.composeExam(cut, count, random);
  assert.equal(new Set(exam.map(keyOf)).size, exam.length, `seed ${seed}: a pair was asked twice`);
  for (const x of cut) if (x.structure.id === 'l0' || x.structure.id === 'r0') sides.add(x.structure.id);
  const used = new Set(exam.map(x => x.structure.id)), spare = cut.filter(x => !used.has(x.structure.id));
  assert.ok(spare.every(s => !exam.some(x => keyOf(x) === keyOf(s))), `seed ${seed}: a spare station is the other side of a station in the exam`);
}
assert.deepEqual([...sides].sort(), ['l0', 'r0'], 'either side of a pair can be the one asked');
// the real catalogues name every pair as Left/Right x with side left/right and one of each (checked on the catalogues that exist in this checkout)
for (const region of ['abdomen', 'pelvis']) {
  const file = `public/models/quiz-${region}.json`; if (!fs.existsSync(file)) continue;
  const groups = new Map();
  for (const s of JSON.parse(fs.readFileSync(file, 'utf8')).structures) if (s.side === 'left' || s.side === 'right') groups.set(L.pairKeyOf(s), [...(groups.get(L.pairKeyOf(s)) ?? []), s.side]);
  for (const [k, v] of groups) assert.ok(v.length <= 2 && new Set(v).size === v.length, `${region}: "${k}" has ${v.join('+')}`);
}
// the exam page uses it
const exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(exam, /const single = onePerPair\(pool\), drawn = composeExam\(single, setup\.count\)/, 'the draw takes the cut pool');
assert.match(exam, /setReserve\(single\.filter\(/, 'the spare stations come from the cut pool');
console.log('Mock exam pairs passed: one side per pair in every exam, the draw and the spare stations.');
