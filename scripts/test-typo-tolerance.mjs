// Spelling tolerance of the typed answer (Quiz writing, 拉近猜): a slip of one letter (names of 6+ letters) or two (12+) is right and the correct spelling is shown.
// The mock exam stays strict. Never tolerated: a different side, number or code, ordinal, or a word swapped for its opposite; and a slip that also fits another structure.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {judgeName, TYPO_TOLERANCE, typoLimit} = await quizModule('app/quiz/naming.ts');
const s = (name, extra = {}) => ({name, system: 'muscular', side: 'midline', ...extra});
const lenient = {language: 'en', needSide: false, typo: true}, strict = {language: 'en', needSide: false};
const ok = (typed, target, pool = [], o = lenient) => judgeName(typed, target, o, [], pool);

assert.deepEqual(TYPO_TOLERANCE, {oneLetterFrom: 6, twoLettersFrom: 12}, 'the tolerance lives in one constant');
assert.equal(typoLimit('femur'), 0); assert.equal(typoLimit('radius'), 1); assert.equal(typoLimit('pectoralismajor'), 2); assert.equal(typoLimit('sartorius1'), 1); assert.equal(typoLimit('pectoralis'), 1);
assert.equal(typoLimit('三角肌三角肌'), 0, 'Chinese is not tolerated this way');

// one letter from 6 letters, two from 12
let r = ok('Radus', s('Radius'));
assert.deepEqual([r.result, r.typo, r.best], ['correct', true, 'Radius'], 'one missing letter in a 6-letter name is right, with the correct spelling');
assert.notEqual(ok('Femr', s('Femur')).result, 'correct', 'a 5-letter name has no tolerance');
assert.notEqual(ok('Humrs', s('Humerus')).result, 'correct', 'two slips in a 7-letter name are too many');
assert.equal(ok('Pectoralis majr', s('Pectoralis major')).result, 'correct');
assert.equal(ok('Pectoralis mjr', s('Pectoralis major')).result, 'correct', 'two slips in a 15-letter name');
assert.notEqual(ok('Pectorls mjr', s('Pectoralis major')).result, 'correct', 'three slips');
assert.equal(ok('Gastrocnmus', s('Gastrocnemius')).result, 'correct');
assert.equal(ok('Radius', s('Radius')).typo, undefined, 'an exact answer is not a slip');

// never tolerated
const left = s('Left femoral artery', {side: 'left'}), paired = {language: 'en', needSide: true, typo: true};
assert.notEqual(ok('Right femoral artery', left, [], paired).result, 'correct', 'Right for Left');
assert.notEqual(ok('Lft femoral artry', s('Right femoral artery', {side: 'right'}), [], paired).result, 'correct', 'a slip does not hide the wrong side');
assert.notEqual(ok('Right atrium', s('Left atrium')).result, 'correct', 'left / right of a midline structure');
assert.notEqual(ok('Spinal nerve C6', s('Spinal nerve C5')).result, 'correct', 'a different number');
assert.notEqual(ok('Fourth lumbar vertebra', s('Fifth lumbar vertebra')).result, 'correct', 'a different ordinal');
assert.notEqual(ok('Vertebra L4 body', s('Vertebra L3 body')).result, 'correct', 'a different code');
assert.notEqual(ok('Rhomboid minor', s('Rhomboid major')).result, 'correct', 'major / minor');
assert.notEqual(ok('Superior thyroid artery', s('Inferior thyroid artery')).result, 'correct', 'superior / inferior');
assert.notEqual(ok('Anterior tibial artery', s('Posterior tibial artery')).result, 'correct', 'anterior / posterior');
assert.equal(ok('Superior thyroid artry', s('Superior thyroid artery')).result, 'correct', 'a slip next to the right word is still a slip');

// a slip that would fit two different structures is not credited
const target = s('Tensor veli palatini'), other = s('Tensor veli palatinii');
assert.equal(ok('Tensor veli palatin', target).result, 'correct', 'alone it is a slip');
assert.equal(ok('Tensor veli palatin', target, [target, other]).result, 'wrong', 'the same slip beside a name one letter away from another structure is wrong');
assert.equal(ok('Tensor veli palatini', target, [target, other]).result, 'correct', 'the exact name is always right');

// default and the exam stay strict; a close answer stays close
assert.notEqual(ok('Radus', s('Radius'), [], strict).result, 'correct', 'without the option nothing changes (mock exam)');
assert.equal(ok('Radus', s('Radius'), [], strict).result, 'close');

// Chinese: a slip is not credited as correct
assert.notEqual(judgeName('肱二頭肌肌', {name: 'Biceps brachii', chinese: '肱二頭肌'}, {language: 'zh', needSide: false, typo: true}).result, 'correct');
console.log('Typo tolerance passed: 1 letter from 6, 2 from 12; sides, numbers, ordinals and opposites never; ambiguous slips and the exam stay strict.');

// the switch: on by default, a person can turn it off; the mock exam never shows it and never reads it
import fs from 'node:fs';
const pref = fs.readFileSync('app/quiz/typo-pref.tsx', 'utf8'), quiz = fs.readFileSync('app/quiz/page.tsx', 'utf8'), zoom = fs.readFileSync('app/quiz/zoom-guess-page.tsx', 'utf8'), exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(pref, /getItem\(KEY\) !== 'off'/, 'on unless the person turned it off');
assert.match(pref, /拼字容錯：\{on \? '開' : '關'\}/, 'the switch is named 拼字容錯：開／關');
for (const [n, src] of [['quiz', quiz], ['zoom', zoom]]) assert.ok(src.includes('<TypoToggle/>') && /typo\b/.test(src), `${n}: the switch is under the answer box and feeds judgeName`);
assert.ok(!/typo-pref|TypoToggle|typo:/.test(exam), 'the mock exam stays strict: no switch, no tolerance');
