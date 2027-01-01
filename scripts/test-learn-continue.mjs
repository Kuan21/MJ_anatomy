// 學習 entrance: 「繼續上次」 leads back to the lesson opened last (any region); with no record it says 「從這裡開始」 and starts the first open lesson of the first region.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const {saveVisit, loadVisit, continueLesson} = await quizModule('app/quiz/learn-progress.ts');
const memory = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, String(v))};};
const store = memory();
assert.equal(loadVisit(store), null, 'no record at first');
saveVisit({region: 'lower-limb', mode: 'type', key: 'bone-3', zh: '骨・大腿', en: 'Bones · Thigh', at: 5}, store);
assert.deepEqual(loadVisit(store), {region: 'lower-limb', mode: 'type', key: 'bone-3', zh: '骨・大腿', en: 'Bones · Thigh', at: 5});
saveVisit({region: 'thorax', mode: 'type', key: 'muscle-1', zh: '肌肉・胸壁', en: 'Muscles · Chest wall', at: 9}, store);
assert.equal(loadVisit(store).region, 'thorax', 'the last lesson opened anywhere is the one remembered');
assert.equal(loadVisit({getItem: () => '{broken'}), null, 'damaged record: none');
assert.equal(loadVisit({getItem: () => JSON.stringify({region: 1})}), null, 'wrong shape: none');
// a passed lesson leads to the next open one; a locked or missing one to nothing (the page then starts the first open lesson)
const map = [{items: [{lesson: {key: 'a'}, state: 'passed'}, {lesson: {key: 'b'}, state: 'current'}, {lesson: {key: 'c'}, state: 'locked'}]}];
assert.equal(continueLesson(map, 'a').lesson.key, 'b'); assert.equal(continueLesson(map, 'b').lesson.key, 'b'); assert.equal(continueLesson(map, 'c'), undefined); assert.equal(continueLesson(map, null), undefined);

const hub = fs.readFileSync('app/quiz/learn-hub.tsx', 'utf8'), learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
assert.ok(hub.includes("'繼續上次'") && hub.includes("'從這裡開始'") && hub.includes('?continue=1'), 'the entrance shows 繼續上次 / 從這裡開始 and leads to the lesson');
assert.ok(hub.indexOf('learn-continue') < hub.indexOf('quiz-hub-intro'), 'it is the first thing on the page');
assert.ok(/continue=1/.test(learn) && learn.includes('saveVisit('), 'the lesson page opens the lesson and remembers every lesson it opens');
assert.equal((learn.match(/saveVisit\(/g) ?? []).length, 2, 'both ways of starting a lesson (認識 and the pass test) remember it');
console.log('Learn continue passed: the last lesson opened anywhere is remembered; with no record the entrance starts the first open lesson.');
