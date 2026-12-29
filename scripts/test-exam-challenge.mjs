// 模擬考試「計時挑戰」: three ready-made rounds (station count × seconds), the best score of each kept on the device; a result is only a challenge result when the exam was set up exactly as one.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const C = await quizModule('app/quiz/exam-challenge.ts'), S = await quizModule('app/quiz/exam-setup.ts');
assert.deepEqual(C.CHALLENGES.map(c => [c.id, c.count, c.seconds]), [['quick', 10, 15], ['standard', 20, 20], ['extreme', 30, 10]]);
assert.ok(C.CHALLENGES.every(c => c.count >= S.EXAM_LIMITS.count[0] && c.count <= S.EXAM_LIMITS.count[1] && c.seconds >= S.EXAM_LIMITS.seconds[0] && c.seconds <= S.EXAM_LIMITS.seconds[1]), 'every round is inside the limits of the setup');
assert.ok(C.CHALLENGES.every(c => c.zh.endsWith('挑戰')) && new Set(C.CHALLENGES.map(c => c.zh)).size === 3, 'names say what they are, once each');
assert.equal(C.challengeOf(10, 15).id, 'quick'); assert.equal(C.challengeOf(20, 20).id, 'standard'); assert.equal(C.challengeOf(30, 10).id, 'extreme');
assert.equal(C.challengeOf(10, 20), undefined, 'a custom exam is not a challenge'); assert.equal(C.challengeOf(50, 30), undefined, 'the default exam is not a challenge');
// the best: a higher score is a record, equal or lower is not, 0 is not worth a record
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
assert.equal(C.loadBest('quick', store), null);
assert.deepEqual(C.recordBest('quick', 0, 10, '2026-12-28', store), {best: null, record: false, unsaved: false}, '0 is no record');
const first = C.recordBest('quick', 6, 10, '2026-12-28', store); assert.equal(first.record, true); assert.deepEqual(first.best, {score: 6, total: 10, at: '2026-12-28'});
assert.equal(C.recordBest('quick', 6, 10, '2026-12-29', store).record, false, 'equal is not a record'); assert.equal(C.recordBest('quick', 4, 10, '2026-12-29', store).record, false);
assert.deepEqual(C.loadBest('quick', store), first.best, 'a worse result keeps the best');
const better = C.recordBest('quick', 7.5, 10, '2026-12-30', store); assert.equal(better.record, true); assert.equal(better.best.score, 7.5, 'a half point counts (handwriting)');
assert.equal(C.loadBest('standard', store), null, 'each round has its own best'); assert.equal(C.loadBest('extreme', store), null);
// damaged or blocked storage never throws
mem.set('mj-exam-best:extreme', '{"score":9,"total":3}'); assert.equal(C.loadBest('extreme', store), null, 'more than the total is ignored'); mem.set('mj-exam-best:standard', 'no'); assert.equal(C.loadBest('standard', store), null);
assert.equal(C.loadBest('quick', {getItem() {throw new Error('blocked');}}), null);
const full = C.recordBest('quick', 5, 10, 'd', {getItem: () => null, setItem() {throw new Error('full');}});
assert.deepEqual([full.record, full.unsaved], [false, true], 'a full or blocked storage is no record: the result says it could not be kept');
assert.deepEqual([C.recordBest('quick', 5, 10, 'd', null).record, C.recordBest('quick', 5, 10, 'd', null).unsaved], [false, true], 'no storage at all: the same');
// the page: a button per round fills in count and seconds, the result compares with the best
const exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(exam, /data-challenge=\{c\.id\}[\s\S]*onClick=\{\(\) => update\(\{count: c\.count, seconds: c\.seconds\}\)\}/, 'one press sets the round up');
assert.match(exam, /challengeOf\(all\.length, setup\.seconds\)/, 'only a round set up exactly as a challenge is compared');
assert.match(exam, /recordBest\(round\.id, score, all\.length, dayKey\(\)\)/, 'the result is kept when it is a record');
assert.match(exam, /新紀錄！/, 'the result says so');assert.match(exam, /challenge\.unsaved \? [^:]*成績未能儲存/, 'an unsaved result says it could not be kept instead of 「新紀錄！」');
assert.match(fs.readFileSync('app/quiz/quiz.css', 'utf8'), /\.exam-challenge\[aria-pressed="true"\]\{[^}]*box-shadow:inset 0 0 0 2px/, 'the chosen round has a clear frame');
console.log('Exam challenge passed: three rounds, best score per round, records, damaged storage, page wiring.');
