// 「鏡頭自動對準題目」: the setting (default on, remembered locally) and the wiring of the flight in 看結構寫名稱. Source-level checks plus the setting's own functions.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const seeded = seed => {let a = seed >>> 0; return () => {a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;};};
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
// RG-15: a resize of the picture (a tablet: the answer card or the writing pad changes the layout between questions) repeats the framing of a zoomed question instead of framing the whole region
assert.match(viewer, /let framedAs: QuizView \| undefined;/, 'the framing a resize repeats');
assert.match(viewer, /frameModel\(state\?\.zoom && framedAs \? framedAs : 'fit', true\); dirty = true;/, 'a resize of a zoomed question repeats its framing, silently (no new flight)');
assert.match(viewer, /clearPin\(\); framedAs = undefined;/, 'a new question starts without a remembered framing');
assert.match(viewer, /if \(state\.zoom\) framedAs = view === 'fit' \? undefined/, '模型置中 gives the whole region back to a resize');
// picking steps (練習, 過關測驗): an area around the answer, never the answer itself
const A = await quizModule('app/quiz/area-frame.ts');
const box = (x, y, z, w = .01) => [[x, y, z], [x + w, y + w, z + w]];
const mk = (id, x, y, z, over = {}) => ({id, name: id, system: 'vascular', side: 'right', bounds: box(x, y, z), ...over});
const target = mk('t', 0, 0, 0), all = [target, ...Array.from({length: 10}, (_, i) => mk(`n${i}`, .02 * (i + 1), 0, 0)), mk('far', 5, 5, 5), mk('other', .01, 0, 0, {system: 'nerve'}), mk('left', .005, 0, 0, {side: 'left'})];
const members = A.areaMembers(all, target);
assert.ok(members.length >= 4 && members.length <= 6, 'four to six members');
assert.deepEqual(members.map(m => m.id), ['n0', 'n1', 'n2', 'n3', 'n4', 'n5'].slice(0, members.length), 'nearest first');
assert.ok(members.every(m => m.system === 'vascular' && m.side === 'right' && m.id !== 'far'), 'same kind, same side, close by');
assert.equal(A.areaMembers([target, mk('a', .02, 0, 0), mk('b', 3, 3, 3)], target).length, 1, 'a structure far away is not part of the area');
const [lo, hi] = A.areaBounds(target, members);
assert.ok(lo[0] < 0 && hi[0] > .12, 'the area holds every member');
assert.ok(A.answerOffCentre(.4, 0) && !A.answerOffCentre(0, 0) && !A.answerOffCentre(.05, .05) && !A.answerOffCentre(.9, .3), 'off the middle, still well inside the picture');
// the area stays a close-up (RG-14): the box of the answer and its members is never larger than AREA_LIMIT allows, a member that would stretch it is skipped and the next nearest one is tried
const diagOf = b => Math.hypot(...b[1].map((v, i) => v - b[0][i]));
const longTarget = mk('long', 0, 0, 0, {bounds: [[0, 0, 0], [.02, .08, .02]]});
const crowd = [longTarget, mk('near1', .03, 0, 0), mk('near2', .05, 0, 0), mk('stretch', .02, .35, 0, {bounds: [[.02, .1, 0], [.03, .45, .01]]}), mk('near3', 0, .02, .03), mk('near4', .02, .02, .02), mk('near5', .04, .04, 0)];
const picked = A.areaMembers(crowd, longTarget);
assert.ok(!picked.some(m => m.id === 'stretch'), 'a neighbour that would stretch the area is left out');
assert.ok(picked.length >= 4 && picked.some(m => m.id === 'near5'), 'the next nearest structures are taken instead');
const limitOf = t => Math.min(A.AREA_LIMIT.ceiling, Math.max(A.AREA_LIMIT.minimum, diagOf(t.bounds) * A.AREA_LIMIT.factor));
for (let i = 0; i < 200; i++) {
  const r = seeded(i), rnd = n => r() * n, pool = Array.from({length: 14}, (_, k) => mk(`p${k}`, rnd(.5), rnd(.5), rnd(.2), {bounds: (() => {const x = rnd(.5), y = rnd(.5), z = rnd(.2); return [[x, y, z], [x + rnd(.2), y + rnd(.3), z + rnd(.05)]];})()}));
  const t = pool[0], members = A.areaMembers(pool, t), [lo, hi] = A.areaBounds(t, members, 0);
  assert.ok(members.length <= A.AREA_MEMBERS.max, 'at most six members');
  assert.ok(diagOf([lo, hi]) <= Math.max(limitOf(t), diagOf(t.bounds)) + 1e-9, `case ${i}: the area is larger than the limit`);
}
const learnSrc = read('app/quiz/learn.tsx');
assert.match(learnSrc, /zoom: know \? 'target' : autoZoom \? 'area' : undefined/, 'practice and pass test open on an area');
assert.match(viewer, /const area = state\.zoom === 'area' && !state\.target\.space/, 'a space question keeps its own opening');
assert.match(viewer, /if \(area\) offCentre\(box\)/, 'the answer is moved off the middle');
assert.ok(!/computeAutoGlass[^\n]*area/.test(viewer) && !/area[^\n]*applyTargetColour/.test(viewer), 'the area view marks nothing');
console.log('Quiz auto zoom passed: setting, wiring and flight.');
