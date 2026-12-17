// 學習記錄（本機版）: the history of Quiz runs and mock exams, export / import with merging, the storage request, and the rule that progress is kept in localStorage
// (never sessionStorage). Pure functions with a fake storage; no browser. Prints pass/fail only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const S = await quizModule('app/study-records/store.ts');
const progress = await quizModule('app/quiz/learn-progress.ts');
const lesson = await quizModule('app/quiz/lesson-progress.ts');
const mistakes = await quizModule('app/quiz/mistakes.ts');

class Fake {
  constructor() {this.m = new Map(); this.fail = false;}
  get length() {return this.m.size;}
  key(i) {return [...this.m.keys()][i] ?? null;}
  getItem(k) {return this.m.has(k) ? this.m.get(k) : null;}
  setItem(k, v) {if (this.fail) throw new Error('full'); this.m.set(k, String(v));}
  removeItem(k) {this.m.delete(k);}
}
const day = n => `2026-12-${String(n).padStart(2, '0')}`;
const at = (n, h = 10) => new Date(Date.UTC(2026, 11, n, h)).toISOString();

// ---- 1. learning progress and stars are kept in localStorage and survive "reopening" (a new reader of the same storage) ----
const sources = ['app/quiz/learn-progress.ts', 'app/quiz/lesson-progress.ts', 'app/quiz/mistakes.ts', 'app/study-records/store.ts'].map(f => [f, readFileSync(f, 'utf8')]);
for (const [f, src] of sources) assert.ok(!/sessionStorage/.test(src), `${f}: progress must not use sessionStorage`);
for (const f of ['app/quiz/learn-progress.ts', 'app/quiz/lesson-progress.ts']) assert.ok(/localStorage/.test(readFileSync(f, 'utf8')) || /defaultStore/.test(readFileSync(f, 'utf8')), `${f}: uses the default (local) storage`);
assert.ok(/localStorage/.test(readFileSync('app/quiz/lesson-progress.ts', 'utf8')), 'the default store is localStorage');
{
  const ls = new Fake();
  let p = progress.recordTest({}, 'sc/L1', 9, 10, day(1)); progress.saveProgress('head', p, ls);
  let r = lesson.recordResult({}, 'sc/L1', {stars: 3, accuracy: 100, wpm: 20, at: day(1)}); lesson.saveResults('head', r, ls);
  const reopened = progress.loadProgress('head', ls);            // a new page load reads the same storage
  assert.equal(reopened['sc/L1'].passed, true); assert.ok(reopened['sc/L1'].best >= 90);
  assert.equal(lesson.loadResults('head', ls)['sc/L1'].stars, 3);
  const none = progress.loadProgress('head', null); assert.deepEqual(none, {});     // no storage: still fine
  const broken = {getItem() {throw new Error('blocked');}, setItem() {throw new Error('blocked');}, removeItem() {}};
  assert.deepEqual(progress.loadProgress('head', broken), {}); progress.saveProgress('head', p, broken);
}

// ---- 2. history ----
{
  const ls = new Fake();
  assert.deepEqual(S.loadHistory(ls), []);
  for (let i = 1; i <= 25; i++) S.addHistory({kind: i % 2 ? 'quiz' : 'exam', scope: '頭、頸', count: 10, score: i % 11, seconds: 60 + i}, ls, new Date(at(i % 28 + 1, i % 20)));
  const list = S.loadHistory(ls);
  assert.equal(list.length, 25); assert.ok(S.HISTORY_SHOWN === 20 && list.slice(0, S.HISTORY_SHOWN).length === 20);
  for (let i = 1; i < list.length; i++) assert.ok(Date.parse(list[i - 1].at) >= Date.parse(list[i].at), 'newest first');
  for (let i = 0; i < 120; i++) S.addHistory({kind: 'quiz', scope: '胸', count: 5, score: 3, seconds: 30}, ls, new Date(Date.UTC(2027, 0, 1, 0, 0, i)));
  assert.equal(S.loadHistory(ls).length, S.HISTORY_KEPT, 'oldest dropped past the cap');
  S.clearHistory(ls); assert.deepEqual(S.loadHistory(ls), []);
  // invalid runs are ignored, damaged storage reads as empty, half points are kept
  assert.equal(S.addHistory({kind: 'quiz', scope: 'x', count: -1, score: 1, seconds: 1}, ls).length, 0);
  assert.equal(S.addHistory({kind: 'quiz', scope: 'x', count: 5, score: Number.NaN, seconds: 1}, ls).length, 0);
  assert.equal(S.addHistory({kind: 'exam', scope: '腹', count: 5, score: 2.5, seconds: null}, ls)[0].score, 2.5);
  ls.setItem(S.HISTORY_KEY, '{not json'); assert.deepEqual(S.loadHistory(ls), []);
  ls.setItem(S.HISTORY_KEY, JSON.stringify([{id: 'a'}, 5, null, {id: 'b', kind: 'quiz', at: at(1), scope: 's', count: 1, score: 1, seconds: 3}])); assert.equal(S.loadHistory(ls).length, 1);
  const full = new Fake(); full.fail = true; assert.doesNotThrow(() => S.addHistory({kind: 'quiz', scope: 's', count: 1, score: 1, seconds: 1}, full));
  assert.doesNotThrow(() => S.addHistory({kind: 'quiz', scope: 's', count: 1, score: 1, seconds: 1}, null));
}

