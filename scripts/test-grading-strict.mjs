// RG-17 (總管決定): a typed name is right only when it equals an accepted name after case, spacing and hyphens are ignored. One or two wrong letters are 「接近」: the screen shows the right answer, but the answer counts as wrong (0 points in the mock exam, listed in the mistakes).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const {judgeName} = await quizModule('app/quiz/naming.ts');
const en = {language: 'en', needSide: false}, zh = {language: 'zh', needSide: false};
const thyroid = {name: 'Superior thyroid artery', chinese: '甲狀腺上動脈', side: 'midline'}, facial = {name: 'Facial nerve', chinese: '顏面神經', side: 'midline'}, ivc = {name: 'Inferior vena cava', chinese: '下腔靜脈', side: 'midline'}, sma = {name: 'Superior mesenteric artery', chinese: '腸繫膜上動脈', side: 'midline'};
const r = (t, s, o = en) => judgeName(t, s, o).result;
// spelling slips are close, never correct
for (const [typed, s] of [['superor thyroid artery', thyroid], ['facail nerve', facial], ['inferior vena cave', ivc]]) assert.equal(r(typed, s), 'close', typed);
assert.equal(r('上腸系膜動脈', sma, zh), 'close', '一個字的差別是接近，不是答對');
// only case, spacing and hyphens may differ
for (const typed of ['SUPERIOR  thyroid ARTERY', ' superior thyroid artery ']) assert.equal(r(typed, thyroid), 'correct', typed);
assert.equal(r('Facial   NERVE', facial), 'correct');
// a close answer is scored as wrong in the mock exam (only a correct answer is a point; a handwritten partial grade is the student's own)
const exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(exam, /const stationScore = \(st: Station\) => st\.result === 'correct' \? 1 : st\.hand && st\.grade === 'partial' \? \.5 : 0;/, 'a typed close answer scores 0');
// and the feedback says so in words
const parts = fs.readFileSync('app/quiz/parts.tsx', 'utf8');
assert.ok(parts.includes('接近了，但寫法不對，這題算錯。') && parts.includes('正確答案是：') && parts.includes('這題計為錯，列入錯題。'), 'the card says it counts as wrong and shows the right answer');
assert.ok(fs.readFileSync('app/quiz/zoom-guess-page.tsx', 'utf8').includes('接近了，但寫法不對，這題算錯。'), 'the zoom guess says the same');
console.log('Grading strict passed: one slip is close (shown, counted wrong), only case/spacing/hyphens are forgiven.');
