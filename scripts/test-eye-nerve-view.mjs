// Eye palsies, 「看神經」: every palsy has a viewing direction (CN III and IV from above, CN VI from the lateral side or below)
// and the muscles that fade so the damaged nerve can be seen. Prints pass/fail only.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
const {EYE_MOVEMENTS, EYE_MUSCLE_IDS} = await quizModule('app/mj-eye-movement.ts');
const palsies = EYE_MOVEMENTS.filter(m => m.kind === 'palsy');
assert.ok(palsies.length >= 3, 'cn3, cn4 and cn6 palsies exist');
for (const m of palsies) {
  assert.ok(m.nerves?.length, m.id + ': has damaged nerves');
  const nv = m.nerveView; assert.ok(nv, m.id + ': has a nerve view');
  assert.equal(nv.direction.length, 3); assert.ok(Math.hypot(...nv.direction) > .5, m.id + ': direction is not zero');
  assert.ok(nv.veil.length > 0, m.id + ': some muscle fades');
  for (const id of nv.veil) {
    assert.ok(Object.values(EYE_MUSCLE_IDS).includes(id), m.id + ': ' + id + ' is an extraocular muscle');
    assert.ok(!m.nerves.includes(id), m.id + ': the nerve itself never fades');
  }
}
const by = id => palsies.find(m => m.id === id);
for (const id of ['cn3', 'cn4']) {const [x, y, z] = by(id).nerveView.direction; assert.ok(y > Math.abs(x) && y > Math.abs(z), id + ': seen from above');}
{const [x, y] = by('cn6').nerveView.direction; assert.ok(x > 0 && Math.abs(x) > Math.abs(y), 'cn6: seen from the lateral side (slightly below)');}
for (const m of EYE_MOVEMENTS.filter(m => m.kind !== 'palsy')) assert.equal(m.nerveView, undefined, m.id + ': muscle movements have no nerve view');
// wiring
const viewer = readFileSync('app/organ/eye-viewer.ts', 'utf8'), page = readFileSync('app/organ/eye.tsx', 'utf8'), cat = readFileSync('app/organ/eye-catalogue.ts', 'utf8');
assert.ok(/nerveView: boolean/.test(cat), 'view state has nerveView');
assert.ok(/veilTarget = nerveNow \? 1 : 0/.test(viewer), 'the veil follows the nerve view');
assert.ok(/frameParts\(true, new T\.Vector3\(\.\.\.nerveNow\.nerveView\.direction\)/.test(viewer), 'the camera turns to the nerve');
assert.ok(/beforeNerve = null/.test(viewer) && /toPosition: beforeNerve\.position/.test(viewer), 'the camera is restored when the nerve view ends');
assert.ok(/pointerDown[^\n]*beforeNerve = null/.test(viewer) && /wheel[^\n]*beforeNerve = null/.test(viewer), 'a camera the user moved is not forced back');
assert.ok(/playMovement[\s\S]{0,400}nerveView: false/.test(page), 'a new movement resets the nerve view');
assert.ok(/setExplode[^\n]*nerveView: explode > 0 \? false/.test(page), 'dragging Separate ends the nerve view');
console.log('Eye nerve view OK: three palsies, directions, fading muscles, restore rules.');
