// The two ascending lumbar veins are named on the side they lie on (positive x = Left, as everywhere on the site): the source labels them the
// other way round, so app/anatomy-source-overrides.json swaps their names and concepts. The left one ends in the hemiazygos vein, the right one
// in the azygos vein. Prints pass/fail and counts only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {quizModule} from './quiz-modules.mjs';
// the atlas as the viewer builds it (app/mj-system-classifier.ts applies the overrides and regroups the concepts)
const {normalizeAtlasSystems} = await quizModule('app/mj-system-classifier.ts');
const atlas = normalizeAtlasSystems(JSON.parse(fs.readFileSync('public/models/atlas.json', 'utf8')));
const part = name => { const ps = atlas.parts.filter(p => p.name === name); assert.equal(ps.length, 1, `one ${name}`); return ps[0]; };
const cx = p => (p.bounds[0][0] + p.bounds[1][0]) / 2, top = p => p.bounds[1][1];
const left = part('Left ascending lumbar vein'), right = part('Right ascending lumbar vein');
assert.ok(cx(left) > 0 && cx(right) < 0, 'each ascending lumbar vein lies on the side of its name');
// the reference sides: the renal veins and the azygos vein
assert.ok(cx(part('Azygos vein')) < 0 && atlas.parts.filter(p => p.name === 'Right renal vein').every(p => cx(p) < 0), 'positive x is the left side');
for (const [p, side] of [[left, 'left'], [right, 'right']]) {
  const c = atlas.concepts.find(x => x.id === p.conceptId);
  assert.ok(c && c.name.toLowerCase() === `${side} ascending lumbar vein` && c.elements.includes(p.id), `${side} concept holds its own part`);
}
// the left one rises to the lower end of the hemiazygos vein
const hemi = part('Hemiazygos vein');
assert.ok(Math.abs(top(left) - hemi.bounds[0][1]) < .01, 'the left ascending lumbar vein reaches the hemiazygos vein');
// their lower ends already open into the common iliac vein of their side: no connector or end piece is added there (scripts/lib/vessel-tip-plan.mjs sameJunctionTip; the knob and the
// crossing band of the check of #863), so the vessel-end pieces at the iliac level stay as they were before the names were corrected
const {gunzipSync} = await import('node:zlib');
const ends = JSON.parse(gunzipSync(fs.readFileSync('public/models/vessel-ends/vessel-ends-stream.json.gz')).toString()).parts;
const LOW = 1.02;   // the common iliac junction lies below this height (metres); the joined lower ends sit at 0.99–1.02
const low = ends.filter(e => (e.id === left.id + '-END' || e.id === right.id + '-END') && e.bounds[0][1] < LOW);
assert.equal(low.length, 0, 'no vessel-end piece at the lower end of an ascending lumbar vein');
console.log('Ascending lumbar veins: left and right named on their own side, concepts match, the left one reaches the hemiazygos vein, no added piece at the iliac junction.');
