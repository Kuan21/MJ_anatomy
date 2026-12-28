// 模擬考試的提示音（app/quiz/exam-sound.ts）：最後 5 秒每秒一聲滴答、時間到一聲鐘、考完三聲鐘；聲音在瀏覽器現場合成，沒有音檔；沒有 Web Audio 的環境不出聲也不丟錯；預設開、可在設定與考試中關閉。
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';

const S = await quizModule('app/quiz/exam-sound.ts'), E = await quizModule('app/quiz/exam-setup.ts');

// which ticks fall in a step of the clock: 5, 4, 3, 2, 1 once each, never at 0 (that is the bell), never when the clock does not move
assert.deepEqual(S.ticksBetween(30, 29.8), []);
assert.deepEqual(S.ticksBetween(5.1, 4.9), [5]);
assert.deepEqual(S.ticksBetween(5, 4.8), [], 'at exactly 5 the tick belongs to the step that crosses it, not to the first reading');
assert.deepEqual(S.ticksBetween(1.2, .9), [1]);
assert.deepEqual(S.ticksBetween(1, 0), [], '0 is the bell, not a tick');
assert.deepEqual(S.ticksBetween(6, 2.5), [5, 4, 3], 'a slow frame never loses a tick');
const all = []; let prev = 30; for (let t = 30; t >= 0; t -= .2) { all.push(...S.ticksBetween(prev, t)); prev = t; }
assert.deepEqual(all, [5, 4, 3, 2, 1], 'over a whole station each second of the last five ticks exactly once');

// the bell is synthesised: a few partials (no audio file anywhere), each dying away
assert.ok(S.BELL_PARTIALS.length >= 3 && S.BELL_PARTIALS.every(p => p.ratio > 0 && p.gain > 0 && p.decay > 0));
assert.equal(S.BELL_PARTIALS[0].ratio, 1);
const src = fs.readFileSync('app/quiz/exam-sound.ts', 'utf8');
assert.ok(/createOscillator/.test(src) && !/\.(mp3|wav|ogg|m4a)\b|new Audio\(|fetch\(|<audio/.test(src), 'the sound is made by oscillators, no file is loaded');

// no Web Audio (here, and in old browsers): silent, never throws
assert.doesNotThrow(() => { S.unlock(); S.tick(3); S.tick(1); S.bell(); S.bell(3); });
// with Web Audio: a tick is one note, a bell is every partial of every stroke, the last tick is higher, three strokes at most
class FakeCtx {
  constructor() { FakeCtx.made++; this.state = 'running'; this.currentTime = 0; this.destination = {}; }
  resume() { this.state = 'running'; return Promise.resolve(); }
  createOscillator() { const o = {type: '', frequency: {setValueAtTime: (v, t) => FakeCtx.notes.push([v, t])}, connect: x => x, start() {}, stop() {}}; return o; }
  createGain() { return {gain: {setValueAtTime() {}, exponentialRampToValueAtTime() {}}, connect: x => x}; }
}
FakeCtx.made = 0; FakeCtx.notes = [];
globalThis.AudioContext = FakeCtx;
S.tick(3); assert.equal(FakeCtx.notes.length, 1); assert.equal(FakeCtx.notes[0][0], S.TICK_PITCH.normal);
FakeCtx.notes = []; S.tick(1); assert.equal(FakeCtx.notes[0][0], S.TICK_PITCH.last); assert.ok(S.TICK_PITCH.last > S.TICK_PITCH.normal, 'the last tick is higher');
FakeCtx.notes = []; S.bell(1); assert.equal(FakeCtx.notes.length, S.BELL_PARTIALS.length);
FakeCtx.notes = []; S.bell(3); assert.equal(FakeCtx.notes.length, S.BELL_PARTIALS.length * 3, 'three strokes');
assert.deepEqual([...new Set(FakeCtx.notes.map(n => n[1]))].length, 3, 'the strokes are apart in time');
FakeCtx.notes = []; S.bell(9); assert.equal(FakeCtx.notes.length, S.BELL_PARTIALS.length * 3, 'at most three strokes');
assert.equal(FakeCtx.made, 1, 'one audio context is made and kept');
delete globalThis.AudioContext;

// the setting: on by default, remembered, any other value is on
assert.equal(E.defaultExamSetup().sound, true);
const mem = new Map(), store = {getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: k => mem.delete(k)};
assert.equal(E.loadExamSetup(store).sound, true, 'nothing saved: on');
E.saveExamSetup({...E.defaultExamSetup(), sound: false}, store); assert.equal(E.loadExamSetup(store).sound, false, 'switched off is remembered');
E.saveExamSetup({...E.defaultExamSetup(), sound: true}, store); assert.equal(E.loadExamSetup(store).sound, true);

// the page: the start click unlocks the sound, the clock ticks the last five seconds and rings at time up (not at the last station, which has the three strokes of the end), the sound can be switched at the top
const exam = fs.readFileSync('app/quiz/exam.tsx', 'utf8');
assert.match(exam, /const begin = async \(\) => \{\s*unlock\(\)/, 'the start button unlocks the sound');
assert.match(exam, /for \(const s of ticksBetween\(before, remaining\)\) tick\(s\)/, 'the last five seconds tick');
assert.match(exam, /soundNow\.current && !lastStation\.current\) bell\(1\)/, 'time up rings once, except at the last station');
assert.match(exam, /soundNow\.current\) bell\(3\)/, 'the end of the exam rings three times');
assert.match(exam, /aria-pressed=\{sound\}/, 'a switch at the top of the exam');
assert.match(exam, /checked=\{setup\.sound !== false\}/, 'and one in the setup');
console.log('Exam sound passed: ticks, bell, no audio files, silent without Web Audio, setting remembered, page wiring.');
