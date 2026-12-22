// Learn mode: "直接考過關測驗" on every unlocked lesson card and "重考過關測驗" on the result page both start step 3 directly (same test, same 80 % bar).
import assert from 'node:assert/strict';
import fs from 'node:fs';
const src = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
const css = fs.readFileSync('app/quiz/quiz.css', 'utf8');
const lp = fs.readFileSync('app/quiz/learn-progress.ts', 'utf8');
const fn = (name) => { const i = src.indexOf(`const ${name} =`); assert.ok(i >= 0, `${name} exists`); return src.slice(i, src.indexOf('\n  const ', i + 10)); };

const start = fn('startTest');
assert.match(start, /step: 'test'/, 'the direct test starts at step 3');
assert.match(start, /seededShuffle\(picked, `\$\{regionId\}:\$\{lesson\.key\}:test\$\{again\}`\)/, 'same queue seed as the normal step 3 (the sides of the pairs are drawn first)');
assert.match(start, /retest \? `:again/, 'a retest changes the seed');
assert.match(start, /pickSides\(lesson\.items, roundSeed\(lesson\) \+ again\)/, 'a retest draws the sides of the pairs again');
assert.match(start, /markStarted/, 'the lesson counts as started');
assert.ok(!/known|practice/.test(start.replace(/step: 'test'/, '')), 'no learning step is queued');

// map: a button on every unlocked card, none on a locked one, not nested inside the card button
const mapBtn = src.indexOf('data-action="direct-test"');
assert.ok(mapBtn > 0 && src.slice(src.lastIndexOf('state !== ', mapBtn), mapBtn).includes("'locked' && <button"), 'a button on every unlocked card, none on a locked one');
assert.ok(src.slice(mapBtn, mapBtn + 200).includes('startTest(lesson)') && src.slice(mapBtn, mapBtn + 260).includes('直接考過關測驗'));
assert.ok(src.lastIndexOf("</button>{state !== 'locked'", mapBtn) > 0, 'the direct-test button is a sibling of the card button, not inside it');
// result page: retest next to "從頭再學這一關", lessons only
const again = src.indexOf('從頭再學這一關'), retest = src.indexOf('data-action="retest"');
assert.ok(again > 0 && retest > again && retest - again < 200, 'the retest button sits next to 從頭再學這一關');
assert.ok(src.slice(retest - 120, retest + 200).includes("run.kind === 'lesson'") && src.slice(retest, retest + 200).includes('startTest(run.lesson!, true)') && src.slice(retest, retest + 260).includes('重考過關測驗'));
// the pass rule is untouched: the result still goes through the 80 % rule, the spaced review and the weak marks
assert.match(lp, /PASS_RATE = 0\.8/);
assert.match(src, /remember\(target\.id, ok\)/);
assert.match(src, /recordTest/);
assert.ok(/\.lesson-direct/.test(css));
console.log('learn direct test: map button, retest button, seeds and untouched pass rule OK');
