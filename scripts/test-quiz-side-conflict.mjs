// Typed answers (Quiz level 3): a side written the other way round is flagged with the side that is right, while the verdict stays as judged (a side only scores when the setting asks for it).
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const naming = await quizModule('app/quiz/naming.ts');
const right = {name: 'Right radial nerve', chinese: '右橈神經', side: 'right'}, left = {name: 'Left radial nerve', chinese: '左橈神經', side: 'left'}, mid = {name: 'Sternum', chinese: '胸骨', side: 'midline'};
const c = naming.sideConflict;
assert.deepEqual(c('left radial nerve', right), {written: 'left', actual: 'right'});
assert.deepEqual(c('左橈神經', right), {written: 'left', actual: 'right'});
assert.deepEqual(c('Right radial nerve', left), {written: 'right', actual: 'left'});
assert.equal(c('right radial nerve', right), null, 'matching side');
assert.equal(c('radial nerve', right), null, 'no side written');
assert.equal(c('left sternum', mid), null, 'unpaired structures have no side to conflict');
assert.equal(c('', right), null);
// the verdict is unchanged: without the side setting a wrong side is still accepted as before (the feedback now says which side is right)
assert.equal(naming.judgeName('left radial nerve', right, {language: 'en', needSide: false}, []).result, 'correct');
assert.equal(naming.judgeName('left radial nerve', right, {language: 'en', needSide: true}, []).result, 'wrong', 'with the setting on, the wrong side is an error');
console.log('PASS: a side written the other way round is flagged with the right side; verdicts unchanged');
