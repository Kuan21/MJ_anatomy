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
assert.ok(!/fly:/.test(exam) && !/fly:/.test(learn), 'only the Quiz flies');
console.log('Quiz auto zoom passed: setting, wiring and flight.');
