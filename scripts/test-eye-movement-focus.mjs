// Eye movements, display side: while a movement or a palsy is shown the covering structures fade to 15 %, the camera turns to the front,
// and everything returns when the movement ends. The pure parts (which layers, how far, easing bounds) are checked here; the viewer wiring is checked on the source.
// Prints pass/fail only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const {EYE_FADE_LAYERS, EYE_FADE_OPACITY, fadedOpacity} = await quizModule('app/mj-eye-movement.ts');
const {EYE_LAYERS} = await quizModule('app/mj-eye-atlas.ts');
assert.deepEqual([...EYE_FADE_LAYERS].map(i => EYE_LAYERS[i].name), ['Eyelids & conjunctiva', 'Lacrimal apparatus'], 'faded layers are the eyelids, conjunctiva and lacrimal apparatus');
assert.equal(EYE_FADE_OPACITY, .15);
assert.equal(fadedOpacity(1, 0), 1, 'no fade: unchanged');
assert.ok(Math.abs(fadedOpacity(1, 1) - .15) < 1e-12, 'full fade: 15 %');
assert.equal(fadedOpacity(.08, 1), .08, 'an already fainter part is never made more opaque');
assert.equal(fadedOpacity(.6, 0), .6);
let last = 1; for (let k = 0; k <= 10; k++) {const v = fadedOpacity(1, k / 10); assert.ok(v <= last + 1e-12, 'monotone'); last = v;}
assert.equal(fadedOpacity(1, 2), fadedOpacity(1, 1), 'fade is clamped'); assert.equal(fadedOpacity(1, -1), 1);
// wiring in the viewer and the page
const viewer = readFileSync('app/organ/eye-viewer.ts', 'utf8'), page = readFileSync('app/organ/eye.tsx', 'utf8');
assert.ok(/fadeTarget = movement \? 1 : 0/.test(viewer), 'fade target follows the movement');
assert.ok(/frameParts\(true, DIRECTIONS\.front\)/.test(viewer), 'a movement turns the camera to the front');
assert.ok(/beforeMovement = null/.test(viewer) && /toPosition: beforeMovement\.position/.test(viewer), 'the camera is restored when the movement ends');
assert.ok(/setExplode[^\n]*movementId: explode > 0 \? null/.test(page), 'dragging Separate ends the movement');
console.log('Eye movement display OK: covering layers fade to 15 %, camera to the front, restored afterwards.');
