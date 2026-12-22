// 「鏡頭自動對準題目」: the setting (default on, remembered locally) and the wiring of the flight in 看結構寫名稱. Source-level checks plus the setting's own functions.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const read = f => fs.readFileSync(f, 'utf8');
const viewer = read('app/quiz/viewer.ts'), page = read('app/quiz/page.tsx'), exam = read('app/quiz/exam.tsx'), learn = read('app/quiz/learn.tsx');
const store = () => {const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)};};
const mod = await quizModule('app/quiz/auto-zoom.ts');
const s = store();
assert.equal(mod.readAutoZoom(s), true, 'on by default');
mod.writeAutoZoom(false, s); assert.equal(mod.readAutoZoom(s), false, 'off is remembered');
mod.writeAutoZoom(true, s); assert.equal(mod.readAutoZoom(s), true, 'on again');
assert.equal(mod.readAutoZoom(null), true, 'no storage: on');
assert.equal(mod.readAutoZoom({getItem() {throw new Error('blocked');}}), true, 'blocked storage: on');
// the toggle exists on the naming setup; only naming with the setting on opens zoomed and flying
assert.match(page, /鏡頭自動對準題目/, 'the toggle');
assert.match(page, /zoom: naming && autoZoom \? 'target' : undefined, fly: naming && autoZoom/, 'zoom and flight follow the setting');
// the flight: 0.6 s, from the whole region, glass found from the final view, ended by a drag or reduced motion
assert.match(viewer, /const FLIGHT_MS = 600/, '0.6 s');
assert.match(viewer, /state\.fly && view === 'know' && !silent && !reducedMotion\(\)/, 'flies only on the opening view, not with reduced motion');
assert.ok(viewer.indexOf('computeAutoGlass();') < viewer.indexOf('flight = {from:'), 'glass is found from the final view, before the camera is put back to the start');
assert.match(viewer, /controls\.addEventListener\('start', \(\) => \{flight = undefined;\}\)/, 'a drag ends the flight');
assert.match(viewer, /stepFlight\(\);\s*controls\.update\(\)/, 'the flight advances in the render loop');
// the mock exam and the learn steps other than 認識 are not touched
assert.ok(!/fly:/.test(exam), 'the mock exam does not fly');
assert.equal((learn.match(/fly:/g) ?? []).length, 1, 'the lessons fly only in the anatomy tour');
assert.match(learn, /fly: touring \? 'previous' : undefined/, 'and then from the previous structure');
// picking steps (練習, 過關測驗): an area around the answer, never the answer itself
const A = await quizModule('app/quiz/area-frame.ts');
const box = (x, y, z, w = .01) => [[x, y, z], [x + w, y + w, z + w]];
const mk = (id, x, y, z, over = {}) => ({id, name: id, system: 'vascular', side: 'right', bounds: box(x, y, z), ...over});
const target = mk('t', 0, 0, 0), all = [target, ...Array.from({length: 10}, (_, i) => mk(`n${i}`, .02 * (i + 1), 0, 0)), mk('far', 5, 5, 5), mk('other', .01, 0, 0, {system: 'nerve'}), mk('left', .005, 0, 0, {side: 'left'})];
const members = A.areaMembers(all, target);
assert.equal(members.length, 6, 'at most six members');
assert.deepEqual(members.map(m => m.id), ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'], 'nearest first');
assert.ok(members.every(m => m.system === 'vascular' && m.side === 'right' && m.id !== 'far'), 'same kind, same side, close by');
assert.equal(A.areaMembers([target, mk('a', .02, 0, 0), mk('b', 3, 3, 3)], target).length, 1, 'a structure far away is not part of the area');
const [lo, hi] = A.areaBounds(target, members);
assert.ok(lo[0] < 0 && hi[0] > .12, 'the area holds every member');
assert.ok(A.answerOffCentre(.4, 0) && !A.answerOffCentre(0, 0) && !A.answerOffCentre(.05, .05) && !A.answerOffCentre(.9, .3), 'off the middle, still well inside the picture');
const learnSrc = read('app/quiz/learn.tsx');
assert.match(learnSrc, /zoom: know \? 'target' : autoZoom \? 'area' : undefined/, 'practice and pass test open on an area');
assert.match(viewer, /const area = state\.zoom === 'area' && !state\.target\.space/, 'a space question keeps its own opening');
assert.match(viewer, /if \(area\) offCentre\(box\)/, 'the answer is moved off the middle');
assert.ok(!/computeAutoGlass[^\n]*area/.test(viewer) && !/area[^\n]*applyTargetColour/.test(viewer), 'the area view marks nothing');
console.log('Quiz auto zoom passed: setting, wiring and flight.');
