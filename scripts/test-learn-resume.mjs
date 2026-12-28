// 學習「繼續上次的關卡」: the lesson opened last on a map is where the learner goes on; a passed one leads to the next open lesson; a locked or missing one shows nothing; the two maps (by kind, by chapter) remember their own.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const P = await quizModule('app/quiz/learn-progress.ts');
const lesson = key => ({key, ids: [key]});
const keyOf = l => `scope|${l.key}`;
const lessons = ['a-1', 'a-2', 'a-3', 'b-1', 'b-2'].map(lesson);
// two groups (two categories or two chapters): a chain of three and a chain of two
const mapFor = progress => P.mapOf(lessons.map(l => ({...l, category: l.key[0]})), keyOf, progress, false);
const passed = k => ({[keyOf(lesson(k))]: {passed: true, best: 90, tries: 1, at: '2026-12-28'}});

assert.equal(P.continueLesson(mapFor({}), null), undefined, 'nothing opened yet: no button');
assert.equal(P.continueLesson(mapFor({}), 'zzz'), undefined, 'a lesson that is not on this map: no button');
assert.equal(P.continueLesson(mapFor({}), 'a-1').lesson.key, 'a-1', 'the open lesson opened last');
assert.equal(P.continueLesson(mapFor({}), 'a-3'), undefined, 'a locked lesson (nothing before it is passed) shows nothing');
assert.equal(P.continueLesson(mapFor(passed('a-1')), 'a-1').lesson.key, 'a-2', 'passed since: the next open lesson of the chain');
assert.equal(P.continueLesson(mapFor({...passed('a-1'), ...passed('a-2')}), 'a-2').lesson.key, 'a-3');
assert.equal(P.continueLesson(mapFor({...passed('a-1'), ...passed('a-2'), ...passed('a-3')}), 'a-3').lesson.key, 'b-1', 'the chain is done: the next open lesson of the map');
assert.equal(P.continueLesson(mapFor({...passed('a-1'), ...passed('a-2'), ...passed('a-3'), ...passed('b-1'), ...passed('b-2')}), 'b-2'), undefined, 'everything passed: nothing to go on with');

// remembered per region and per map; blocked storage never throws
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
assert.equal(P.loadLast('head', 'chapter', store), null);
P.saveLast('head', 'chapter', 'ch-orbit', store); P.saveLast('head', 'type', 'bone-skull', store); P.saveLast('neck', 'chapter', 'ch-larynx', store);
assert.equal(P.loadLast('head', 'chapter', store), 'ch-orbit'); assert.equal(P.loadLast('head', 'type', store), 'bone-skull'); assert.equal(P.loadLast('neck', 'chapter', store), 'ch-larynx');
assert.equal(P.loadLast('head', 'chapter', {getItem() {throw new Error('blocked');}}), null);
assert.doesNotThrow(() => P.saveLast('head', 'chapter', 'x', {setItem() {throw new Error('full');}}));

// the page: opening a lesson (the steps or the direct test) remembers it, the map shows the card with its own button
const learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
assert.equal((learn.match(/saveLast\(regionId, mapMode, lesson\.key\)/g) ?? []).length, 2, 'startLesson and startTest remember the lesson');
assert.match(learn, /continueLesson\(map, loadLast\(regionId, mapMode\)\)/, 'the map asks for the lesson to go on with');
assert.match(learn, /data-action="resume" onClick=\{\(\) => startLesson\(resume\.lesson\)\}/, 'one button opens it');
assert.match(learn, /繼續上次的關卡/, 'the name says what it does');
console.log('Learn resume passed: the last lesson of each map is remembered, a passed one leads on, locked or missing shows nothing, page wiring.');
