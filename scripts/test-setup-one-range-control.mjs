// RG-16: the Quiz setup pages had two controls for the range that overlapped: 「題目範圍：包括延伸／只考摘要」 (which filtered by the first exam's list and left 5 of the 203 default head questions) and the 「包括延伸範圍」 tick.
// Now 「包括延伸範圍」 is the one control (off: the default range; on: default plus extended); the mock exam asks the default range only and has no such tick; the old combined head-and-neck addresses open the head.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';

const read = f => fs.readFileSync(f, 'utf8');
const setupPage = read('app/quiz/setup-page.tsx'), page = read('app/quiz/page.tsx'), exam = read('app/quiz/exam.tsx'), main = read('web/main.tsx');
assert.ok(!/題目範圍/.test(setupPage) && !/只考摘要/.test(setupPage), 'the Quiz setup page has no second range control');
assert.ok(!/quiz-scope-field/.test(page) && !/data-scope=/.test(page) && !/只考摘要/.test(page), 'the single-region Quiz page has no second range control');
assert.ok(/ExtendedToggle/.test(setupPage) && /ExtendedToggle/.test(page), 'both keep 「包括延伸範圍」');
assert.ok(!/ExtendedToggle/.test(exam.replace(/import[^\n]*\n/g, '')) || /<ExtendedToggle[^\n]*groupsOnly/.test(exam), 'the mock exam has no single 「包括延伸範圍」 tick; only the head and neck groups (groupsOnly), all off by default');
assert.match(exam, /模擬考試只出預設範圍的構造/, 'the exam setup says what it asks');
assert.match(exam, /extended: false/, 'the exam pool is always the default range');

// a saved choice of the old button is dropped, so nobody is left with a filter they cannot see
const S = await quizModule('app/quiz/setup.ts');
const store = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)};};
const st = store(); st.setItem('mj-quiz-setup', JSON.stringify({regions: {head: ['all']}, scope: 'summary', extended: true, level: 1, count: 10, remember: true}));
const loaded = S.loadSetup(st);
assert.equal(loaded.scope, 'all', 'a saved 只考摘要 is dropped'); assert.equal(loaded.extended, true, 'the extended choice is kept');
assert.equal(S.settingsFor(loaded, 'head').scope, 'all', 'the settings of a region never carry the old filter');

// the old combined head-and-neck addresses (quiz and lessons) open the head
assert.match(main, /\/\^#\\\/\(quiz\|learn\)\\\/head-neck\(\\\?\.\*\)\?\$\//, 'the old addresses are recognised');
const re = /^#\/(quiz|learn)\/head-neck(\?.*)?$/;
assert.equal(re.exec('#/quiz/head-neck')?.[1], 'quiz'); assert.equal(re.exec('#/learn/head-neck')?.[1], 'learn');
assert.ok(!re.test('#/quiz/head') && !re.test('#/quiz/head-neck-x'), 'other addresses are not touched');
console.log('One range control passed: 「包括延伸範圍」 only; the exam has none; the old address opens the head.');
