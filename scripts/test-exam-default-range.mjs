// The mock exam asks only the default range of every region (never 「延伸範圍」), read from the same setting as the Quiz (questionPool / settings.extended), and the prostate stays in it.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const cat = await quizModule('app/quiz/catalogue.ts'), lvl2 = await quizModule('app/quiz/level2.ts'), setupMod = await quizModule('app/quiz/setup.ts'), diff = await quizModule('app/quiz/exam-difficulty.ts');
const exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(exam, /extended: false/, 'the exam turns the extended range off');
const FILES = {pelvis: 'pelvis', abdomen: 'abdomen', 'head-neck': 'head-neck', eye: 'eye', ear: 'ear'};
for (const [region, file] of Object.entries(FILES)) {
  const catalogue = JSON.parse(fs.readFileSync(`public/models/quiz-${file}.json`, 'utf8')); catalogue.region = region;
  const setup = {...setupMod.defaultSetup(), regions: {[region]: ['all']}, level: 3, side: 'both', scope: 'all', language: 'any', needSide: true};
  const settings = setupMod.settingsFor(setup, region);
  const pool = lvl2.namingPool(catalogue, {...settings, extended: false}).filter(diff.examEligible);
  assert.ok(pool.length > 0, `${region}: the exam has questions`);
  // one setting: with the extended range off the pool is the same as the default pool
  assert.deepEqual(pool.map(s => s.id), lvl2.namingPool(catalogue, settings).filter(diff.examEligible).filter(s => !(cat.extendedOnly?.(s, region))).map(s => s.id), `${region}: the exam pool is the default pool`);
  // once the default / extended range exists in the question data (extendedOnly), nothing of the extended range is asked
  if (typeof cat.extendedOnly === 'function') for (const s of pool) assert.ok(!cat.extendedOnly(s, region), `${region}: ${s.name} is extended, not asked in the exam`);
  if (region === 'pelvis') assert.ok(pool.some(s => s.name === 'Prostate'), 'the prostate (whole organ) is in the exam pool');
}
console.log('exam default range: default pool only, prostate kept');
