// A head-and-neck space question opens from the side the space is seen from (the suboccipital triangle from behind), not from the region's front default.
import assert from 'node:assert/strict';
import {quizModule} from './quiz-modules.mjs';
const {openingView} = await quizModule('app/quiz/spaces.ts');
const {SPACES} = await quizModule('app/mj-spaces.ts');
const {SPACE_REGION} = await quizModule('app/quiz/spaces.ts');
const space = {space: {id: 'suboccipital'}};
assert.equal(openingView('head-neck', space, 'front'), 'space', 'a head-and-neck space must open aimed at the space');
assert.equal(openingView('head-neck', {}, 'front'), 'front', 'other head-and-neck questions keep the default view');
assert.equal(openingView('upper-limb', space, undefined), 'front', 'limb questions are unchanged');
assert.equal(openingView('back', {}, 'back'), 'back');
const def = SPACES.find(d => d.id === 'suboccipital');
assert.ok(def && SPACE_REGION[def.group] === 'head-neck');
assert.ok(def.look[2] < 0, 'the suboccipital triangle lies on the back of the neck: its view direction must come from behind (negative front component)');
// every head-and-neck space must look at a side that is not the opposite of the structure: the look vector has a clear front/back component
// (the nasal cavity is opened like a mid-sagittal section, owner 2026-12-24: it is seen from the side on purpose, so it has no front/back component)
for (const d of SPACES.filter(d => SPACE_REGION[d.group] === 'head-neck')) assert.ok(d.openSide ? Math.abs(d.look[0]) > .9 : Math.abs(d.look[2]) > .5, `${d.id}: unclear view direction`);
// the opened nasal cavity fades every bone that is not one of its listed parts: the superior, middle and inferior conchae must all be listed (lateral wall), or they are faded
// with the rest of the skull, and all three count as lateral wall when the septum is the question (check 2026-12-25)
const nasal = SPACES.find(d => d.id === 'nasal-cavity');
for (const c of ['Superior', 'Middle', 'Inferior']) {
  assert.ok(nasal.boundaries.some(b => b.en === `${c} nasal concha`), `nasal cavity: ${c.toLowerCase()} nasal concha must be a boundary`);
  assert.ok(nasal.openSide.wall.test(`left ${c.toLowerCase()} nasal concha`), `nasal cavity: ${c.toLowerCase()} nasal concha belongs to the lateral wall`);
}
console.log('quiz space opening view: ok');