// ---- 3. export, then import on another device: merged, no duplicates, nothing newer is overwritten ----
const make = () => {
  const ls = new Fake();
  progress.saveProgress('head', {'a/L1': {started: day(1), passed: true, best: 90, tries: 2, at: day(5)}, 'a/L2': {started: day(2), passed: false, best: 40, tries: 1, at: day(3)}}, ls);
  lesson.saveResults('head', {'a/L1': {stars: 2, accuracy: 85, wpm: 20, at: day(4)}}, ls);
  ls.setItem('mj-quiz-review:head', JSON.stringify({s1: {stage: 1, due: day(10)}, s2: {stage: 0, due: day(4)}}));
  mistakes.saveMistakes('head:L1', ['m1', 'm2'], ls);
  S.addHistory({kind: 'quiz', scope: '頭', count: 10, score: 8, seconds: 120}, ls, new Date(at(5)));
  return ls;
};
const a = make(), file = JSON.stringify(S.exportRecords(a, new Date(at(6))));
assert.ok(file.length < S.MAX_IMPORT_BYTES);
const exported = JSON.parse(file); assert.equal(exported.app, S.EXPORT_APP); assert.equal(exported.version, S.EXPORT_VERSION);
assert.ok(!/筆記|共筆/.test(file), 'no notes in a record file');
{
  const b = new Fake();   // another device with newer progress on one lesson, older on another
  progress.saveProgress('head', {'a/L1': {started: day(3), passed: false, best: 70, tries: 5, at: day(9)}, 'a/L3': {passed: true, best: 100, tries: 1, at: day(8)}}, b);
  lesson.saveResults('head', {'a/L1': {stars: 1, accuracy: 60, wpm: 30, at: day(12)}}, b);
  {
    b.setItem('mj-quiz-review:head', JSON.stringify({s1: {stage: 2, due: day(20)}, s2: {stage: 3, due: day(2)}}));
    mistakes.saveMistakes('head:L1', ['m2', 'm9'], b);
    S.addHistory({kind: 'exam', scope: '腹', count: 20, score: 12.5, seconds: 900}, b, new Date(at(7)));
  }
  const result = S.importRecords(file, b);
  assert.equal(result.ok, true, JSON.stringify(result));
  const learn = progress.loadProgress('head', b);
  assert.equal(learn['a/L1'].passed, true, 'a pass is never taken away');
  assert.equal(learn['a/L1'].best, 90); assert.equal(learn['a/L1'].tries, 5); assert.equal(learn['a/L1'].at, day(9), 'later day wins'); assert.equal(learn['a/L1'].started, day(1), 'earlier start kept');
  assert.equal(learn['a/L3'].best, 100, 'what only this device had stays'); assert.equal(learn['a/L2'].best, 40, 'what only the file had is added');
  const stars = lesson.loadResults('head', b)['a/L1'];
  assert.equal(stars.stars, 2, 'stars never go down'); assert.equal(stars.wpm, 30, 'the later attempt gives speed'); assert.equal(stars.at, day(12));
  const review = lesson.loadReview('head', b);
  assert.equal(review.s1.due, day(20), 'newer review kept'); assert.equal(review.s2.due, day(4), 'newer review from the file kept');
  assert.deepEqual([...mistakes.loadMistakes('head:L1', b)].sort(), ['m1', 'm2', 'm9']);
  assert.equal(S.loadHistory(b).length, 2);
  // importing the same file again changes nothing
  const before = JSON.stringify([...b.m.entries()].sort());
  const again = S.importRecords(file, b); assert.equal(again.ok, true);
  assert.equal(JSON.stringify([...b.m.entries()].sort()), before, 'second import is a no-op (no duplicates)');
  assert.equal(S.loadHistory(b).length, 2);
  // the other direction ends with the same content
  const back = S.importRecords(JSON.stringify(S.exportRecords(b, new Date(at(8)))), a); assert.equal(back.ok, true);
  assert.deepEqual(S.collectRecords(a), S.collectRecords(b), 'both devices hold the same after exchanging files');
}

