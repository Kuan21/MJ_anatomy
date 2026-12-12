// Handwriting answers (Quiz level 3 and the mock exam): remembered mode and its device default, the self-grade mapping and scoring (a partly right answer is half a point and goes to the mistakes),
// the board lines and hint for each question kind, the 500-picture limit, and that a handwritten answer is recorded like a typed one (and cannot be recorded twice).
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const hw = await quizModule('app/quiz/handwriting.ts'), eng = await quizModule('app/quiz/engine.ts');
const mem = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v)};};

// ---- mode: computers type, touch devices write; the last choice is kept
assert.equal(hw.defaultWritingMode(false), 'typing'); assert.equal(hw.defaultWritingMode(true), 'handwriting');
const store = mem();
assert.equal(hw.readWritingMode(false, store), 'typing'); assert.equal(hw.readWritingMode(true, store), 'handwriting');
hw.writeWritingMode('handwriting', store); assert.equal(hw.readWritingMode(false, store), 'handwriting');
hw.writeWritingMode('typing', store); assert.equal(hw.readWritingMode(true, store), 'typing');
store.setItem('mj-quiz-writing-mode', 'nonsense'); assert.equal(hw.readWritingMode(true, store), 'handwriting');
assert.equal(hw.readWritingMode(false, null), 'typing'); hw.writeWritingMode('typing', null);   // no storage: no error

// ---- self-grade: same result words as a typed answer; partly right 0.5, wrong and 「不知道」 0
assert.deepEqual(['correct', 'partial', 'wrong', 'unknown'].map(hw.resultOfGrade), ['correct', 'close', 'wrong', 'skipped']);
assert.deepEqual(['correct', 'partial', 'wrong', 'unknown', undefined].map(hw.gradeScore), [1, 0.5, 0, 0, 0]);
assert.equal(hw.scoreOf([{correct: true}, {correct: false, hand: 'partial'}, {correct: false, hand: 'wrong'}, {correct: false}, {correct: true, hand: 'correct'}]), 2.5);
assert.equal(hw.formatScore(7), '7'); assert.equal(hw.formatScore(7.5), '7.5'); assert.equal(hw.formatScore(0), '0');

// ---- board: one line per field the question asks for
assert.deepEqual(hw.boardLines('any', false), ['中文名', '英文名']); assert.deepEqual(hw.boardLines('zh', false), ['中文名']); assert.deepEqual(hw.boardLines('en', true), ['英文名', '左右側']);
assert.deepEqual(hw.boardHint('any', false), {zh: '寫：中文名＋英文名', en: 'Write: Chinese + English name'});
assert.equal(hw.boardHint('zh', true).zh, '寫：中文名＋左右側'); assert.equal(hw.boardHint('en', false).en, 'Write: English name');

// ---- at most 500 pictures: the oldest go first
const items = Array.from({length: 503}, (_, i) => ({key: `k${i}`, at: 1000 - i}));   // k502 is the oldest
assert.deepEqual(hw.oldestToDelete(items, 500), ['k502', 'k501', 'k500']);
assert.deepEqual(hw.oldestToDelete(items.slice(0, 500), 500), []); assert.equal(hw.MAX_INK, 500); assert.equal(hw.MAX_INK_BYTES, 40 * 1024);

// ---- the engine records a handwritten answer like a typed one
const session = {queue: ['a', 'b', 'c', 'd'], answers: []};
let s = eng.recordHand(session, 0, 'correct', 'key1');
assert.deepEqual(s.answers[0], {targetId: 'a', pickedId: null, correct: true, result: 'correct', hand: 'correct', inkKey: 'key1'});
s = eng.recordHand(s, 1, 'partial'); assert.equal(s.answers[1].correct, false); assert.equal(s.answers[1].result, 'close');
s = eng.recordHand(s, 2, 'wrong'); assert.equal(s.answers[2].result, 'wrong');
s = eng.recordHand(s, 3, 'unknown'); assert.equal(s.answers[3].result, 'skipped'); assert.equal(s.answers[3].correct, false);
assert.equal(hw.scoreOf(s.answers), 1.5, 'one correct + one partly right');
assert.equal(eng.recordHand(s, 3, 'correct'), s, 'an answer already recorded cannot change');
assert.equal(eng.recordHand(session, 2, 'correct'), session, 'out of order is ignored');
assert.deepEqual(eng.retryMistakes(s).queue, ['b', 'c', 'd'], 'partly right, wrong and 「不知道」 all go to the mistakes');
console.log('PASS: handwriting mode, self-grade scoring, board lines, 500-picture limit, engine record');
