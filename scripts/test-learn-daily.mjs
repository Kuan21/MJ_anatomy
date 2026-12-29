// 學習「每日 10 題」: the day's ten of a region are the due reviews first, then what needs another look, then structures of passed lessons, then any other; the same ten all day, none twice; the card says whether today is done and the streak.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const D = await quizModule('app/quiz/daily.ts');
const ids = (p, n) => Array.from({length: n}, (_, i) => `${p}${i}`);
const pools = {due: ids('d', 3), weak: ids('w', 4), passed: ids('p', 20), other: ids('o', 30)};
const a = D.pickDaily('head:2026-12-28:daily', pools);
assert.equal(a.length, 10, 'ten questions');
assert.equal(new Set(a).size, 10, 'none twice');
assert.ok(ids('d', 3).every(x => a.includes(x)), 'everything due is in');
assert.ok(ids('w', 4).every(x => a.includes(x)), 'everything that needs another look is in');
assert.equal(a.filter(x => x.startsWith('p')).length, 3, 'the rest comes from passed lessons first');
assert.ok(!a.some(x => x.startsWith('o')), 'other structures only when nothing else is left');
assert.deepEqual(D.pickDaily('head:2026-12-28:daily', pools), a, 'the same day gives the same ten');
assert.notDeepEqual(D.pickDaily('head:2026-12-29:daily', pools), a, 'another day, other ten');
assert.notDeepEqual(D.pickDaily('neck:2026-12-28:daily', pools), a, 'another region, other ten');
// more due than ten: ten of them; the same structure in two lists once; fewer than ten available: all of them
assert.equal(D.pickDaily('s', {due: ids('d', 25), weak: [], passed: [], other: []}).length, 10);
assert.deepEqual([...D.pickDaily('s', {due: ['x', 'y'], weak: ['x'], passed: ['y', 'z'], other: ['z', 'q']})].sort(), ['q', 'x', 'y', 'z']);
assert.deepEqual(D.pickDaily('s', {due: [], weak: [], passed: [], other: []}), []);
const fresh = D.pickDaily('s', {due: [], weak: [], passed: [], other: ids('o', 30)}); assert.equal(fresh.length, 10, 'a new learner: ten structures of the map');

// the record: same day keeps the streak, the next day adds one, a gap starts again; the card status
const r1 = D.nextDaily(null, '2026-12-28', 7, 10); assert.deepEqual(r1, {day: '2026-12-28', correct: 7, total: 10, streak: 1});
assert.equal(D.nextDaily(r1, '2026-12-28', 9, 10).streak, 1, 'again the same day: same streak');
assert.equal(D.nextDaily(r1, '2026-12-29', 8, 10).streak, 2, 'the next day: +1');
assert.equal(D.nextDaily({...r1, streak: 5}, '2026-12-31', 8, 10).streak, 1, 'a gap: starts again');
assert.equal(D.nextDaily({...r1, day: '2026-12-31', streak: 3}, '2027-01-01', 8, 10).streak, 4, 'over the end of a month and a year');
assert.deepEqual(D.dailyStatus(null, '2026-12-28'), {doneToday: false, streak: 0});
assert.deepEqual(D.dailyStatus(r1, '2026-12-28'), {doneToday: true, streak: 1});
assert.deepEqual(D.dailyStatus({...r1, streak: 4}, '2026-12-29'), {doneToday: false, streak: 4}, 'yesterday: the streak is alive');
assert.deepEqual(D.dailyStatus({...r1, streak: 4}, '2026-12-30'), {doneToday: false, streak: 0}, 'two days: it is over');
// remembered per region; bad or blocked storage never throws
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v)};
D.saveDaily('head', r1, store); assert.deepEqual(D.loadDaily('head', store), r1); assert.equal(D.loadDaily('neck', store), null);
mem.set('mj-learn-daily:abdomen', '{"day":3}'); assert.equal(D.loadDaily('abdomen', store), null, 'a damaged record is ignored');
mem.set('mj-learn-daily:pelvis', 'not json'); assert.equal(D.loadDaily('pelvis', store), null);
assert.equal(D.loadDaily('head', {getItem() {throw new Error('blocked');}}), null);
assert.doesNotThrow(() => D.saveDaily('head', r1, {setItem() {throw new Error('full');}}));

// the page: the card starts a round of the day's ten without hints, the result is kept, the result page says what it is
const learn = fs.readFileSync('app/quiz/learn.tsx', 'utf8');
assert.match(learn, /data-action="daily" disabled=\{!dailyPool\} onClick=\{startDaily\}/, 'one button starts it');
assert.match(learn, /kind: 'review', daily: true, title: \{en: 'Daily 10', zh: '每日 10 題'\}, step: 'test'/, 'a round without hints');
assert.match(learn, /if \(r\.daily && total > 0\) \{const next = nextDaily\(loadDaily\(regionId\), today, correct, total\); saveDaily\(regionId, next\)/, 'the result of a finished round is kept');
assert.match(learn, /今日 10 題完成。/, 'the result page says what it is');
console.log('Learn daily passed: the ten of the day, no repeats, the record and the streak, page wiring.');