// ---- 4. bad files never touch the records ----
{
  const c = make(), snapshot = JSON.stringify([...c.m.entries()].sort());
  const bad = ['', 'nope', '[]', '{}', JSON.stringify({app: 'other', version: 1, data: {}}), JSON.stringify({app: S.EXPORT_APP, version: 99, data: {}}), JSON.stringify({app: S.EXPORT_APP, version: 1}),
    JSON.stringify({app: S.EXPORT_APP, version: 1, data: {learn: []}}), JSON.stringify({app: S.EXPORT_APP, version: 1, data: {history: 'x'}}), 'x'.repeat(S.MAX_IMPORT_BYTES + 1)];
  for (const text of bad) {const r = S.importRecords(text, c); assert.equal(r.ok, false, `refused: ${text.slice(0, 30)}`); assert.ok(r.reason);}
  assert.equal(JSON.stringify([...c.m.entries()].sort()), snapshot, 'refused files change nothing');
  // entries that are not valid are dropped, the valid ones still merge, nothing unknown is written
  const mixed = JSON.stringify({app: S.EXPORT_APP, version: 1, data: {learn: {head: {'x/L1': {passed: true, best: 55, tries: 1, at: day(2)}, bad: 'str', 'x/L2': {passed: true, best: 9999, tries: -3, at: 5}}, '../evil': {k: {passed: true}}}, mistakes: {'head:L1': ['q1', 5, null, {}]}, other: {x: 1}, history: [{id: 'z'}]}});
  const r = S.importRecords(mixed, c); assert.equal(r.ok, true); assert.ok(r.dropped >= 2, 'bad entries counted');
  assert.equal(progress.loadProgress('head', c)['x/L1'].best, 55);
  assert.ok(![...c.m.keys()].some(k => k.includes('evil') || k.includes('other')), 'unknown keys are never written');
  assert.ok(mistakes.loadMistakes('head:L1', c).includes('q1'));
  // a full storage: the import is reported, records stay valid
  const d = make(); d.fail = true; const r2 = S.importRecords(file, d); assert.equal(r2.ok, false);
  assert.equal(S.importRecords(file, null).ok, false);
}

// ---- 5. asking the browser to keep storage ----
{
  assert.equal(await S.requestPersistence(undefined), 'unsupported');
  assert.equal(await S.requestPersistence({persisted: async () => true, persist: async () => {throw new Error('x');}}), 'persisted');
  assert.equal(await S.requestPersistence({persisted: async () => false, persist: async () => true}), 'persisted');
  assert.equal(await S.requestPersistence({persisted: async () => false, persist: async () => false}), 'not-persisted');
  assert.equal(await S.requestPersistence({persist: async () => {throw new Error('x');}}), 'unsupported');
}
// ---- 6. the pages are wired ----
const run = readFileSync('app/quiz/run.tsx', 'utf8'), exam = readFileSync('app/quiz/exam.tsx', 'utf8'), main = readFileSync('web/main.tsx', 'utf8'), nav = readFileSync('app/quiz/mode-nav.tsx', 'utf8');
assert.ok(/addHistory\(/.test(run) && /kind: 'quiz'/.test(run), 'Quiz run writes the history');
assert.ok(/addHistory\(/.test(exam) && /kind: 'exam'/.test(exam), 'the mock exam writes the history');
assert.ok(/#\/records/.test(nav) && /study-records/.test(main) && /requestPersistence/.test(main), 'records page is routed and linked, storage is requested');
console.log('Study records OK: history, export / import merge, bad-file refusal, persistence request, localStorage-only progress.');
