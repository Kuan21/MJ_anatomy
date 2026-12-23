// A region view (pelvic organs, chest) is framed with the bones drawn around it, so the hip bones and ribs are not cut at the edge; legs and arms stay out.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Box3, Vector3} from 'three';
import {quizModule} from './quiz-modules.mjs';

const F = await quizModule('app/camera-framing.ts');
const box = (a, b) => new Box3(new Vector3(...a), new Vector3(...b));
const organs = box([-.06, 0, -.05], [.06, .12, .05]);
const hip = box([-.145, -.02, -.07], [.145, .17, .07]);
const femur = box([.05, -.5, -.03], [.1, .1, .03]);
const far = box([.6, 0, 0], [.7, .1, .1]);
const out = F.regionFrameBox(organs, [hip, femur, far]);
assert.ok(out.containsBox(organs) && out.containsBox(hip), 'the hip bones are inside the frame');
assert.ok(out.min.y > -.1, 'the long leg bone is not pulled in');
assert.ok(out.max.x < .2, 'a part far away is not pulled in');
assert.deepEqual(F.regionFrameBox(organs, []).max.toArray(), organs.max.toArray(), 'nothing drawn: unchanged');
const scene = fs.readFileSync('app/scene.tsx', 'utf8');
assert.match(scene, /camera\.aspect<1&&el\.clientWidth>=768&&wanted\.size>12/, 'only an upright tablet (not a phone) with a region of many parts uses it');
console.log('region frame box ok');
